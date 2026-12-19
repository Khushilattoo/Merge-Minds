import { defineEditorTheme } from "./editorTheme.js";
import Editor from "@monaco-editor/react";

// The code editor (Monaco, the same editor used in VS Code)
export default function CodeEditor({ value, onChange, language, readOnly = false, height = "420px" }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <Editor
        height={height}
        language={language}
        value={value}
        theme="merge-light"
        beforeMount={defineEditorTheme}
        onChange={(v) => onChange && onChange(v || "")}
        loading={<div className="p-4 text-sm text-muted">Loading editor...</div>}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 23,
          lineNumbersMinChars: 3,
          renderLineHighlight: "none",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: "on",
          padding: { top: 18, bottom: 18 },
        }}
      />
    </div>
  );
}
