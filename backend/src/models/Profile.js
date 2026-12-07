import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true
    },
    college: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
      maxlength: [120, 'College name cannot exceed 120 characters']
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [100, 'Course cannot exceed 100 characters']
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters']
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true,
      maxlength: [30, 'Semester cannot exceed 30 characters']
    },
    academicInfo: {
      type: String,
      trim: true,
      maxlength: [600, 'Academic information cannot exceed 600 characters'],
      default: ''
    },
    learningGoals: {
      type: [String],
      default: []
    },
    learningGoalNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Learning goal notes cannot exceed 300 characters'],
      default: ''
    }
  },
  {
    timestamps: true
  }
);

profileSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
