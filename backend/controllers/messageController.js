import Message from '../models/Message.js';
import Connection from '../models/Connection.js';
import mongoose from 'mongoose';

// ─── GET /api/messages/:userId ──────────────────────────────────────────────
// Fetch conversation between current user and :userId
export const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { userId } = req.params;

    // Verify connection exists
    const connection = await Connection.findOne({
      $or: [
        { senderId: currentUserId, receiverId: userId, status: 'accepted' },
        { senderId: userId, receiverId: currentUserId, status: 'accepted' },
      ],
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: 'You can only view messages with connected users',
      });
    }

    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId },
      ],
    })
      .sort({ createdAt: 1 })
      .limit(500);

    return res.json({
      success: true,
      messages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── PUT /api/messages/seen/:userId ─────────────────────────────────────────
// Mark all messages from :userId to current user as "seen"
export const markSeen = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { userId } = req.params;

    await Message.updateMany(
      { senderId: userId, receiverId: currentUserId, status: { $ne: 'seen' } },
      { $set: { status: 'seen' } }
    );

    return res.json({
      success: true,
      message: 'Messages marked as seen',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─── GET /api/messages/conversations ─────────────────────────────────────────
// Fetch the latest message and unread count for all connections of the current user
export const getConversations = async (req, res) => {
  try {
    const currentUserId = new mongoose.Types.ObjectId(req.user._id);

    // Use aggregation pipeline to get last message and unread count per user
    const conversations = await Message.aggregate([
      {
        // Match messages where current user is either sender or receiver
        $match: {
          $or: [{ senderId: currentUserId }, { receiverId: currentUserId }],
        },
      },
      {
        // Group by the *other* user ID
        $group: {
          _id: {
            $cond: {
              if: { $eq: ['$senderId', currentUserId] },
              then: '$receiverId',
              else: '$senderId',
            },
          },
          latestMessage: { $last: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ['$receiverId', currentUserId] },
                    { $ne: ['$status', 'seen'] },
                  ],
                },
                then: 1,
                else: 0,
              },
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          latestMessage: 1,
          unreadCount: 1,
        },
      },
    ]);

    // Format output as a Map-like object { [userId]: { text, time, unreadCount } }
    const formatted = {};
    conversations.forEach((conv) => {
      if (conv.userId) {
        formatted[conv.userId.toString()] = {
          text: conv.latestMessage.text,
          time: new Date(conv.latestMessage.createdAt).toISOString(),
          unreadCount: conv.unreadCount,
          timestamp: new Date(conv.latestMessage.createdAt).getTime(),
        };
      }
    });

    return res.json({
      success: true,
      conversations: formatted,
      totalUnread: conversations.reduce((acc, curr) => acc + curr.unreadCount, 0)
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
