import express from 'express';
import { sendRequest, getRequests, acceptRequest, declineRequest, removeConnection, getConnections } from '../controllers/connectionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/connection/send/:receiverId - Send connection request
router.post('/send/:receiverId', protect, sendRequest);

// GET /api/connection/requests - Get pending requests for the logged user
router.get('/requests', protect, getRequests);

// PUT /api/connection/accept/:requestId - Accept a pending request
router.put('/accept/:requestId', protect, acceptRequest);

// PUT /api/connection/decline/:requestId - Decline a pending request
router.put('/decline/:requestId', protect, declineRequest);

// GET /api/connection/my - Get all accepted connections
router.get('/my', protect, getConnections);

// DELETE /api/connection/remove/:connectionId - Remove a connection
router.delete('/remove/:connectionId', protect, removeConnection);

export default router;
