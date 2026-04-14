import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    skillsNeeded: [
      {
        type: String,
      },
    ],
    domain: [
      {
        type: String,
      },
    ],
    teamSize: {
      type: Number,
      default: 4,
    },
    status: {
      type: String,
      enum: ['Gathering Team', 'Building', 'Completed'],
      default: 'Gathering Team',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Project', projectSchema);
