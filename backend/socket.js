import jwt from 'jsonwebtoken';
import Message from './models/Message.js';
import User from './models/User.js';
import Connection from './models/Connection.js';
import ProjectMessage from './models/ProjectMessage.js';
import Project from './models/Project.js';
import Application from './models/Application.js';

// ─── Online Users Registry ─────────────────────────────────────────────────
// Map<userId, Set<socketId>>  (supports multiple tabs/devices per user)
const onlineUsers = new Map();

const addUser = (userId, socketId) => {
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }
  onlineUsers.get(userId).add(socketId);
};

const removeUser = (userId, socketId) => {
  if (onlineUsers.has(userId)) {
    onlineUsers.get(userId).delete(socketId);
    if (onlineUsers.get(userId).size === 0) {
      onlineUsers.delete(userId);
    }
  }
};

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

const getUserSockets = (userId) => {
  const sockets = onlineUsers.get(userId);
  return sockets ? Array.from(sockets) : [];
};

// Expose a way for other backend controllers to send events
let ioInstance = null;
export const sendEventToUser = (userId, eventName, payload) => {
  if (!ioInstance) return;
  const sockets = getUserSockets(String(userId));
  sockets.forEach((sid) => {
    ioInstance.to(sid).emit(eventName, payload);
  });
};

// ─── Socket.IO Handler ─────────────────────────────────────────────────────
export const initSocket = (io) => {
  ioInstance = io;
  // Authenticate on handshake
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token provided'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));

      socket.userId = user._id.toString();
      socket.userName = user.name;
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`🟢 ${socket.userName} connected (${userId})`);

    // Register user online
    addUser(userId, socket.id);

    // Broadcast updated online list to everyone
    io.emit('online_users', getOnlineUserIds());

    // ── Deliver any undelivered messages ────────────────────────────────
    (async () => {
      try {
        await Message.updateMany(
          { receiverId: userId, status: 'sent' },
          { $set: { status: 'delivered' } }
        );
        // Notify senders their messages were delivered
        const pendingMessages = await Message.find({
          receiverId: userId,
          status: 'delivered',
        }).distinct('senderId');

        pendingMessages.forEach((senderId) => {
          const senderSockets = getUserSockets(senderId.toString());
          senderSockets.forEach((sid) => {
            io.to(sid).emit('messages_delivered', { by: userId });
          });
        });
      } catch (err) {
        console.error('Delivery update error:', err);
      }
    })();

    // ── Send Message ────────────────────────────────────────────────────
    socket.on('send_message', async (data, callback) => {
      try {
        const { receiverId, text } = data;
        if (!receiverId || !text?.trim()) return;

        // Verify connection exists (only connected users can chat)
        const connection = await Connection.findOne({
          $or: [
            { senderId: userId, receiverId, status: 'accepted' },
            { senderId: receiverId, receiverId: userId, status: 'accepted' },
          ],
        });

        if (!connection) {
          if (callback) callback({ error: 'Not connected to this user' });
          return;
        }

        // Determine initial status
        const isReceiverOnline = onlineUsers.has(receiverId);
        const initialStatus = isReceiverOnline ? 'delivered' : 'sent';

        // Save to DB
        const message = await Message.create({
          senderId: userId,
          receiverId,
          text: text.trim(),
          status: initialStatus,
        });

        const messageData = {
          _id: message._id,
          senderId: userId,
          receiverId,
          text: message.text,
          status: message.status,
          createdAt: message.createdAt,
        };

        // Send to receiver in real-time
        const receiverSockets = getUserSockets(receiverId);
        console.log(`Sending message from ${userId} to ${receiverId}. Sockets found for receiver:`, receiverSockets.length);
        
        receiverSockets.forEach((sid) => {
          io.to(sid).emit('receive_message', messageData);
        });

        // Acknowledge to sender with full message data
        if (callback) callback({ success: true, message: messageData });
      } catch (err) {
        console.error('send_message error:', err);
        if (callback) callback({ error: 'Failed to send message' });
      }
    });

    // ── Send Project Message (Group Chat) ───────────────────────────────
    socket.on('send_project_message', async (data, callback) => {
      try {
        const { projectId, text } = data;
        if (!projectId || !text?.trim()) return;

        // Verify user is owner or accepted member
        const project = await Project.findById(projectId);
        if (!project) {
          if (callback) callback({ error: 'Project not found' });
          return;
        }

        let isMember = false;
        if (project.ownerId.toString() === userId) {
          isMember = true;
        } else {
          const app = await Application.findOne({ projectId, applicantId: userId, status: 'accepted' });
          if (app) isMember = true;
        }

        if (!isMember) {
          if (callback) callback({ error: 'Not authorized' });
          return;
        }

        // Save message
        const message = await ProjectMessage.create({
          projectId,
          senderId: userId,
          text: text.trim(),
        });

        // Fetch sender name for real-time delivery payload
        const populatedMessage = await ProjectMessage.findById(message._id).populate('senderId', 'name');

        const messageData = {
          _id: populatedMessage._id,
          projectId,
          senderId: populatedMessage.senderId,
          text: populatedMessage.text,
          createdAt: populatedMessage.createdAt,
        };

        // Get all members who should receive this
        const acceptedApps = await Application.find({ projectId, status: 'accepted' });
        const memberIds = [project.ownerId.toString(), ...acceptedApps.map(app => app.applicantId.toString())];

        // Broadcast to all online members EXCEPT the sender (they get it via callback)
        memberIds.forEach(memberId => {
          if (memberId === userId) return; // skip sender
          const memberSockets = getUserSockets(memberId);
          memberSockets.forEach(sid => {
            io.to(sid).emit('receive_project_message', messageData);
          });
        });

        if (callback) callback({ success: true, message: messageData });
      } catch (err) {
        console.error('send_project_message error:', err);
        if (callback) callback({ error: 'Failed to send project message' });
      }
    });

    // ── Typing Indicators ───────────────────────────────────────────────
    socket.on('typing', ({ receiverId }) => {
      const receiverSockets = getUserSockets(receiverId);
      receiverSockets.forEach((sid) => {
        io.to(sid).emit('user_typing', { userId });
      });
    });

    socket.on('stop_typing', ({ receiverId }) => {
      const receiverSockets = getUserSockets(receiverId);
      receiverSockets.forEach((sid) => {
        io.to(sid).emit('user_stop_typing', { userId });
      });
    });

    // ── Mark Messages as Seen ───────────────────────────────────────────
    socket.on('mark_seen', async ({ senderId }) => {
      try {
        await Message.updateMany(
          { senderId, receiverId: userId, status: { $ne: 'seen' } },
          { $set: { status: 'seen' } }
        );

        // Notify sender that their messages were seen
        const senderSockets = getUserSockets(senderId);
        senderSockets.forEach((sid) => {
          io.to(sid).emit('messages_seen', { by: userId });
        });
      } catch (err) {
        console.error('mark_seen error:', err);
      }
    });

    // ── Disconnect ──────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`🔴 ${socket.userName} disconnected`);
      removeUser(userId, socket.id);
      io.emit('online_users', getOnlineUserIds());
    });
  });
};
