import { describe, it, expect } from "vitest";
import { validateAiResponse, extractJson, checkLineNumbers, validatePractice } from "../services/aiService.js";

describe("AI response validation", () => {
  it("fixes unsupported severity and category values", () => {
    const result = validateAiResponse({
      issues: [{ title: "Problem", severity: "SUPER", category: "weird", line: -3 }],
    });
    expect(result.issues[0].severity).toBe("low");
    expect(result.issues[0].category).toBe("best-practice");
    expect(result.issues[0].line).toBeNull();
  });
  it("fills in missing fields with safe defaults", () => {
    const result = validateAiResponse({ issues: [] });
    expect(result.summary).toBe("");
    expect(result.complexity.time).toBe("Unknown");
    expect(result.recommendations).toEqual([]);
  });
  it("skips issues without a title", () => {
    const result = validateAiResponse({ issues: [{ severity: "high" }, { title: "Ok" }] });
    expect(result.issues).toHaveLength(1);
  });
  it("throws when issues is missing", () => {
    expect(() => validateAiResponse({ summary: "hi" })).toThrow();
    expect(() => validateAiResponse(null)).toThrow();
  });
  it("throws on malformed JSON and accepts fenced JSON", () => {
    expect(() => extractJson("not json")).toThrow();
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });
  it("validates practice questions", () => {
    expect(() => validatePractice({ questions: [{ question: "q" }] })).toThrow();
    const ok = validatePractice({
      questions: [{ question: "q", options: ["a", "b", "c", "d"], answerIndex: 2, explanation: "e" }],
    });
    expect(ok[0].answerIndex).toBe(2);
  });
});

describe("line number checking", () => {
  const code = "a = 1\nb = 2\nc = 3";
  it("corrects a wrong line number using the snippet", () => {
    const [issue] = checkLineNumbers(code, [{ snippet: "b = 2", line: 1 }]);
    expect(issue.line).toBe(2);
  });
  it("removes a line number when the snippet cannot be found", () => {
    const [issue] = checkLineNumbers(code, [{ snippet: "zzz", line: 2 }]);
    expect(issue.line).toBeNull();
  });
  it("removes line numbers outside the file", () => {
    const [issue] = checkLineNumbers(code, [{ snippet: "", line: 99 }]);
    expect(issue.line).toBeNull();
  });
});
