import mongoose from "mongoose";

const projectMessageSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// Index for fast project message queries
projectMessageSchema.index({ projectId: 1, createdAt: 1 });

export default mongoose.model("ProjectMessage", projectMessageSchema);
