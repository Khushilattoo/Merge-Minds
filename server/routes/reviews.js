import { Router } from "express";
import Review from "../models/Review.js";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { validateCodeInput } from "../utils/validate.js";
import { httpError } from "../utils/httpError.js";
import { createReview } from "../services/reviewService.js";
import { countSeverities } from "../services/dashboardService.js";

const router = Router();
router.use(requireAuth); // every route below needs a logged-in user

// POST /api/reviews  -> analyze the code and save the review
router.post("/", aiLimiter, async (req, res) => {
  const { error, value } = validateCodeInput(req.body);
  if (error) throw httpError(400, error);

  const review = await createReview({
    userId: req.user._id,
    sourceType: "pasted",
    language: value.language,
    code: value.code,
    title: value.title || "Pasted code",
  });
  res.status(201).json({ review });
});

// GET /api/reviews?page=1&limit=10&q=text&language=java&severity=high
router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));

  const filter = { userId: req.user._id }; // users only ever see their own reviews
  if (typeof req.query.q === "string" && req.query.q.trim()) {
    const safe = req.query.q.trim().slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: safe, $options: "i" };
  }
  if (["javascript", "java", "python", "cpp"].includes(req.query.language)) filter.language = req.query.language;
  if (["critical", "high", "medium", "low"].includes(req.query.severity)) filter["issues.severity"] = req.query.severity;

  const [total, rows] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter)
      .select("title language score createdAt sourceType provider issues.severity")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  const reviews = rows.map((r) => ({
    id: r._id,
    title: r.title,
    language: r.language,
    score: r.score,
    createdAt: r.createdAt,
    sourceType: r.sourceType,
    demo: Boolean(r.provider?.demo),
    issueCount: r.issues.length,
    severityCounts: countSeverities(r.issues),
  }));
  res.json({ reviews, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

// GET /api/reviews/:id
router.get("/:id", async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id, userId: req.user._id });
  if (!review) throw httpError(404, "Review not found");
  res.json({ review });
});

// DELETE /api/reviews/:id
router.delete("/:id", async (req, res) => {
  const result = await Review.deleteOne({ _id: req.params.id, userId: req.user._id });
  if (result.deletedCount === 0) throw httpError(404, "Review not found");
  res.json({ message: "Review deleted" });
});

export default router;
