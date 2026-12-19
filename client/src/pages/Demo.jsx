import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { Link } from "react-router-dom";
import { Play, ScanLine } from "lucide-react";
import api, { errorMessage } from "../api.js";
import CodeEditor from "../components/CodeEditor.jsx";
import ReviewResults from "../components/ReviewResults.jsx";
import { ResultsSkeleton } from "../components/Skeleton.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Public page: anyone can try the demo review without an account.
export default function Demo() {
  const { user } = useAuth();
  const toast = useToast();
  const [samples, setSamples] = useState([]);
  const [sampleId, setSampleId] = useState("java");
  const [code, setCode] = useState("");
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/samples")
      .then((res) => {
        setSamples(res.data.samples);
        setCode(res.data.samples[0].code);
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const sample = samples.find((s) => s.id === sampleId);

  function pickSample(id) {
    setSampleId(id);
    setCode(samples.find((s) => s.id === id).code);
    setReview(null);
  }

  async function runDemo() {
    setLoading(true);
    setReview(null);
    setError("");
    try {
      const res = await api.post("/demo/analyze", { code, language: sample.language });
      setReview(res.data.review);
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
      <div>
        <h1 className="text-2xl font-bold text-ink">Review playground</h1>
        <p className="mt-1 text-sm text-muted">
          Edit a sample and run the rule-based checker.{" "}
          <Link to={user ? "/review" : "/register"} className="text-link hover:underline">
            {user ? "Open Code review" : "Create an account"}
          </Link>{" "}
          to use AI and save reviews.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">
          {error}
        </p>
      )}

      <div className="work-grid">
        <div className="editor-panel">
          <div className="flex gap-2">
            <select
              disabled={loading}
              className="input"
              value={sampleId}
              onChange={(e) => pickSample(e.target.value)}
              aria-label="Sample file"
            >
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <button className="btn btn-primary shrink-0" onClick={runDemo} disabled={loading || !sample}>
              <Play size={16} /> {loading ? "Reviewing..." : "Run review"}
            </button>
          </div>
          <CodeEditor
            value={code}
            onChange={setCode}
            language={sample?.language === "cpp" ? "cpp" : sample?.language}
            height="clamp(300px, 59vh, 560px)"
            readOnly={loading}
          />
        </div>
        <div>
          {loading ? (
            <ResultsSkeleton />
          ) : review ? (
            <ReviewResults review={review} />
          ) : (
            <div className="results-placeholder">
              <ScanLine size={53} />
              <h2>Ready for review</h2>
              <p>Select a file and run a review to see the issues and suggested fixes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
