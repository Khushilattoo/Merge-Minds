import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { httpError } from "../utils/httpError.js";
import { parseRepoUrl, listRepoFiles, getFileContent } from "../services/githubService.js";
import { createReview } from "../services/reviewService.js";

// First version: public repositories only (no GitHub login, no tokens from users).
const router = Router();
router.use(requireAuth);

// GET /api/github/files?url=https://github.com/owner/repo
router.get("/files", async (req, res) => {
  const { owner, repo } = parseRepoUrl(req.query.url);
  res.json(await listRepoFiles(owner, repo));
});

// POST /api/github/review-file  { url, path }
router.post("/review-file", aiLimiter, async (req, res) => {
  const { owner, repo } = parseRepoUrl(req.body.url);
  if (typeof req.body.path !== "string") throw httpError(400, "File path is required");

  const file = await getFileContent(owner, repo, req.body.path);
  if (!file.content.trim()) throw httpError(400, "The file is empty");

  const review = await createReview({
    userId: req.user._id,
    sourceType: "github",
    language: file.language,
    code: file.content,
    title: req.body.path.slice(-150),
    source: { repo: `${owner}/${repo}`, path: req.body.path, url: `https://github.com/${owner}/${repo}/blob/HEAD/${req.body.path}` },
  });
  res.status(201).json({ review });
});

export default router;
