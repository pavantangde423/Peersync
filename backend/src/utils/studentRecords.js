import Availability from '../models/Availability.js';
import Profile from '../models/Profile.js';
import Skill from '../models/Skill.js';

/**
 * Sanitize a student's profile for peer discovery without exposing private email/auth data.
 */
export const formatPeerProfile = (profileDoc) => {
  if (!profileDoc) return null;
  return {
    id: String(profileDoc._id),
    userId: String(profileDoc.user),
    name: profileDoc.name,
    college: profileDoc.college,
    course: profileDoc.course,
    department: profileDoc.department,
    semester: profileDoc.semester,
    academicInfo: profileDoc.academicInfo || '',
    learningGoals: profileDoc.learningGoals || [],
    learningGoalNotes: profileDoc.learningGoalNotes || ''
  };
};

/**
 * Batch-load Profile, Skill, and Availability bundles keyed by userId string.
 */
export const getStudentBundlesByUserIds = async (userIds) => {
  if (!userIds || userIds.length === 0) return new Map();

  const [profiles, skills, availabilities] = await Promise.all([
    Profile.find({ user: { $in: userIds } }),
    Skill.find({ user: { $in: userIds } }),
    Availability.find({ user: { $in: userIds } })
  ]);

  const bundles = new Map();

  const ensureEntry = (userId) => {
    const key = String(userId);
    if (!bundles.has(key)) {
      bundles.set(key, { profile: null, skills: null, availability: null });
    }
    return bundles.get(key);
  };

  for (const p of profiles) {
    ensureEntry(p.user).profile = formatPeerProfile(p);
  }
  for (const s of skills) {
    ensureEntry(s.user).skills = s.toJSON();
  }
  for (const a of availabilities) {
    ensureEntry(a.user).availability = a.toJSON();
  }

  return bundles;
};
