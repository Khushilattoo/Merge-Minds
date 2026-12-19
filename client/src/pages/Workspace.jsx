import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, FileCode2, ExternalLink, Github, ScanLine } from "lucide-react";
import api, { errorMessage } from "../api.js";
import CodeEditor from "../components/CodeEditor.jsx";
import ReviewResults from "../components/ReviewResults.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

import { ResultsSkeleton } from "../components/Skeleton.jsx";
import { LANGUAGES, MAX_CODE_LENGTH } from "../constants.js";
import { useToast } from "../context/ToastContext.jsx";

export default function Workspace() {
  const toast = useToast();
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [samples, setSamples] = useState([]);
  const [pendingSample, setPendingSample] = useState(null); // sample waiting for confirmation
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/samples")
      .then((res) => setSamples(res.data.samples))
      .catch(() => {});
  }, []);

  function loadSample(id) {
    const sample = samples.find((s) => s.id === id);
    if (!sample) return;
    // Never overwrite the user's code without asking
    if (code.trim() && code !== sample.code) setPendingSample(sample);
    else applySample(sample);
  }

  function applySample(sample) {
    setError("");
    setLanguage(sample.language);
    setCode(sample.code);
    setTitle(sample.title);
    setReview(null);
    setPendingSample(null);
  }

  async function submit() {
    setError("");
    if (!code.trim()) {
      setError("Please paste or type some code first");
      return;
    }
    setLoading(true);
    setReview(null);
    try {
      const res = await api.post("/reviews", { code, language, title });
      setReview(res.data.review);
      toast.success("Review saved to your history");
    } catch (err) {
      const message = errorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Code review</h1>
      <p className="text-sm text-muted -mt-3">
        Remove secrets before submitting. Large inputs are reviewed in sections.
      </p>

      <div className="work-grid">
        {/* Left: editor and controls */}
        <div className="editor-panel">
          <div className="editor-title">
            <FileCode2 size={17} />
            Source code
            <Link to="/github">
              <Github size={15} />
              Import from GitHub
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="language">
                Language
              </label>
              <select
                disabled={loading}
                id="language"
                className="input"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="title">
                Title (optional)
              </label>
              <input
                disabled={loading}
                id="title"
                className="input"
                value={title}
                maxLength={100}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My login function"
              />
            </div>
            <div>
              <label className="label" htmlFor="sample">
                Sample code
              </label>
              <select
                disabled={loading}
                id="sample"
                className="input"
                value=""
                onChange={(e) => loadSample(e.target.value)}
              >
                <option value="">Load a sample...</option>
                {samples.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            height="clamp(300px, 49vh, 540px)"
            readOnly={loading}
          />

          <div className="flex items-center justify-between">
            <span className={`text-xs ${code.length > MAX_CODE_LENGTH ? "text-rose-ink" : "text-muted"}`}>
              {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} characters
            </span>
            <button
              className="btn btn-primary"
              onClick={submit}
              disabled={loading || code.length > MAX_CODE_LENGTH}
            >
              <Play size={16} /> {loading ? "Reviewing..." : "Review code"}
            </button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">
              {error}
            </p>
          )}
        </div>

        {/* Right: results */}
        <div className="space-y-3">
          {loading ? (
            <ResultsSkeleton />
          ) : review ? (
            <>
              <Link to={`/reviews/${review._id}`} className="btn btn-ghost w-full">
                <ExternalLink size={15} /> Open full review page
              </Link>
              <ReviewResults key={review._id} review={review} />
            </>
          ) : (
            <section className="results-placeholder">
              <ScanLine size={53} />
              <h2>Ready for review</h2>
              <p>Run a review to see your quality score, flagged lines and suggested fixes here.</p>
            </section>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingSample)}
        title="Replace your code?"
        message="Loading the sample will replace the code in the editor. This cannot be undone."
        confirmText="Replace code"
        onConfirm={() => applySample(pendingSample)}
        onCancel={() => setPendingSample(null)}
      />
    </div>
  );
}
