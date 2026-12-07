import Availability, { STUDY_MODES } from '../models/Availability.js';
import Profile from '../models/Profile.js';
import Skill, { PROFICIENCY_LEVELS } from '../models/Skill.js';
import User from '../models/User.js';

const cleanText = (val) => (typeof val === 'string' ? val.trim() : '');

/**
 * Normalize and deduplicate a list of non-empty string values while preserving order.
 */
const normalizeStringList = (items) => {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const result = [];

  for (const item of items) {
    const cleaned = cleanText(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
};

/**
 * @desc    Get the authenticated student's profile, skills, and availability
 * @route   GET /api/profile/me
 * @access  Private
 */
export const getMyProfile = async (req, res, next) => {
  try {
    const [profile, skills, availability] = await Promise.all([
      Profile.findOne({ user: req.user._id }),
      Skill.findOne({ user: req.user._id }),
      Availability.findOne({ user: req.user._id })
    ]);

    if (!profile) {
      return res.status(200).json({
        success: true,
        exists: false,
        profile: null,
        skills: skills ? skills.toJSON() : null,
        availability: availability ? availability.toJSON() : null,
        defaults: {
          name: req.user.name,
          email: req.user.email
        }
      });
    }

    return res.status(200).json({
      success: true,
      exists: true,
      profile: profile.toJSON(),
      skills: skills ? skills.toJSON() : null,
      availability: availability ? availability.toJSON() : null
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create or update the authenticated student's profile, skill assessment, and availability
 * @route   PUT /api/profile/me
 * @access  Private
 */
export const upsertMyProfile = async (req, res, next) => {
  try {
    const name = cleanText(req.body.name) || req.user.name;
    const email = req.user.email;
    const college = cleanText(req.body.college);
    const course = cleanText(req.body.course);
    const department = cleanText(req.body.department);
    const semester = cleanText(req.body.semester);
    const academicInfo = cleanText(req.body.academicInfo);
    const learningGoals = normalizeStringList(req.body.learningGoals);
    const learningGoalNotes = cleanText(req.body.learningGoalNotes);

    // Module C fields in unified form
    const teachSubjects = normalizeStringList(req.body.teachSubjects);
    const strongSubjects = normalizeStringList(req.body.strongSubjects);
    const helpSubjects = normalizeStringList(req.body.helpSubjects);
    const proficiency = cleanText(req.body.proficiency);
    const preferredDays = normalizeStringList(req.body.preferredDays);
    const timeSlots = normalizeStringList(req.body.timeSlots);
    const studyMode = cleanText(req.body.studyMode);

    if (!college || !course || !department || !semester) {
      return res.status(400).json({
        success: false,
        message: 'College, course, department, and semester are required.'
      });
    }

    if (learningGoals.length === 0 && !learningGoalNotes) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one learning goal or enter goal notes.'
      });
    }

    if (teachSubjects.length === 0 || strongSubjects.length === 0 || helpSubjects.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          'Please select at least one subject you can teach, are good at, and need help with.'
      });
    }

    if (!PROFICIENCY_LEVELS.includes(proficiency)) {
      return res.status(400).json({
        success: false,
        message: `Academic proficiency must be one of: ${PROFICIENCY_LEVELS.join(', ')}.`
      });
    }

    if (preferredDays.length === 0 || timeSlots.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one preferred day and time slot.'
      });
    }

    if (!STUDY_MODES.includes(studyMode)) {
      return res.status(400).json({
        success: false,
        message: `Study mode preference must be one of: ${STUDY_MODES.join(', ')}.`
      });
    }

    if (name !== req.user.name) {
      await User.updateOne({ _id: req.user._id }, { $set: { name } });
    }

    const upsertOptions = {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    };

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          user: req.user._id,
          name,
          email,
          college,
          course,
          department,
          semester,
          academicInfo,
          learningGoals,
          learningGoalNotes
        }
      },
      upsertOptions
    );

    const [skills, availability] = await Promise.all([
      Skill.findOneAndUpdate(
        { user: req.user._id },
        {
          $set: {
            user: req.user._id,
            profile: profile._id,
            teachSubjects,
            strongSubjects,
            helpSubjects,
            proficiency
          }
        },
        upsertOptions
      ),
      Availability.findOneAndUpdate(
        { user: req.user._id },
        {
          $set: {
            user: req.user._id,
            profile: profile._id,
            preferredDays,
            timeSlots,
            studyMode
          }
        },
        upsertOptions
      )
    ]);

    return res.status(200).json({
      success: true,
      message: 'Student profile and skill assessment saved successfully.',
      profile: profile.toJSON(),
      skills: skills.toJSON(),
      availability: availability.toJSON()
    });
  } catch (error) {
    return next(error);
  }
};
