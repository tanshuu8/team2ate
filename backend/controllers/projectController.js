import Project from '../models/Project.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import Profile from '../models/Profile.js';
import { sendEventToUser } from '../socket.js';

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    // Fetch profile data for all owners
    const ownerIds = projects.map(p => p.ownerId._id);
    const ownerProfiles = await Profile.find({ userId: { $in: ownerIds } });
    const profileMap = {};
    ownerProfiles.forEach(prof => {
      profileMap[prof.userId.toString()] = prof;
    });

    // Check which projects the user has already applied to and if accepted
    const userApplications = await Application.find({ applicantId: req.user._id });
    const appliedProjectIds = userApplications.map(app => app.projectId.toString());
    const acceptedProjectIds = userApplications.filter(app => app.status === 'accepted').map(app => app.projectId.toString());

    // Check how many accepted users each project has
    const acceptedApplications = await Application.find({ status: 'accepted' });
    const acceptedGraph = {};
    acceptedApplications.forEach(app => {
      const pid = app.projectId.toString();
      acceptedGraph[pid] = (acceptedGraph[pid] || 0) + 1;
    });

    // Count pending applications per project (for owner badge)
    const pendingApplications = await Application.find({ status: 'pending' });
    const pendingGraph = {};
    pendingApplications.forEach(app => {
      const pid = app.projectId.toString();
      pendingGraph[pid] = (pendingGraph[pid] || 0) + 1;
    });

    // Annotate projects with profile data merged into ownerId
    const enrichedProjects = projects.map(p => {
      const ownerId = p.ownerId._id.toString();
      const profile = profileMap[ownerId] || {};
      const isOwner = ownerId === req.user._id.toString();
      const hasApplied = appliedProjectIds.includes(p._id.toString());
      const isAccepted = acceptedProjectIds.includes(p._id.toString());
      const acceptedCount = acceptedGraph[p._id.toString()] || 0;
      const pendingCount = pendingGraph[p._id.toString()] || 0;
      
      const obj = p.toObject();
      // Merge profile fields into ownerId so frontend can display them
      obj.ownerId = {
        ...obj.ownerId,
        college: profile.college || null,
        year: profile.year || null,
        branch: profile.branch || null,
        skills: profile.skills || [],
      };
      
      return { ...obj, isOwner, hasApplied, isAccepted, acceptedCount, pendingCount };
    });

    return res.json({ success: true, projects: enrichedProjects });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Create a Project ───────────────────────────────────────────────────────
export const createProject = async (req, res) => {
  try {
    const { title, description, skillsNeeded, domain, teamSize } = req.body;
    
    const project = await Project.create({
      ownerId: req.user._id,
      title,
      description,
      skillsNeeded: skillsNeeded || [],
      domain: domain || [],
      teamSize: teamSize || 4
    });

    return res.status(201).json({ success: true, project });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Apply to a Project ─────────────────────────────────────────────────────
export const applyToProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { message } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    if (project.ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot apply to your own project' });
    }

    const existingApp = await Application.findOne({ projectId, applicantId: req.user._id });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'Already applied' });
    }

    const app = await Application.create({
      projectId,
      applicantId: req.user._id,
      message
    });

    // Notify Project Owner
    const notif = await Notification.create({
      recipientId: project.ownerId,
      senderId: req.user._id,
      type: 'project_invite',
      message: `applied to join your project: ${project.title}`,
      link: '/dashboard/projects'
    });
    await notif.populate('senderId', 'name');
    sendEventToUser(project.ownerId, 'new_notification', notif);

    return res.status(201).json({ success: true, application: app });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Applications for a Project ─────────────────────────────────────────
export const getProjectApplications = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (project.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the owner can view applications' });
    }

    const applications = await Application.find({ projectId }).populate('applicantId', 'name email');
    
    // Fetch profile data for all applicants
    const applicantIds = applications.map(a => a.applicantId._id);
    const profiles = await Profile.find({ userId: { $in: applicantIds } });
    const profileMap = {};
    profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

    // Merge profile data into each application's applicantId
    const enrichedApps = applications.map(app => {
      const obj = app.toObject();
      const prof = profileMap[obj.applicantId._id.toString()] || {};
      obj.applicantId = {
        ...obj.applicantId,
        college: prof.college || null,
        year: prof.year || null,
        branch: prof.branch || null,
        skills: prof.skills || [],
      };
      return obj;
    });

    return res.json({ success: true, applications: enrichedApps });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Update Application Status ──────────────────────────────────────────────
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'

    const application = await Application.findById(applicationId).populate('projectId');
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    const project = application.projectId;
    if (project.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only owner can update status' });
    }

    if (status === 'accepted') {
       const acceptedCount = await Application.countDocuments({ projectId: project._id, status: 'accepted' });
       if (acceptedCount >= project.teamSize) {
          return res.status(400).json({ success: false, message: 'Project team size capacity reached' });
       }
    }

    application.status = status;
    await application.save();

    // Trigger Notification for applicant
    const notif = await Notification.create({
      recipientId: application.applicantId,
      senderId: req.user._id,
      type: 'project_status',
      message: `Your application for "${project.title}" was ${status}.`,
      link: '/dashboard/projects'
    });
    await notif.populate('senderId', 'name');
    sendEventToUser(application.applicantId, 'new_notification', notif);

    return res.json({ success: true, application });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
