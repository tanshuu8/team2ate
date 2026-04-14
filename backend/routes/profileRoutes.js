import express from 'express';
import { getProfile, createProfile } from '../controllers/profileController.js';
import { protect as authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/profile — Create logged-in user's profile
router.post('/', authMiddleware, createProfile);

// GET /api/profile/:userId — Get profile by user ID
router.get('/:userId', authMiddleware, getProfile);

export default router;

