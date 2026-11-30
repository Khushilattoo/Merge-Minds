import mongoose from "mongoose";

const learningProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  topic: { type: String, required: true }, // for example "security"
  recommendedQuestions: [String],
  completedQuestions: [String],
  correctAnswers: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

// One progress document per user per topic
learningProgressSchema.index({ userId: 1, topic: 1 }, { unique: true });

export default mongoose.model("LearningProgress", learningProgressSchema);
