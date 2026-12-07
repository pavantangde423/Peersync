import mongoose from 'mongoose';

export const CONNECTION_STATUSES = ['pending', 'accepted', 'rejected'];

const connectionRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: CONNECTION_STATUSES,
      default: 'pending',
      index: true
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Connection note cannot exceed 300 characters'],
      default: ''
    }
  },
  {
    timestamps: true
  }
);

connectionRequestSchema.index({ sender: 1, receiver: 1 }, { unique: true });

connectionRequestSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const ConnectionRequest = mongoose.model('ConnectionRequest', connectionRequestSchema);

export default ConnectionRequest;
