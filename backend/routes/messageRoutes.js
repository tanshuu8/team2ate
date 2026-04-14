import express from 'express';
import { getMessages, markSeen, getConversations } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/messages/conversations - Get global conversation summaries
router.get('/conversations', protect, getConversations);

// GET /api/messages/:userId - Get conversation with a user
router.get('/:userId', protect, getMessages);

// PUT /api/messages/seen/:userId - Mark messages from a user as seen
router.put('/seen/:userId', protect, markSeen);

export default router;
