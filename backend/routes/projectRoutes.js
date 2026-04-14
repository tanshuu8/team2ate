import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getProjects, createProject, applyToProject, getProjectApplications, updateApplicationStatus } from '../controllers/projectController.js';

const router = express.Router();

router.get('/', protect, getProjects);
router.post('/', protect, createProject);
router.post('/apply/:projectId', protect, applyToProject);

router.get('/:projectId/applications', protect, getProjectApplications);
router.put('/applications/:applicationId/status', protect, updateApplicationStatus);

export default router;
