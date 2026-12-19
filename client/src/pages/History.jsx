import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon, Trash2, Search } from "lucide-react";
import api, { errorMessage } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import { LANGUAGES, SEVERITIES, formatDate, languageLabel } from "../constants.js";
import { useToast } from "../context/ToastContext.jsx";

export default function History() {
  const toast = useToast();
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [language, setLanguage] = useState("");
  const [severity, setSeverity] = useState("");
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [selected, setSelected] = useState([]); // up to 2 reviews to compare

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/reviews", { params: { page, limit: 8, q, language, severity } });
      setReviews(res.data.reviews);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // Reload when the page, language or severity changes
  useEffect(() => {
    load();
  }, [page, language, severity]); // eslint-disable-line react-hooks/exhaustive-deps

  function search(e) {
    e.preventDefault();
    if (page === 1) load();
    else setPage(1);
  }

  async function confirmDelete() {
    try {
      await api.delete(`/reviews/${toDelete.id}`);
      toast.success("Review deleted");
      setSelected((s) => s.filter((r) => r.id !== toDelete.id));
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
      setToDelete(null);
    }
  }

  function toggleSelect(review) {
    setSelected((list) => {
      if (list.some((r) => r.id === review.id)) return list.filter((r) => r.id !== review.id);
      if (list.length === 2) return [list[1], review];
      return [...list, review];
    });
  }

  const hasFilters = q || language || severity;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink">Review history</h1>

      <form onSubmit={search} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input
          className="input"
          placeholder="Search by title"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search by title"
        />
        <select
          className="input"
          value={language}
          onChange={(e) => {
            setPage(1);
            setLanguage(e.target.value);
          }}
          aria-label="Filter by language"
        >
          <option value="">All languages</option>
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
        <select
          className="input capitalize"
          value={severity}
          onChange={(e) => {
            setPage(1);
            setSeverity(e.target.value);
          }}
          aria-label="Filter by severity"
        >
          <option value="">Any severity</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn btn-ghost">
          <Search size={16} /> Search
        </button>
      </form>

      {selected.length === 2 && (
        <div className="card">
          <h2 className="mb-2 font-semibold text-ink">Score comparison</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {selected.map((r) => (
              <div key={r.id} className="rounded-xl bg-soft p-3">
                <p className="truncate text-sm text-body">{r.title}</p>
                <p className="text-2xl font-bold text-ink">{r.score}</p>
                <p className="text-xs text-muted">{formatDate(r.createdAt)}</p>
              </div>
            ))}
            <div className="rounded-xl bg-sky-soft p-3">
              <p className="text-sm text-body">Change (second minus first)</p>
              <p className="text-2xl font-bold text-ink">
                {selected[1].score - selected[0].score > 0 ? "+" : ""}
                {selected[1].score - selected[0].score}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title={hasFilters ? "No reviews match your search" : "No reviews yet"}
          text={
            hasFilters
              ? "Try a different word or clear the filters."
              : "Your saved reviews will show up here."
          }
        >
          {!hasFilters && (
            <Link to="/review" className="btn btn-primary">
              Review your first code
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted">
            {total} review{total === 1 ? "" : "s"}. Select two reviews to compare scores.
          </p>
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="card !py-4 flex flex-wrap items-center gap-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-sky-700"
                  checked={selected.some((s) => s.id === r.id)}
                  onChange={() => toggleSelect(r)}
                  aria-label={`Select ${r.title} to compare`}
                />
                <Link to={`/reviews/${r.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink hover:underline">{r.title}</p>
                  <p className="text-xs text-muted">
                    {languageLabel(r.language)} · {formatDate(r.createdAt)} · {r.issueCount} issue
                    {r.issueCount === 1 ? "" : "s"}
                    {r.demo ? " · demo" : ""}
                  </p>
                </Link>
                <span className="rounded-full bg-soft px-3 py-1 text-sm font-bold text-ink">{r.score}</span>
                <button
                  className="btn btn-ghost"
                  onClick={() => setToDelete(r)}
                  aria-label={`Delete ${r.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-center gap-3">
            <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span className="text-sm text-muted">
              Page {page} of {pages}
            </span>
            <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this review?"
        message={toDelete ? `"${toDelete.title}" will be removed permanently.` : ""}
        confirmText="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
