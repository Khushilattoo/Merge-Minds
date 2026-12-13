// Pure functions: they only calculate from the reviews we pass in (easy to test).

const SEVERITIES = ["critical", "high", "medium", "low"];

export function countSeverities(issues = []) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const issue of issues) {
    if (counts[issue.severity] !== undefined) counts[issue.severity] += 1;
  }
  return counts;
}

export function computeStats(reviews) {
  const severityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  const categoryCounts = {};
  let scoreTotal = 0;
  let totalIssues = 0;

  for (const review of reviews) {
    scoreTotal += review.score;
    for (const issue of review.issues || []) {
      totalIssues += 1;
      if (SEVERITIES.includes(issue.severity)) severityCounts[issue.severity] += 1;
      categoryCounts[issue.category] = (categoryCounts[issue.category] || 0) + 1;
    }
  }

  return {
    totalReviews: reviews.length,
    averageScore: reviews.length ? Math.round((scoreTotal / reviews.length) * 10) / 10 : 0,
    totalIssues,
    severityCounts,
    categoryCounts,
  };
}

// Score of each review over time, oldest first (max 30 points).
export function computeTrends(reviews) {
  return [...reviews]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-30)
    .map((r) => ({
      id: r._id,
      date: new Date(r.createdAt).toISOString().slice(0, 10),
      score: r.score,
    }));
}

// Issues that appear again and again across reviews.
export function computeCommonMistakes(reviews, limit = 8) {
  const map = new Map();
  for (const review of reviews) {
    for (const issue of review.issues || []) {
      const key = issue.title.trim().toLowerCase();
      const entry = map.get(key) || { title: issue.title, category: issue.category, count: 0 };
      entry.count += 1;
      map.set(key, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
