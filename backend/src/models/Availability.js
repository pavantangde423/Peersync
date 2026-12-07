import mongoose from 'mongoose';

export const STUDY_MODES = ['Online', 'Offline', 'Both'];

const availabilitySchema = new mongoose.Schema(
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
    preferredDays: {
      type: [String],
      default: []
    },
    timeSlots: {
      type: [String],
      default: []
    },
    studyMode: {
      type: String,
      enum: STUDY_MODES,
      required: [true, 'Online or offline study preference is required']
    }
  },
  {
    timestamps: true
  }
);

availabilitySchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Availability = mongoose.model('Availability', availabilitySchema);

export default Availability;
