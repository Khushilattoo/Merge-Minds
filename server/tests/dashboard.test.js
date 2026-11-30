import { describe, it, expect } from "vitest";
import { computeStats, computeTrends, computeCommonMistakes } from "../services/dashboardService.js";

const reviews = [
  { _id: "1", score: 80, createdAt: "2026-01-02", issues: [{ title: "SQL injection", severity: "high", category: "security" }] },
  { _id: "2", score: 60, createdAt: "2026-01-01", issues: [
    { title: "sql injection", severity: "high", category: "security" },
    { title: "Nested loops", severity: "medium", category: "performance" },
  ] },
];

describe("dashboard calculations", () => {
  it("calculates totals, average and counts", () => {
    const stats = computeStats(reviews);
    expect(stats.totalReviews).toBe(2);
    expect(stats.averageScore).toBe(70);
    expect(stats.totalIssues).toBe(3);
    expect(stats.severityCounts.high).toBe(2);
    expect(stats.categoryCounts.security).toBe(2);
  });
  it("handles a new user with no reviews", () => {
    const stats = computeStats([]);
    expect(stats.totalReviews).toBe(0);
    expect(stats.averageScore).toBe(0);
  });
  it("sorts trends from oldest to newest", () => {
    expect(computeTrends(reviews).map((t) => t.score)).toEqual([60, 80]);
  });
  it("groups repeated mistakes ignoring letter case", () => {
    const mistakes = computeCommonMistakes(reviews);
    expect(mistakes[0].count).toBe(2);
  });
});
