import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Trash2, ArrowLeft, ExternalLink } from "lucide-react";
import api, { errorMessage } from "../api.js";
import CodeEditor from "../components/CodeEditor.jsx";
import ReviewResults from "../components/ReviewResults.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { formatDate, languageLabel } from "../constants.js";
import { useToast } from "../context/ToastContext.jsx";

export default function ReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    api
      .get(`/reviews/${id}`)
      .then((res) => setReview(res.data.review))
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  async function remove() {
    try {
      await api.delete(`/reviews/${id}`);
      toast.success("Review deleted");
      navigate("/history");
    } catch (err) {
      toast.error(errorMessage(err));
      setConfirmOpen(false);
    }
  }

  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">
          {error}
        </p>
        <Link to="/history" className="btn btn-ghost">
          <ArrowLeft size={16} /> Back to history
        </Link>
      </div>
    );
  }
  if (!review) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <Link to="/history" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} /> History
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{review.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {languageLabel(review.language)} · {formatDate(review.createdAt)} ·{" "}
            {review.sourceType === "github" ? "GitHub file" : "Pasted code"}
            {review.provider?.demo
              ? " · Demo mode"
              : review.provider?.model
                ? ` · ${review.provider.model}`
                : ""}
          </p>
          {review.source?.url && (
            <a
              href={review.source.url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-sm text-link hover:underline"
            >
              {review.source.repo}/{review.source.path} <ExternalLink size={13} />
            </a>
          )}
        </div>
        <button className="btn btn-danger" onClick={() => setConfirmOpen(true)}>
          <Trash2 size={15} /> Delete review
        </button>
      </div>

      <div className="work-grid">
        <div>
          <h2 className="mb-2 font-semibold text-ink">Submitted code</h2>
          <CodeEditor
            value={review.code}
            language={review.language === "cpp" ? "cpp" : review.language}
            readOnly
            height="560px"
          />
        </div>
        <ReviewResults review={review} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this review?"
        message="This permanently removes the review and its results. This cannot be undone."
        confirmText="Delete"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
