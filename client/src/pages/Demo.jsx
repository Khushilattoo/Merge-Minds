import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import api, { errorMessage } from "../api.js";
import CodeEditor from "../components/CodeEditor.jsx";
import ReviewResults from "../components/ReviewResults.jsx";
import { ResultsSkeleton } from "../components/Skeleton.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Public page: anyone can try the demo review without an account.
export default function Demo() {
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
        <h1 className="text-2xl font-bold text-ink">Try the demo</h1>
        <p className="mt-1 text-sm text-muted">
          Pick a sample file with intentional bugs and run a review. The demo uses simple rules, not AI.{" "}
          <Link to="/register" className="text-link hover:underline">Create an account</Link> to save reviews.
        </p>
      </div>

      {error && <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex gap-2">
            <select className="input" value={sampleId} onChange={(e) => pickSample(e.target.value)} aria-label="Sample file">
              {samples.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <button className="btn btn-primary shrink-0" onClick={runDemo} disabled={loading || !sample}>
              <Play size={16} /> {loading ? "Reviewing..." : "Run review"}
            </button>
          </div>
          <CodeEditor value={code} onChange={setCode} language={sample?.language === "cpp" ? "cpp" : sample?.language} height="560px" />
        </div>
        <div>
          {loading ? <ResultsSkeleton /> : review ? <ReviewResults review={review} /> : (
            <div className="card text-sm text-muted">Press <strong className="text-ink">Run review</strong> to see the results here.</div>
          )}
        </div>
      </div>
    </div>
  );
}
