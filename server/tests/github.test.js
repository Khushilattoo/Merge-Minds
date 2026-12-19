import { describe, it, expect, vi, afterEach } from "vitest";
import { parseRepoUrl, languageForPath, isSafePath, getFileContent, listRepoFiles } from "../services/githubService.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function fakeFetch(status, body = {}, headers = {}) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => headers[name] ?? null },
    json: async () => body,
  });
}

describe("GitHub URL safety", () => {
  it("parses a normal URL", () => {
    expect(parseRepoUrl("https://github.com/facebook/react")).toEqual({ owner: "facebook", repo: "react" });
    expect(parseRepoUrl("https://github.com/a/b.git")).toEqual({ owner: "a", repo: "b" });
  });
  it("rejects other hosts and tricks (SSRF)", () => {
    expect(() => parseRepoUrl("http://github.com/a/b")).toThrow();
    expect(() => parseRepoUrl("https://evil.com/a/b")).toThrow();
    expect(() => parseRepoUrl("https://github.com.evil.com/a/b")).toThrow();
    expect(() => parseRepoUrl("https://github.com/a/b/../../x")).toThrow();
    expect(() => parseRepoUrl("https://localhost:5000/a/b")).toThrow();
    expect(() => parseRepoUrl(123)).toThrow();
  });
  it("detects supported files only", () => {
    expect(languageForPath("src/App.java")).toBe("java");
    expect(languageForPath("image.png")).toBeNull();
  });
  it("blocks unsafe paths", () => {
    expect(isSafePath("src/a.js")).toBe(true);
    expect(isSafePath("../secret.js")).toBe(false);
    expect(isSafePath("/etc/passwd")).toBe(false);
  });
});

describe("GitHub error handling", () => {
  it("uses the server token for public repository requests", async () => {
    vi.stubEnv("GITHUB_TOKEN", "mock-token");
    const request = fakeFetch(200, { tree: [], default_branch: "main" });
    vi.stubGlobal("fetch", request);
    await listRepoFiles("a", "b");
    expect(request).toHaveBeenCalledTimes(2);
    for (const [, options] of request.mock.calls) {
      expect(options.headers.Authorization).toBe("Bearer mock-token");
    }
  });
  it("rounds up the remaining quota reset time", async () => {
    vi.spyOn(Date, "now").mockReturnValue(1000000);
    vi.stubGlobal("fetch", fakeFetch(403, {}, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1061" }));
    await expect(listRepoFiles("a", "b")).rejects.toThrow("Try again in 2 minutes.");
  });
  it("uses Retry-After for secondary limits", async () => {
    vi.stubGlobal("fetch", fakeFetch(429, {}, { "retry-after": "45" }));
    await expect(listRepoFiles("a", "b")).rejects.toThrow("Try again in 1 minute.");
  });
  it("returns 404 for missing repositories", async () => {
    vi.stubGlobal("fetch", fakeFetch(404));
    await expect(listRepoFiles("a", "b")).rejects.toMatchObject({ status: 404 });
  });
  it("returns 429 when the GitHub rate limit is reached", async () => {
    vi.stubGlobal("fetch", fakeFetch(403, {}, { "x-ratelimit-remaining": "0" }));
    await expect(getFileContent("a", "b", "x.js")).rejects.toMatchObject({ status: 429 });
  });
  it("returns 413 for oversized files", async () => {
    vi.stubGlobal("fetch", fakeFetch(200, { type: "file", size: 999999, content: "" }));
    await expect(getFileContent("a", "b", "big.js")).rejects.toMatchObject({ status: 413 });
  });
  it("rejects unsupported file types before calling GitHub", async () => {
    const f = fakeFetch(200);
    vi.stubGlobal("fetch", f);
    await expect(getFileContent("a", "b", "logo.png")).rejects.toMatchObject({ status: 400 });
    expect(f).not.toHaveBeenCalled();
  });
  it("decodes file content", async () => {
    const content = Buffer.from("print('hi')").toString("base64");
    vi.stubGlobal("fetch", fakeFetch(200, { type: "file", size: 11, content }));
    const file = await getFileContent("a", "b", "x.py");
    expect(file.content).toBe("print('hi')");
    expect(file.language).toBe("python");
  });
});
