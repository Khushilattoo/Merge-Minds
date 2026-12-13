import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, FileCode2, ExternalLink } from "lucide-react";
import api, { errorMessage } from "../api.js";
import CodeEditor from "../components/CodeEditor.jsx";
import ReviewResults from "../components/ReviewResults.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import EmptyState from "../components/EmptyState.jsx";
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
    api.get("/samples").then((res) => setSamples(res.data.samples)).catch(() => {});
  }, []);

  function loadSample(id) {
    const sample = samples.find((s) => s.id === id);
    if (!sample) return;
    // Never overwrite the user's code without asking
    if (code.trim() && code !== sample.code) setPendingSample(sample);
    else applySample(sample);
  }

  function applySample(sample) {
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

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: editor and controls */}
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="language">Language</label>
              <select id="language" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="title">Title (optional)</label>
              <input id="title" className="input" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="My login function" />
            </div>
            <div>
              <label className="label" htmlFor="sample">Sample code</label>
              <select id="sample" className="input" value="" onChange={(e) => loadSample(e.target.value)}>
                <option value="">Load a sample...</option>
                {samples.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
          </div>

          <CodeEditor value={code} onChange={setCode} language={language === "cpp" ? "cpp" : language} height="480px" />

          <div className="flex items-center justify-between">
            <span className={`text-xs ${code.length > MAX_CODE_LENGTH ? "text-rose-ink" : "text-muted"}`}>
              {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} characters
            </span>
            <button className="btn btn-primary" onClick={submit} disabled={loading || code.length > MAX_CODE_LENGTH}>
              <Play size={16} /> {loading ? "Reviewing..." : "Review code"}
            </button>
          </div>
          {error && <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">{error}</p>}
        </div>

        {/* Right: results */}
        <div className="space-y-3">
          {loading ? (
            <ResultsSkeleton />
          ) : review ? (
            <>
              <Link to={`/reviews/${review._id}`} className="btn btn-ghost w-full"><ExternalLink size={15} /> Open full review page</Link>
              <ReviewResults review={review} />
            </>
          ) : (
            <EmptyState icon={FileCode2} title="Your results will appear here" text="Paste your code on the left, choose the language, and press Review code. You can also load a sample with intentional bugs." />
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
