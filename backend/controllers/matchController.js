import { findMatchesForUser } from '../services/matchingService.js';
import Profile from '../models/Profile.js';
import { getAICompatibility } from '../services/aiService.js';

// ─── Get Matches for User ───────────────────────────────────────────────────
// GET /api/match/:userId
// Access: Private (requires JWT)
export const getMatches = async (req, res) => {
  try {
    const { userId } = req.params;

    // Security: only allow users to get their own matches
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view matches for this user',
      });
    }

    // Get the base heuristic matches
    const matches = await findMatchesForUser(userId);
    
    // Get current user profile for AI comparison
    const userProfile = await Profile.findOne({ userId }).populate('userId', 'name');

    // To prevent API timeouts and save costs, only AI-score the top 10 matches
    const topMatches = matches.slice(0, 10);
    const restMatches = matches.slice(10);

    const enrichedTopMatches = await Promise.all(topMatches.map(async (candidate) => {
      if (userProfile && candidate.profile) {
        const aiData = await getAICompatibility(userProfile, candidate);
        if (aiData) {
          return {
            ...candidate,
            aiMatch: aiData.aiScore >= 70, // Flag for shiny UI badge
            aiScore: aiData.aiScore,
            aiReason: aiData.aiReason
          };
        }
      }
      return candidate;
    }));

    const finalMatches = [...enrichedTopMatches, ...restMatches];

    return res.json({
      success: true,
      count: finalMatches.length,
      matches: finalMatches,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
