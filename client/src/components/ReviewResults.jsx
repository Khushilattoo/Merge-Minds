import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, FlaskConical } from "lucide-react";
import ScoreRing from "./ScoreRing.jsx";
import IssueCard from "./IssueCard.jsx";
import { CATEGORY_LABELS, SEVERITIES } from "../constants.js";

const CATEGORY_ORDER = ["bug", "security", "performance", "readability", "bestPractice"];

// Shows a full review: score, categories, complexity, filters, issues, recommendations.
// It is used on the review page, the details page, the GitHub page and the demo page.
export default function ReviewResults({ review }) {
  const [filter, setFilter] = useState("all");
  const issues = review.issues || [];

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  issues.forEach((i) => {
    counts[i.severity] += 1;
  });
  const shown = filter === "all" ? issues : issues.filter((i) => i.severity === filter);

  return (
    <div className="space-y-4">
      {review.provider?.name === "fallback-rules" && (
        <div role="status" className="rounded-xl border border-sky-edge bg-sky-soft p-3 text-sm text-sky-ink">
          AI review could not finish. These results use built-in checks only.
        </div>
      )}
      {review.provider?.demo && (
        <div className="flex items-start gap-2 rounded-xl border border-sky-edge bg-sky-soft p-3 text-sm text-sky-ink">
          <FlaskConical size={18} className="mt-0.5 shrink-0" />
          <span>
            <strong>Rule-based review.</strong> No code was sent to an AI model.
          </span>
        </div>
      )}

      <div className="card flex flex-col gap-5 sm:flex-row sm:items-center">
        <ScoreRing score={review.score} />
        <div className="flex-1 space-y-2">
          <p className="text-sm text-body">{review.summary || "Review complete."}</p>
          <div className="flex flex-wrap gap-2 text-xs">
            {SEVERITIES.map((s) => (
              <span key={s} className="rounded-full bg-soft px-2.5 py-1 capitalize text-body">
                {s}: <strong className="text-ink">{counts[s]}</strong>
              </span>
            ))}
          </div>
          <p className="text-xs text-muted">
            Deductions per issue: critical âˆ’20, high âˆ’10, medium âˆ’5, low âˆ’2.
          </p>
        </div>
      </div>

      <details className="card analysis-block">
        <summary>
          Score breakdown &amp; complexity <ChevronDown size={17} />
        </summary>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-ink">Score by category</h3>
            {CATEGORY_ORDER.map((key) => {
              const value = review.categoryScores?.[key] ?? 100;
              return (
                <div key={key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span>{CATEGORY_LABELS[key]}</span>
                    <span className="text-ink">{value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-soft">
                    <div className="bar-fill h-2 rounded-full" style={{ width: `${value}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-ink">Complexity (estimate)</h3>
            <p className="text-sm">
              Time: <strong className="text-ink">{review.complexity?.time || "Unknown"}</strong>
            </p>
            <p className="text-sm">
              Space: <strong className="text-ink">{review.complexity?.space || "Unknown"}</strong>
            </p>
            <p className="text-xs text-muted">{review.complexity?.explanation}</p>
            <p className="text-xs text-muted">
              This is an estimate from the code you sent, not a measurement.
            </p>
          </div>
        </div>
      </details>

      <p className="flex items-start gap-2 text-xs text-muted">
        <AlertTriangle size={14} className="mt-0.5 shrink-0 text-butter-ink" />
        Check suggested fixes against your tests before merging.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter issues by severity">
        {["all", ...SEVERITIES].map((s) => (
          <button
            key={s}
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${
              filter === s ? "border-link bg-sky-soft text-ink" : "border-line text-muted hover:text-ink"
            }`}
          >
            {s === "all" ? `All (${issues.length})` : `${s} (${counts[s]})`}
          </button>
        ))}
      </div>

      {issues.length === 0 ? (
        <div className="card flex items-center gap-3 text-sm text-mint-ink">
          <CheckCircle2 /> No issues were found. That does not guarantee the code is perfect, so a human
          review still helps.
        </div>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted">No issues with this severity.</p>
      ) : (
        <div className="space-y-3">
          {shown.map((issue, index) => (
            <IssueCard key={`${issue.title}-${index}`} issue={issue} language={review.language} />
          ))}
        </div>
      )}

      {review.recommendations?.length > 0 && (
        <div className="card">
          <h3 className="mb-2 font-semibold text-ink">Recommendations</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-body">
            {review.recommendations.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
