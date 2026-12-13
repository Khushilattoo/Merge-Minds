import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { LANGUAGES } from "../utils/validate.js";
import { httpError } from "../utils/httpError.js";
import { suggestFix, generatePractice } from "../services/aiService.js";
import { findTopic } from "../data/questionBank.js";

// Note: the main analysis is done by POST /api/reviews (it analyzes AND saves),
// so we do not duplicate it here.
const router = Router();
router.use(requireAuth, aiLimiter);

// POST /api/ai/suggest-fix  { snippet, issueTitle, language }
router.post("/suggest-fix", async (req, res) => {
  const { snippet, issueTitle, language } = req.body;
  if (typeof snippet !== "string" || !snippet.trim() || snippet.length > 2000) {
    throw httpError(400, "Snippet is required (maximum 2000 characters)");
  }
  if (typeof issueTitle !== "string" || !issueTitle.trim() || issueTitle.length > 150) {
    throw httpError(400, "Issue title is required");
  }
  if (!LANGUAGES.includes(language)) throw httpError(400, "Unsupported language");

  res.json(await suggestFix({ snippet, issueTitle, language }));
});

// POST /api/ai/generate-practice  { category, language? }
router.post("/generate-practice", async (req, res) => {
  const topic = findTopic(req.body.category);
  if (!topic) throw httpError(400, "Unknown topic");

  const questions = await generatePractice({ topicTitle: topic.title, language: req.body.language });
  if (!questions) {
    return res.json({ demo: true, questions: topic.questions });
  }
  res.json({ demo: false, questions });
});

export default router;
