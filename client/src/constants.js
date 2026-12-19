export const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "java", label: "Java" },
  { value: "python", label: "Python" },
  { value: "cpp", label: "C++" },
];

export const SEVERITIES = ["critical", "high", "medium", "low"];

export const CATEGORY_LABELS = {
  bug: "Bugs",
  security: "Security",
  performance: "Performance",
  readability: "Readability",
  "best-practice": "Best practice",
  bestPractice: "Best practice",
};

export const MAX_CODE_LENGTH = 100000;

export function languageLabel(value) {
  return LANGUAGES.find((l) => l.value === value)?.label || value;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
