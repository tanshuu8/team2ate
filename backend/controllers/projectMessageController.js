import ProjectMessage from '../models/ProjectMessage.js';
import Project from '../models/Project.js';
import Application from '../models/Application.js';

// ─── GET /api/project-messages/:projectId ──────────────────────────────────────────────
export const getProjectMessages = async (req, res) => {
  try {
    const currentUserId = req.user._id.toString();
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Verify user is owner or accepted applicant
    let isMember = false;
    if (project.ownerId.toString() === currentUserId) {
      isMember = true;
    } else {
      const app = await Application.findOne({ projectId, applicantId: currentUserId, status: 'accepted' });
      if (app) isMember = true;
    }

    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this group chat' });
    }

    const messages = await ProjectMessage.find({ projectId })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 })
      .limit(500);

    return res.json({ success: true, messages });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
