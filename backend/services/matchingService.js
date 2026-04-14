import Profile from '../models/Profile.js';

/**
 * ─── MATCHING ENGINE ────────────────────────────────────────────────────────
 *
 * Calculates compatibility between two student profiles using weighted scoring:
 *
 *   Skills       → 40%  (overlap of skills arrays)
 *   Goals        → 25%  (exact match of goal strings)
 *   Personality  → 20%  (exact match of personality type)
 *   Availability → 15%  (exact match of availability)
 *
 * Total score range: 0 to 100
 */

const calculateCompatibility = (profileA, profileB) => {
  let score = 0;

  // ── 1. DOMAIN MATCH (35%) ─────────────────────────────
  const domainA = (profileA.domain || []).map(d => d.toLowerCase());
  const domainB = (profileB.domain || []).map(d => d.toLowerCase());

  if (domainA.length && domainB.length) {
    const commonDomains = domainA.filter(d => domainB.includes(d));
    const maxDomains = Math.max(domainA.length, domainB.length);
    score += (commonDomains.length / maxDomains) * 35;
  }

  // ── 2. SKILLS MATCH (30%) ─────────────────────────────
  const skillsA = (profileA.skills || []).map(s => s.toLowerCase());
  const skillsB = (profileB.skills || []).map(s => s.toLowerCase());

  if (skillsA.length && skillsB.length) {
    const commonSkills = skillsA.filter(s => skillsB.includes(s));
    const maxSkills = Math.max(skillsA.length, skillsB.length);
    score += (commonSkills.length / maxSkills) * 30;
  }

  // ── 3. BRANCH MATCH (10%) ─────────────────────────────
  if (
    profileA.branch &&
    profileB.branch &&
    profileA.branch.toLowerCase() === profileB.branch.toLowerCase()
  ) {
    score += 10;
  }

  // ── 4. YEAR MATCH (15%) ───────────────────────────────
  if (
    profileA.year &&
    profileB.year &&
    profileA.year === profileB.year
  ) {
    score += 15;
  }

  // ── 5. PERSONALITY MATCH (10%) ────────────────────────
  const personalityA = (profileA.personality || '').toLowerCase().trim();
  const personalityB = (profileB.personality || '').toLowerCase().trim();

  if (personalityA && personalityB && personalityA === personalityB) {
    score += 10;
  }

  return Math.round(score * 100) / 100;
};

/**
 * Find and rank all matches for a given user.
 * Returns an array sorted by compatibilityScore (highest first).
 * Excludes the current user.
 */
export const findMatchesForUser = async (userId) => {
  // Get the requesting user's profile
  const userProfile = await Profile.findOne({ userId });

  if (!userProfile) {
    // Profile not yet created — return empty matches gracefully
    return [];
  }

  // Get all other profiles (with user info populated)
  const otherProfiles = await Profile.find({ userId: { $ne: userId } }).populate(
    'userId',
    'name email'
  );

  // Calculate compatibility with each profile
  const matches = otherProfiles.map((otherProfile) => ({
    user: otherProfile.userId,
    compatibilityScore: calculateCompatibility(userProfile, otherProfile),
    profile: {
      skills: otherProfile.skills,
      domain: otherProfile.domain,
      year: otherProfile.year,
      college: otherProfile.college,
      branch: otherProfile.branch,
      goals: otherProfile.goals,
      personality: otherProfile.personality,
      availability: otherProfile.availability,
    },
  }));

  // Sort by highest compatibility first
  matches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  return matches;
};
