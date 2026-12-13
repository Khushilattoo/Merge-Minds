// HOW THE SCORE WORKS (simple and the same every time):
//   Start at 100 points. Subtract points for every issue found:
//   critical = 20, high = 10, medium = 5, low = 2.
//   The score never goes below 0.
//   Each category (bug, security, ...) gets its own score using only its issues.
// This is a rough guide for learning. It is NOT an objective measure of software quality.

export const PENALTY = { critical: 20, high: 10, medium: 5, low: 2 };

const CATEGORY_KEYS = {
  bug: "bug",
  security: "security",
  performance: "performance",
  readability: "readability",
  "best-practice": "bestPractice",
};

function clamp(number) {
  return Math.max(0, Math.min(100, number));
}

export function calculateScore(issues = []) {
  let total = 100;
  const categoryScores = { bug: 100, security: 100, performance: 100, readability: 100, bestPractice: 100 };

  for (const issue of issues) {
    const penalty = PENALTY[issue.severity] || 0;
    total -= penalty;
    const key = CATEGORY_KEYS[issue.category];
    if (key) categoryScores[key] -= penalty;
  }

  for (const key of Object.keys(categoryScores)) {
    categoryScores[key] = clamp(categoryScores[key]);
  }
  return { score: clamp(total), categoryScores };
}
