import { Router } from "express";
import { samples } from "../data/samples.js";
import { demoLimiter } from "../middleware/rateLimit.js";
import { validateCodeInput } from "../utils/validate.js";
import { httpError } from "../utils/httpError.js";
import { analyzeWithRules } from "../services/demoEngine.js";
import { calculateScore } from "../services/scoreService.js";

// Public routes (no login). They never call the real AI and never save anything.
const router = Router();

// GET /api/samples
router.get("/samples", (req, res) => {
  res.json({ samples });
});

// POST /api/demo/analyze  { code, language }
router.post("/demo/analyze", demoLimiter, (req, res) => {
  const { error, value } = validateCodeInput(req.body);
  if (error) throw httpError(400, error);

  const analysis = analyzeWithRules(value.code, value.language);
  const { score, categoryScores } = calculateScore(analysis.issues);
  res.json({
    review: {
      ...analysis,
      score,
      categoryScores,
      language: value.language,
      code: value.code,
      provider: { name: "demo-rules", model: "pattern-matching", demo: true },
    },
  });
});

export default router;
