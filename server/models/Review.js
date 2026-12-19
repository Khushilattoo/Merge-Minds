import { LANGUAGES, MAX_CODE_LENGTH } from "../utils/validate.js";
import mongoose from "mongoose";

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 150 },
    severity: { type: String, enum: ["critical", "high", "medium", "low"], required: true },
    category: {
      type: String,
      enum: ["bug", "security", "performance", "readability", "best-practice"],
      required: true,
    },
    line: { type: Number, default: null },
    snippet: { type: String, default: "", maxlength: 1000 },
    explanation: { type: String, default: "", maxlength: 1500 },
    suggestion: { type: String, default: "", maxlength: 1500 },
    fixedCode: { type: String, default: "", maxlength: 2000 },
    confidenceNote: { type: String, default: "", maxlength: 300 },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sourceType: { type: String, enum: ["pasted", "github"], default: "pasted" },
    title: { type: String, default: "Untitled review", maxlength: 150 },
    language: { type: String, enum: LANGUAGES, required: true },
    source: { repo: String, path: String, url: String },
    code: { type: String, required: true, maxlength: MAX_CODE_LENGTH },
    issues: [issueSchema],
    score: { type: Number, min: 0, max: 100, required: true },
    categoryScores: {
      bug: Number,
      security: Number,
      performance: Number,
      readability: Number,
      bestPractice: Number,
    },
    summary: { type: String, default: "" },
    complexity: { time: String, space: String, explanation: String },
    recommendations: [String],
    provider: { name: String, model: String, demo: Boolean },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Makes "my reviews, newest first" fast
reviewSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Review", reviewSchema);
