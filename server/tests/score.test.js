import { describe, it, expect } from "vitest";
import { calculateScore } from "../services/scoreService.js";
import { analyzeWithRules } from "../services/demoEngine.js";
import { samples } from "../data/samples.js";

describe("quality score", () => {
  it("is 100 when there are no issues", () => {
    expect(calculateScore([]).score).toBe(100);
  });
  it("subtracts points by severity", () => {
    const { score } = calculateScore([{ severity: "critical", category: "security" }, { severity: "low", category: "bug" }]);
    expect(score).toBe(78);
  });
  it("calculates a score for each category", () => {
    const { categoryScores } = calculateScore([{ severity: "high", category: "security" }]);
    expect(categoryScores.security).toBe(90);
    expect(categoryScores.bug).toBe(100);
  });
  it("never goes below 0", () => {
    const many = Array.from({ length: 10 }, () => ({ severity: "critical", category: "bug" }));
    expect(calculateScore(many).score).toBe(0);
  });
});

describe("demo engine (no AI)", () => {
  it("is deterministic", () => {
    const sample = samples[0];
    expect(analyzeWithRules(sample.code, sample.language)).toEqual(analyzeWithRules(sample.code, sample.language));
  });
  it("finds issues in every sample file", () => {
    for (const s of samples) {
      expect(analyzeWithRules(s.code, s.language).issues.length).toBeGreaterThan(0);
    }
  });
  it("reports real line numbers", () => {
    const code = "x = 1\neval(input)\n";
    const [issue] = analyzeWithRules(code, "python").issues;
    expect(issue.line).toBe(2);
  });
});
