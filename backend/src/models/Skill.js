import mongoose from 'mongoose';

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      default: null
    },
    teachSubjects: {
      type: [String],
      default: []
    },
    strongSubjects: {
      type: [String],
      default: []
    },
    helpSubjects: {
      type: [String],
      default: []
    },
    proficiency: {
      type: String,
      enum: PROFICIENCY_LEVELS,
      required: [true, 'Academic proficiency level is required']
    }
  },
  {
    timestamps: true
  }
);

skillSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Skill = mongoose.model('Skill', skillSchema);

export default Skill;
