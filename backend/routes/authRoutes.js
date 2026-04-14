import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';

const router = express.Router();

// POST /api/auth/register — Register a new user
router.post('/register', registerUser);

// POST /api/auth/signup — Alias for register (used by frontend)
router.post('/signup', registerUser);

// POST /api/auth/login — Login existing user
router.post('/login', loginUser);

export default router;
