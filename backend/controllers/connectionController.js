import Connection from '../models/Connection.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { sendEventToUser } from '../socket.js';

// ─── Send Connection Request ───────────────────────────────────────────────
// POST /api/connection/send/:receiverId
// Access: Private
export const sendRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId } = req.params;

    // Prevent sending request to self
    if (senderId.toString() === receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send connection request to yourself',
      });
    }

    // Verify receiver exists
    const receiverExists = await User.findById(receiverId);
    if (!receiverExists) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    // Check if connection already exists in any direction
    const existingConnection = await Connection.findOne({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId }
      ]
    });

    if (existingConnection) {
      // If previous connection was declined, delete it so a fresh request can be sent
      if (existingConnection.status === 'declined') {
        await Connection.findByIdAndDelete(existingConnection._id);
        // Fall through to create a new request below
      } else {
        return res.status(400).json({
          success: false,
          message: 'Connection request already exists between these users',
        });
      }
    }

    // Create new request
    const connection = await Connection.create({
      senderId,
      receiverId,
      status: 'pending',
    });

    // Notify Receiver
    const newNotif = await Notification.create({
      recipientId: receiverId,
      senderId,
      type: 'connection_request',
      message: 'sent you a connection request',
      link: '/dashboard/connections'
    });
    await newNotif.populate('senderId', 'name');
    sendEventToUser(receiverId, 'new_notification', newNotif);

    return res.status(201).json({
      success: true,
      connection,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── Get Pending Requests ──────────────────────────────────────────────────
// GET /api/connection/requests
// Access: Private
export const getRequests = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all 'pending' requests where current user is the receiver
    const requests = await Connection.find({
      receiverId: userId,
      status: 'pending',
    }).populate('senderId', 'name email');

    // Fetch corresponding profiles
    const senderIds = requests.map(req => req.senderId?._id).filter(Boolean);
    const profiles = await Profile.find({ userId: { $in: senderIds } });
    const profileMap = {};
    profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

    // Enrich with profile data
    const enrichedRequests = requests.map(req => {
      const p = req.senderId ? profileMap[req.senderId._id.toString()] : null;
      if (p && req.senderId) {
        req.senderId = {
          ...req.senderId.toObject(),
          college: p.college,
          branch: p.branch,
          year: p.year,
          skills: p.skills,
          domain: p.domain
        };
      }
      return req;
    });

    return res.json({
      success: true,
      count: enrichedRequests.length,
      requests: enrichedRequests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── Accept Request ────────────────────────────────────────────────────────
// PUT /api/connection/accept/:requestId
// Access: Private
export const acceptRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user._id;

    const connection = await Connection.findById(requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
      });
    }

    // Verify current user is the intended receiver
    if (connection.receiverId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this request',
      });
    }

    // Verify it is currently pending
    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept request. Current status is: ${connection.status}`,
      });
    }

    connection.status = 'accepted';
    await connection.save();

    // Notify Sender that their request was accepted
    const newNotif = await Notification.create({
      recipientId: connection.senderId,
      senderId: userId,
      type: 'connection_accepted',
      message: 'accepted your connection request. Say hi!',
      link: '/dashboard/messages'
    });
    await newNotif.populate('senderId', 'name');
    sendEventToUser(connection.senderId, 'new_notification', newNotif);

    return res.json({
      success: true,
      connection,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── Decline Request ────────────────────────────────────────────────────────
// PUT /api/connection/decline/:requestId
// Access: Private
export const declineRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user._id;

    const connection = await Connection.findById(requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
      });
    }

    // Verify current user is the intended receiver
    if (connection.receiverId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to decline this request',
      });
    }

    // Verify it is currently pending
    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot decline request. Current status is: ${connection.status}`,
      });
    }

    connection.status = 'declined';
    await connection.save();

    return res.json({
      success: true,
      message: 'Request declined successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── Get All Connections ───────────────────────────────────────────────────
// GET /api/connection/my
// Access: Private
export const getConnections = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all 'accepted' connections where user is either sender or receiver
    const connections = await Connection.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
      status: 'accepted',
    })
      .populate('senderId', 'name email')
      .populate('receiverId', 'name email');

    // Format output to return the opposite party's info easily
    const teammateIds = [];
    const formattedConnections = connections.map(conn => {
      const isSender = conn.senderId._id.toString() === userId.toString();
      const teammate = isSender ? conn.receiverId : conn.senderId;
      if (teammate && teammate._id) teammateIds.push(teammate._id);
      
      return {
        connectionId: conn._id,
        connectedSince: conn.updatedAt,
        teammate,
      };
    });

    const profiles = await Profile.find({ userId: { $in: teammateIds } });
    console.log("Teammate IDs in query:", teammateIds);
    console.log("Found profile count:", profiles.length);

    const profileMap = {};
    profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

    const enrichedConnections = formattedConnections.map(conn => {
      if (conn.teammate && conn.teammate._id) {
        const tIdStr = conn.teammate._id.toString();
        const p = profileMap[tIdStr];
        console.log("Mapping teammate ID:", tIdStr, " Found profile:", !!p, p ? p.college : null);

        const tObj = conn.teammate.toObject ? conn.teammate.toObject() : conn.teammate;
        if (p) {
          conn.teammate = {
            ...tObj,
            college: p.college,
            branch: p.branch,
            year: p.year,
            skills: p.skills,
            domain: p.domain
          };
        } else {
          conn.teammate = tObj;
        }
      }
      return conn;
    });

    return res.json({
      success: true,
      count: enrichedConnections.length,
      connections: enrichedConnections,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── Remove Connection ─────────────────────────────────────────────────────────
// DELETE /api/connection/remove/:connectionId
// Access: Private
export const removeConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const userId = req.user._id;

    const connection = await Connection.findById(connectionId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection not found',
      });
    }

    // Verify current user is part of this connection
    const isParticipant =
      connection.senderId.toString() === userId.toString() ||
      connection.receiverId.toString() === userId.toString();

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove this connection',
      });
    }

    // Note: get the actual senderId and receiverId to delete their message history
    const user1 = connection.senderId;
    const user2 = connection.receiverId;

    await Connection.findByIdAndDelete(connectionId);

    // Delete chat history between these two users
    await Message.deleteMany({
      $or: [
        { senderId: user1, receiverId: user2 },
        { senderId: user2, receiverId: user1 },
      ],
    });

    return res.json({
      success: true,
      message: 'Connection and chat history removed successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
