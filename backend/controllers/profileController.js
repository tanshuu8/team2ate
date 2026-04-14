import Profile from '../models/Profile.js';
import User from '../models/User.js';

// ─── POST /api/profile ───────────────────────────────────────────────
export const createProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - user not found'
      });
    }

    const { mobile, college, branch, year, domain, skills, personalityQuestions } = req.body;

    console.log("=== PROFILE SAVE ===");
    console.log("userId:", userId);
    console.log("body:", req.body);

    // Upsert: update if exists, create if not
    const profile = await Profile.findOneAndUpdate(
      { userId },
      {
        userId,
        mobile,
        college,
        branch,
        year,
        domain,
        skills,
        personalityQuestions,
        isOnboardingComplete: true
      },
      { new: true, upsert: true }
    );

    console.log("Profile saved:", profile);
    console.log("isOnboardingComplete:", profile.isOnboardingComplete);

    // Also mark user as onboarded
    await User.findByIdAndUpdate(userId, { isOnboarded: true });

    return res.status(200).json({
      success: true,
      profile
    });

  } catch (error) {
    console.error("CREATE PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server Error'
    });
  }
};


// ─── GET /api/profile/:userId ────────────────────────────────────
export const getProfile = async (req, res) => {
  try {
    const userId = req.params.userId;

    console.log("Fetching profile for userId:", userId);

    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }

    console.log("Profile found:", profile);

    return res.status(200).json({
      success: true,
      profile
    });

  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server Error'
    });
  }
};