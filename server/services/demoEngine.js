// DEMO MODE: finds common problems with simple pattern rules. No AI is used.
// It is deterministic: the same code always gives the same answer.

const LOOP = /^\s*(for|while)\b/;
const indentOf = (line) => line.match(/^\s*/)[0].length;
const ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

const ENV_READ = {
  javascript: "process.env.MY_SECRET",
  java: 'System.getenv("MY_SECRET")',
  python: 'os.environ["MY_SECRET"]',
  cpp: 'std::getenv("MY_SECRET")',
};

const SQL_EXAMPLE = {
  javascript: 'db.query("SELECT * FROM users WHERE name = ?", [name]);',
  java: 'PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE name = ?");\nps.setString(1, name);',
  python: 'conn.execute("SELECT * FROM users WHERE name = ?", (name,))',
  cpp: "// Use your database library's prepared statements with placeholders",
};

const CATCH_EXAMPLE = {
  javascript: "} catch (error) {\n  console.error(error.message);\n  throw error;\n}",
  java: '} catch (Exception e) {\n    System.err.println("Error: " + e.getMessage());\n}',
  cpp: "} catch (const std::exception &e) {\n    std::cerr << e.what() << std::endl;\n}",
};

const rules = [
  {
    id: "image-alt", langs: ["html"],
    test: (l) => /<img\b(?![^>]*\salt\s*=)[^>]*>/i.test(l),
    title: "Image without alternative text", severity: "medium", category: "best-practice",
    explanation: "Screen readers need a text alternative for informative images.",
    suggestion: "Add descriptive alt text or an empty alt attribute for decorative images.",
  },
  {
    id: "css-important", langs: ["css"],
    test: (l) => /!\s*important\b/i.test(l),
    title: "Check whether !important is necessary", severity: "low", category: "readability",
    explanation: "Important declarations can make later styles difficult to override.",
    suggestion: "Prefer cascade layers or adjust the selector when possible.",
  },
  {
    id: "explicit-any", langs: ["typescript"],
    test: (l) => /:\s*any\b/.test(l),
    title: "Explicit any disables type checking", severity: "medium", category: "best-practice",
    explanation: "TypeScript cannot verify how this value is used.",
    suggestion: "Use a specific type or narrow an unknown value before using it.",
  },
  {
    id: "eval",
    langs: ["javascript", "python"],
    test: (l) => /\beval\s*\(/.test(l),
    title: "Use of eval() can run untrusted code",
    severity: "critical",
    category: "security",
    explanation: "eval() turns text into running code. If a user controls that text, they can run their own code on your server.",
    suggestion: "Avoid eval(). Parse the data you expect instead (for example JSON.parse, or a small safe calculator).",
    fix: (l, lang) => l.replace(/\beval\s*\(/, lang === "python" ? "ast.literal_eval(" : "JSON.parse("),
  },
  {
    id: "secret",
    langs: null,
    test: (l) => /(password|passwd|secret|api_?key|token)\w*\s*[:=]\s*["'][^"']{4,}["']/i.test(l),
    title: "Hard-coded secret in source code",
    severity: "high",
    category: "security",
    explanation: "Passwords and keys written in code get leaked when the code is shared or pushed to GitHub.",
    suggestion: "Read secrets from environment variables and keep them out of the repository.",
    fix: (l, lang) => l.replace(/(["'])[^"']{4,}\1/, ENV_READ[lang] || "process.env.MY_SECRET"),
  },
  {
    id: "sql",
    langs: null,
    test: (l) => /(select|insert|update|delete)\b.*["']\s*\+/i.test(l),
    title: "SQL query built with string concatenation",
    severity: "high",
    category: "security",
    explanation: "Joining user text into a SQL string allows SQL injection: an attacker can change what your query does.",
    suggestion: "Use parameterized queries (placeholders). Adapt the names in the example to your code.",
    fix: (l, lang) => SQL_EXAMPLE[lang],
  },
  {
    id: "offbyone",
    langs: null,
    test: (l) => /<=\s*[\w.]+\.(length\b|size\s*\(\))/.test(l) || /range\(\s*len\([^)]*\)\s*\+\s*1/.test(l),
    title: "Off-by-one loop condition",
    severity: "high",
    category: "bug",
    explanation: "Positions start at 0 and end at length - 1. Looping up to and including the length reads one item past the end.",
    suggestion: "Use < instead of <= (or remove the + 1 in range).",
    fix: (l) => l.replace("<=", "<").replace(/\)\s*\+\s*1/, ")"),
  },
  {
    id: "java-string-eq",
    langs: ["java"],
    test: (l) => /(==|!=)\s*"|"\s*(==|!=)/.test(l),
    title: "Strings compared with == instead of equals()",
    severity: "high",
    category: "bug",
    explanation: "In Java, == checks if two variables point to the same object, not whether the text is the same.",
    suggestion: 'Use equals(). Putting the literal first, like "admin".equals(role), also avoids null errors.',
    fix: (l) => l.replace(/(\w+)\s*==\s*("[^"]*")/, "$2.equals($1)"),
  },
  {
    id: "gets",
    langs: ["cpp"],
    test: (l) => /\bgets\s*\(/.test(l),
    title: "gets() can overflow the buffer",
    severity: "critical",
    category: "security",
    explanation: "gets() does not limit how much it reads, so long input overwrites memory. It was removed from modern C++.",
    suggestion: "Use fgets() (or std::getline) with a size limit.",
    fix: (l) => l.replace(/\bgets\s*\(\s*(\w+)\s*\)/, "fgets($1, sizeof($1), stdin)"),
  },
  {
    id: "strcpy",
    langs: ["cpp"],
    test: (l) => /\b(strcpy|strcat|sprintf)\s*\(/.test(l),
    title: "Unsafe C string function (possible buffer overflow)",
    severity: "high",
    category: "security",
    explanation: "These functions do not check the size of the destination, so too much data overwrites nearby memory.",
    suggestion: "Use a bounded version (strncpy, snprintf) or std::string.",
    fix: (l) => l.replace(/strcpy\s*\(\s*(\w+)\s*,\s*([^)]+)\)/, "strncpy($1, $2, sizeof($1) - 1)"),
  },
  {
    id: "loose-equals",
    langs: ["javascript"],
    test: (l) => /[^=!<>]==[^=]/.test(l) && !l.trim().startsWith("//"),
    title: "Loose equality (==) can give surprising results",
    severity: "medium",
    category: "bug",
    explanation: "== converts types before comparing, so 0 == '0' is true. This hides bugs.",
    suggestion: "Use === (strict equality) unless you really want type conversion.",
    fix: (l) => l.replace(/([^=!<>])==([^=])/, "$1===$2"),
  },
  {
    id: "empty-catch",
    langs: ["java", "javascript", "cpp"],
    test: (l, i, lines) => {
      if (!/\bcatch\s*\(.*\)\s*\{/.test(l)) return false;
      if (/\{\s*\}\s*$/.test(l)) return true;
      const next = lines.slice(i + 1).find((x) => x.trim() !== "");
      return /\{\s*$/.test(l) && next !== undefined && next.trim() === "}";
    },
    title: "Errors are silently ignored (empty catch block)",
    severity: "medium",
    category: "bug",
    explanation: "An empty catch hides the problem. The program keeps going and nobody knows something failed.",
    suggestion: "Log the error or handle it (for example return a safe default or show a message).",
    fix: (l, lang) => CATCH_EXAMPLE[lang],
  },
  {
    id: "bare-except",
    langs: ["python"],
    test: (l) => /^\s*except\s*:/.test(l),
    title: "Bare except catches every error",
    severity: "medium",
    category: "bug",
    explanation: "A bare except also catches things like KeyboardInterrupt and hides real bugs.",
    suggestion: "Catch the specific error you expect, and handle it clearly.",
    fix: () => "except ValueError:\n    return None  # handle the error you expect",
  },
  {
    id: "nested-loops",
    langs: null,
    test: (l, i, lines) => {
      if (!LOOP.test(l)) return false;
      const base = indentOf(l);
      for (let j = i + 1; j < Math.min(lines.length, i + 12); j++) {
        if (!lines[j].trim()) continue;
        if (indentOf(lines[j]) <= base) break;
        if (LOOP.test(lines[j])) return true;
      }
      return false;
    },
    title: "Nested loops may be slow on big inputs",
    severity: "medium",
    category: "performance",
    explanation: "A loop inside a loop usually takes about n x n steps (O(n^2)). It is fine for small data but slow for large data.",
    suggestion: "Think about a Set or a dictionary (hash map) to check items in one pass.",
    fix: null,
  },
  {
    id: "python-none",
    langs: ["python"],
    test: (l) => /[=!]=\s*None\b/.test(l),
    title: "Comparing with None using == or !=",
    severity: "low",
    category: "best-practice",
    explanation: "None is a single object, so Python style uses the identity check (is / is not).",
    suggestion: "Use 'is None' or 'is not None'.",
    fix: (l) => l.replace(/==\s*None/, "is None").replace(/!=\s*None/, "is not None"),
  },
  {
    id: "var",
    langs: ["javascript"],
    test: (l) => /^\s*var\s/.test(l),
    title: "var is old style; use const or let",
    severity: "low",
    category: "readability",
    explanation: "var is function scoped and can be redeclared, which causes surprising bugs.",
    suggestion: "Use const for values that do not change, and let for values that do.",
    fix: (l) => l.replace(/^var\b/, "const"),
  },
  {
    id: "console-log",
    langs: ["javascript"],
    test: (l) => /console\.log\(/.test(l),
    title: "Debug output left in the code",
    severity: "low",
    category: "best-practice",
    explanation: "console.log can leak private data and clutters real logs.",
    suggestion: "Remove it, or use a proper logger with log levels.",
    fix: null,
  },
];

const RECOMMENDATIONS = {
  security: "Never hard-code secrets, and never trust user input. Validate it and use parameterized queries.",
  bug: "Test edge cases such as empty lists, zero, null, and the last item of a loop.",
  performance: "Check loops inside loops. A Set or a map can often replace the inner loop.",
  readability: "Use clear names and modern syntax (const/let) so the code explains itself.",
  "best-practice": "Handle errors on purpose and remove leftover debug code.",
};

export function analyzeWithRules(code, language) {
  const lines = code.split("\n");
  const issues = [];
  const perRule = {};

  lines.forEach((line, index) => {
    for (const rule of rules) {
      if (rule.langs && !rule.langs.includes(language) &&
          !(language === "typescript" && rule.langs.includes("javascript"))) continue;
      if ((perRule[rule.id] || 0) >= 3) continue; // at most 3 findings per rule
      if (!rule.test(line, index, lines)) continue;

      perRule[rule.id] = (perRule[rule.id] || 0) + 1;
      const snippet = line.trim().slice(0, 1000);
      issues.push({
        title: rule.title,
        severity: rule.severity,
        category: rule.category,
        line: index + 1,
        snippet,
        explanation: rule.explanation,
        suggestion: rule.suggestion,
        fixedCode: rule.fix ? (rule.fix(snippet, language === "typescript" ? "javascript" : language) || "").slice(0, 2000) : "",
        confidenceNote: "Found by a simple pattern rule (not AI). Please verify it manually.",
      });
    }
  });

  issues.sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.line - b.line);
  const finalIssues = issues.slice(0, 20);

  const nested = finalIssues.some((i) => i.title.startsWith("Nested loops"));
  const hasLoop = lines.some((l) => LOOP.test(l));
  const complexity = nested
    ? { time: "O(n^2)", space: "O(1)", explanation: "Estimate from a simple pattern: a loop is nested inside another loop. Space is a guess." }
    : hasLoop
    ? { time: "O(n)", space: "O(1)", explanation: "Estimate from a simple pattern: loops were found but none nested. Space is a guess." }
    : { time: "O(1)", space: "O(1)", explanation: "No loops were found by the simple pattern rules. This is only a rough estimate." };

  const categories = [...new Set(finalIssues.map((i) => i.category))];
  const recommendations = categories.map((c) => RECOMMENDATIONS[c]);
  recommendations.push("Ask a teammate to review the code as well. Tools can miss things.");

  return {
    summary: finalIssues.length
      ? `Demo mode: ${finalIssues.length} possible issue(s) found using simple pattern rules. No AI was used.`
      : "Demo mode: nothing matched the simple pattern rules. This does not mean the code is bug-free.",
    issues: finalIssues,
    complexity,
    recommendations,
  };
}
