import Review from "../models/Review.js";
import { analyzeCode } from "./aiService.js";
import { calculateScore } from "./scoreService.js";

// Runs the analysis, calculates the score, and saves the review for the user.
export async function createReview({ userId, sourceType = "pasted", language, code, title, source }) {
  const { analysis, provider } = await analyzeCode({ code, language });
  const { score, categoryScores } = calculateScore(analysis.issues);

  return Review.create({
    userId,
    sourceType,
    title: title || "Untitled review",
    language,
    source,
    code,
    issues: analysis.issues,
    score,
    categoryScores,
    summary: analysis.summary,
    complexity: analysis.complexity,
    recommendations: analysis.recommendations,
    provider,
  });
}
