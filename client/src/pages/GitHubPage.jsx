import { useState } from "react";
import { Link } from "react-router-dom";
import { Github, Star, FileCode2, ExternalLink } from "lucide-react";
import api, { errorMessage } from "../api.js";
import ReviewResults from "../components/ReviewResults.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { ResultsSkeleton } from "../components/Skeleton.jsx";
import { languageLabel } from "../constants.js";
import { useToast } from "../context/ToastContext.jsx";

export default function GitHubPage() {
  const toast = useToast();
  const [url, setUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState(""); // the URL we successfully loaded
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewing, setReviewing] = useState("");
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");

  async function loadFiles(e) {
    e.preventDefault();
    setError("");
    setFilter("");
    setData(null);
    setReview(null);
    setLoading(true);
    try {
      const res = await api.get("/github/files", { params: { url } });
      setData(res.data);
      setRepoUrl(url);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function reviewFile(path) {
    setError("");
    setReview(null);
    setReviewing(path);
    try {
      const res = await api.post("/github/review-file", { url: repoUrl, path });
      setReview(res.data.review);
      toast.success("File reviewed and saved to your history");
    } catch (err) {
      const message = errorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setReviewing("");
    }
  }

  const files = data ? data.files.filter((f) => f.path.toLowerCase().includes(filter.toLowerCase())) : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">GitHub repository</h1>
        <p className="mt-1 text-sm text-muted">
          Choose a public file up to 100 KB. Large files are reviewed in sections.
        </p>
      </div>

      <form onSubmit={loadFiles} className="flex flex-col gap-2 sm:flex-row">
        <input
          className="input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/owner/repository"
          required
          aria-label="Repository URL"
        />
        <button className="btn btn-primary shrink-0" disabled={loading}>
          <Github size={16} /> {loading ? "Loading..." : "Load files"}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">
          {error}
        </p>
      )}

      {!data && !loading && !error && (
        <EmptyState
          icon={Github}
          title="No repository loaded"
          text="Enter a public repository link above. Supported files: HTML, CSS, JavaScript (JSX), TypeScript (TSX), Java, Python and C++."
        />
      )}

      {data && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="card">
              <h2 className="font-semibold text-ink">{data.repo.fullName}</h2>
              {data.repo.description && <p className="mt-1 text-sm text-muted">{data.repo.description}</p>}
              <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                <Star size={13} /> {data.repo.stars.toLocaleString()} stars
              </p>
            </div>

            <input
              className="input"
              placeholder="Filter files"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter files"
            />

            {data.truncated && (
              <p className="text-xs text-butter-ink">
                This repository is very large, so GitHub returned only part of the file list.
              </p>
            )}

            {files.length > 200 && <p className="text-sm text-muted">Showing 200 of {files.length} matches. Filter by path to find more.</p>}
            {files.length === 0 ? (
              <EmptyState
                icon={FileCode2}
                title="No supported files"
                text={
                  data.files.length === 0
                    ? "No matching files up to 100 KB on the default branch. Try HTML, CSS, JS, JSX, TS, TSX, Java, Python or C++."
                    : "No file matches your filter."
                }
              />
            ) : (
              <ul className="max-h-[560px] space-y-2 overflow-auto pr-1">
                {files.slice(0, 200).map((f) => (
                  <li key={f.path} className="card flex items-center gap-3 p-3">
                    <FileCode2 size={18} className="shrink-0 text-link" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{f.path}</p>
                      <p className="text-xs text-muted">
                        {languageLabel(f.language)} Â· {(f.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <button
                      className="btn btn-primary shrink-0"
                      onClick={() => reviewFile(f.path)}
                      disabled={Boolean(reviewing)}
                    >
                      {reviewing === f.path ? "Reviewing..." : "Review"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3">
            {reviewing ? (
              <ResultsSkeleton />
            ) : review ? (
              <>
                <div className="card">
                  <p className="text-xs text-muted">Reviewed file</p>
                  <p className="break-all font-semibold text-ink">{review.title}</p>
                  <Link
                    to={`/reviews/${review._id}`}
                    className="mt-1 inline-flex items-center gap-1 text-sm text-link hover:underline"
                  >
                    Open full review <ExternalLink size={13} />
                  </Link>
                </div>
                <ReviewResults review={review} />
              </>
            ) : (
              <EmptyState
                icon={FileCode2}
                title="Pick a file to review"
                text="Press Review next to a file. The results will show here."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
