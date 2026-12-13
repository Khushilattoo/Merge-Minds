import { afterEach, describe, it, expect, vi } from "vitest";
import {
  validateAiResponse,
  extractJson,
  checkLineNumbers,
  validatePractice,
  analyzeCode,
} from "../services/aiService.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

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

describe("AI provider integration", () => {
  it("sends a request and parses a valid review response", async () => {
    vi.stubEnv("AI_API_KEY", "test-api-key");
    vi.stubEnv("AI_BASE_URL", "https://example.test/v1");
    vi.stubEnv("AI_MODEL", "test-model");

    const review = {
      summary: "One issue found",
      issues: [{ title: "Possible bug", severity: "high", category: "bug", snippet: "return x" }],
      complexity: { time: "O(1)", space: "O(1)", explanation: "Constant work" },
      recommendations: [],
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify(review) } }] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await analyzeCode({ code: "return x", language: "javascript" });

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe("https://example.test/v1/chat/completions");
    expect(result.provider.demo).toBe(false);
    expect(result.analysis.summary).toBe("One issue found");
    expect(result.analysis.issues[0].line).toBe(1);
  });

  it("converts provider rate limits into a safe service error", async () => {
    vi.stubEnv("AI_API_KEY", "test-api-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      text: async () => "provider quota detail",
    }));

    await expect(analyzeCode({ code: "const x = 1;", language: "javascript" }))
      .rejects.toMatchObject({ status: 503, message: "The AI service is busy or over its limit. Try again soon" });
  });

  it("handles an unreachable AI provider", async () => {
    vi.stubEnv("AI_API_KEY", "test-api-key");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));

    await expect(analyzeCode({ code: "const x = 1;", language: "javascript" }))
      .rejects.toMatchObject({ status: 502, message: "Could not reach the AI service" });
  });
});
