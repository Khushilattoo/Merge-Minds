export const defineEditorTheme = (monaco) =>
  monaco.editor.defineTheme("merge-light", {
    base: "vs",
    inherit: false,
    rules: [
      { token: "", foreground: "27364f" },
      { token: "keyword", foreground: "285db5", fontStyle: "bold" },
      { token: "string", foreground: "43649c" },
      { token: "number", foreground: "275fc7" },
      { token: "comment", foreground: "647188", fontStyle: "italic" },
      { token: "type", foreground: "345898" },
    ],
    colors: {
      "diffEditor.insertedTextBackground": "#99c3ff70",
      "diffEditor.removedTextBackground": "#bac5d570",
      "diffEditor.insertedLineBackground": "#eaf3ff88",
      "diffEditor.removedLineBackground": "#eff1f488",
      "editor.background": "#ffffff",
      "editorLineNumber.foreground": "#77859c",
      "editor.selectionBackground": "#d8e7ff",
    },
  });
