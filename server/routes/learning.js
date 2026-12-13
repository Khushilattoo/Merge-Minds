import { Router } from "express";
import Review from "../models/Review.js";
import LearningProgress from "../models/LearningProgress.js";
import { requireAuth } from "../middleware/auth.js";
import { httpError } from "../utils/httpError.js";
import { topics, findTopic } from "../data/questionBank.js";

const router = Router();
router.use(requireAuth);

// GET /api/learning/recommendations
// Topics are ranked by how often the user's REAL saved reviews had that kind of issue.
router.get("/recommendations", async (req, res) => {
  const reviews = await Review.find({ userId: req.user._id }).select("issues.category").limit(200).lean();

  const counts = {};
  for (const review of reviews) {
    for (const issue of review.issues) counts[issue.category] = (counts[issue.category] || 0) + 1;
  }

  const progressList = await LearningProgress.find({ userId: req.user._id }).lean();
  const progressByTopic = Object.fromEntries(progressList.map((p) => [p.topic, p]));

  const recommended = topics
    .filter((t) => counts[t.category] > 0)
    .sort((a, b) => counts[b.category] - counts[a.category])
    .map((t) => ({
      category: t.category,
      title: t.title,
      mistakeCount: counts[t.category],
      totalQuestions: t.questions.length,
      completed: progressByTopic[t.category]?.completedQuestions.length || 0,
      correct: progressByTopic[t.category]?.correctAnswers || 0,
      completedIds: progressByTopic[t.category]?.completedQuestions || [],
      questions: t.questions,
    }));

  res.json({ hasData: reviews.length > 0, topics: recommended });
});

// POST /api/learning/progress  { topic, questionId, correct }
router.post("/progress", async (req, res) => {
  const { topic, questionId, correct } = req.body;
  const found = findTopic(topic);
  if (!found || !found.questions.some((q) => q.id === questionId)) {
    throw httpError(400, "Unknown topic or question");
  }

  let doc = await LearningProgress.findOne({ userId: req.user._id, topic });
  if (!doc) {
    doc = new LearningProgress({
      userId: req.user._id,
      topic,
      recommendedQuestions: found.questions.map((q) => q.id),
    });
  }
  // Only the first answer to each question counts
  if (!doc.completedQuestions.includes(questionId)) {
    doc.completedQuestions.push(questionId);
    if (correct === true) doc.correctAnswers += 1;
  }
  doc.updatedAt = new Date();
  await doc.save();

  res.json({
    topic,
    completed: doc.completedQuestions.length,
    correct: doc.correctAnswers,
    completedIds: doc.completedQuestions,
  });
});

export default router;
