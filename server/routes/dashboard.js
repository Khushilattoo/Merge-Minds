import { Router } from "express";
import Review from "../models/Review.js";
import { requireAuth } from "../middleware/auth.js";
import { computeStats, computeTrends, computeCommonMistakes } from "../services/dashboardService.js";

const router = Router();
router.use(requireAuth);

// Loads the latest 200 reviews of the logged-in user (only the fields we need)
function loadReviews(userId) {
  return Review.find({ userId })
    .select("title language score createdAt issues.title issues.severity issues.category")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
}

// GET /api/dashboard/stats
router.get("/stats", async (req, res) => {
  const reviews = await loadReviews(req.user._id);
  const recent = reviews.slice(0, 5).map((r) => ({
    id: r._id,
    title: r.title,
    language: r.language,
    score: r.score,
    createdAt: r.createdAt,
    issueCount: r.issues.length,
  }));
  res.json({ ...computeStats(reviews), recent });
});

// GET /api/dashboard/trends
router.get("/trends", async (req, res) => {
  res.json({ trends: computeTrends(await loadReviews(req.user._id)) });
});

// GET /api/dashboard/common-mistakes
router.get("/common-mistakes", async (req, res) => {
  res.json({ mistakes: computeCommonMistakes(await loadReviews(req.user._id)) });
});

export default router;
