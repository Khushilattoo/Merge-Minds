import { httpError } from "../utils/httpError.js";

// Only public repositories are supported in this first version.
// Safety: we NEVER fetch the URL the user typed. We only read "owner" and "repo" from it,
// check them with strict patterns, and call api.github.com ourselves (prevents SSRF).

const SUPPORTED = {
  ".html": "html", ".htm": "html", ".css": "css",
  ".ts": "typescript", ".tsx": "typescript", ".mts": "typescript", ".cts": "typescript",
  ".js": "javascript", ".jsx": "javascript", ".java": "java", ".py": "python", ".cpp": "cpp", ".cc": "cpp" };
export const MAX_FILE_BYTES = 100000;

export function parseRepoUrl(url) {
  if (typeof url !== "string") throw httpError(400, "Please enter a GitHub repository URL");
  const match = url.trim().match(/^https:\/\/github\.com\/([\w.-]{1,39})\/([\w.-]{1,100}?)(?:\.git)?\/?$/);
  if (!match || /^\.+$/.test(match[1]) || /^\.+$/.test(match[2])) {
    throw httpError(400, "Use a URL like https://github.com/owner/repository");
  }
  return { owner: match[1], repo: match[2] };
}

export function languageForPath(path) {
  const dot = path.lastIndexOf(".");
  if (dot === -1) return null;
  return SUPPORTED[path.slice(dot).toLowerCase()] || null;
}

export function isSafePath(path) {
  return (
    typeof path === "string" &&
    path.length > 0 &&
    path.length <= 300 &&
    !path.startsWith("/") &&
    !path.split("/").includes("..") &&
    /^[\w./@+-]+$/.test(path)
  );
}

async function githubFetch(url) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "MergeMind" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let response;
  try {
    response = await fetch(url, { headers, signal: controller.signal });
  } catch {
    throw httpError(502, "Could not reach GitHub. Please try again");
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    throw httpError(404, "Repository or file not found. It may be private or the URL is wrong");
  }
  const exhausted = response.headers.get("x-ratelimit-remaining") === "0";
  const retryAfter = Number(response.headers.get("retry-after"));
  if (response.status === 429 || (response.status === 403 && (exhausted || retryAfter > 0))) {
    const reset = Number(response.headers.get("x-ratelimit-reset"));
    const seconds = retryAfter > 0 ? retryAfter : exhausted ? reset - Date.now() / 1000 : 0;
    const minutes = Math.ceil(seconds / 60);
    const retry = Number.isFinite(minutes) && minutes > 0
      ? `Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`
      : "Please try again later.";
    throw httpError(429, `GitHub rate limit reached. ${retry}`);
  }
  if (!response.ok) throw httpError(502, "GitHub returned an error");
  return response.json();
}

export async function listRepoFiles(owner, repo) {
  const meta = await githubFetch(`https://api.github.com/repos/${owner}/${repo}`);
  const branch = encodeURIComponent(meta.default_branch || "main");
  const tree = await githubFetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);

  const files = (tree.tree || [])
    .filter((item) => item.type === "blob" && languageForPath(item.path) && item.size <= MAX_FILE_BYTES)
    .filter((item) => isSafePath(item.path))
    .map((item) => ({ path: item.path, size: item.size, language: languageForPath(item.path) }));

  return {
    repo: {
      fullName: meta.full_name,
      description: meta.description || "",
      stars: meta.stargazers_count || 0,
      defaultBranch: meta.default_branch,
    },
    files,
    truncated: Boolean(tree.truncated),
  };
}

export async function getFileContent(owner, repo, path) {
  if (!isSafePath(path)) throw httpError(400, "Invalid file path");
  const language = languageForPath(path);
  if (!language) throw httpError(400, "This file type is not supported yet");

  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const data = await githubFetch(`https://api.github.com/repos/${owner}/${repo}/contents/${encodedPath}`);

  if (Array.isArray(data) || data.type !== "file") throw httpError(400, "That path is not a file");
  if (data.size > MAX_FILE_BYTES) throw httpError(413, `File is too large (maximum ${MAX_FILE_BYTES} bytes)`);

  const bytes = Buffer.from(data.content || "", "base64");
  if (bytes.length > MAX_FILE_BYTES) throw httpError(413, "File exceeds 100 KB");
  const content = bytes.toString("utf8");
  return { content, language, size: data.size };
}
