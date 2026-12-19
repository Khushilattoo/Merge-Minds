import { useState } from "react";
import { Copy, GitCompare, Info } from "lucide-react";
import { defineEditorTheme } from "./editorTheme.js";
import { DiffEditor } from "@monaco-editor/react";
import SeverityBadge from "./SeverityBadge.jsx";
import { CATEGORY_LABELS } from "../constants.js";
import { useToast } from "../context/ToastContext.jsx";

export default function IssueCard({ issue, language }) {
  const [comparing, setComparing] = useState(false);
  const toast = useToast();

  async function copyFix() {
    try {
      await navigator.clipboard.writeText(issue.fixedCode);
      toast.success("Fix copied to clipboard");
    } catch {
      toast.error("Could not copy. Please select the text and copy it yourself");
    }
  }

  return (
    <article className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={issue.severity} />
        <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs text-body">
          {CATEGORY_LABELS[issue.category] || issue.category}
        </span>
        {issue.line ? (
          <span className="text-xs text-muted">Line {issue.line}</span>
        ) : (
          <span className="text-xs text-muted">Line not identified</span>
        )}
      </div>

      <h3 className="text-base font-semibold text-ink">{issue.title}</h3>
      <p className="text-sm leading-relaxed text-body">{issue.explanation}</p>

      {issue.suggestion && (
        <p className="rounded-xl bg-sky-soft p-3 text-sm text-body">
          <strong className="text-link">How to fix: </strong>
          {issue.suggestion}
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <p className="label">Original code</p>
          <pre className="code-block code-old">{issue.snippet || "Code snippet not available"}</pre>
        </div>
        <div>
          <p className="label">Suggested fix</p>
          <pre className="code-block code-new">
            {issue.fixedCode || "No code fix was suggested for this issue"}
          </pre>
        </div>
      </div>

      {issue.fixedCode && (
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={copyFix}>
            <Copy size={15} /> Copy fix
          </button>
          <button className="btn btn-ghost" onClick={() => setComparing(!comparing)}>
            <GitCompare size={15} /> {comparing ? "Hide comparison" : "Compare changes"}
          </button>
        </div>
      )}

      {comparing && issue.fixedCode && (
        <div className="overflow-hidden rounded-xl border border-line">
          <DiffEditor
            height="220px"
            language={language === "cpp" ? "cpp" : language}
            original={issue.snippet}
            modified={issue.fixedCode}
            theme="merge-light"
            beforeMount={defineEditorTheme}
            options={{
              readOnly: true,
              renderSideBySide: true,
              minimap: { enabled: false },
              fontSize: 13,
              automaticLayout: true,
              scrollBeyondLastLine: false,
            }}
          />
        </div>
      )}

      {issue.confidenceNote && (
        <p className="flex items-start gap-2 text-xs text-muted">
          <Info size={14} className="mt-0.5 shrink-0" />
          {issue.confidenceNote}
        </p>
      )}
    </article>
  );
}
