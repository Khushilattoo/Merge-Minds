import { parse } from "parse5";

const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value;
const has = (node, key) => attr(node, key) !== undefined;
const value = (node, key) => attr(node, key)?.trim() || "";
const skipped = new Set(["script", "style", "template", "noscript"]);

// Work on source only. Never load assets, run scripts or render user markup.
export function checkHtml(code) {
  const document = parse(code, {sourceCodeLocationInfo: true});
  const stack = [{node: document}];
  const elements = [];
  const ids = new Map();
  const externalLabels = new Set();
  const content = new Set();
  const hidden = new Set();
  // Iterative traversal also handles deeply nested input.
  while (stack.length) {
    const {node, label, invisible} = stack.pop();
    if (skipped.has(node.tagName)) continue;
    if (node.nodeName === "#text") {
      if (node.value.trim()) content.add(node);
      continue;
    }
    const id = attr(node, "id");
    if (id && !ids.has(id)) ids.set(id, node);
    const hide = invisible || has(node, "hidden") || value(node, "aria-hidden").toLowerCase() === "true";
    if (hide) hidden.add(node);
    if (node.sourceCodeLocation?.startTag) elements.push({node, label});
    const nextLabel = node.tagName === "label" ? node : label;
    for (let i = (node.childNodes?.length || 0) - 1; i >= 0; i--) {
      stack.push({node: node.childNodes[i], label: nextLabel, invisible: hide});
    }
  }
  // A hidden element can still provide text when referenced by aria-labelledby.
  for (let i = elements.length - 1; i >= 0; i--) {
    const {node} = elements[i];
    if (value(node, "aria-label") || (node.tagName === "img" && value(node, "alt")) ||
        node.childNodes?.some(child => (!hidden.has(child) || hidden.has(node)) && content.has(child))) {
      content.add(node);
    }
    if (node.tagName === "label" && content.has(node) && !hidden.has(node) && attr(node, "for")) {
      externalLabels.add(attr(node, "for"));
    }
  }
  function named(node) {
    return value(node, "aria-label") || value(node, "title") ||
      value(node, "aria-labelledby").split(/\s+/).some(id => content.has(ids.get(id)));
  }
  const findings = [];
  function report(node, key, title, explanation, suggestion, example, severity = "medium") {
    const {startOffset, endOffset, startLine} = node.sourceCodeLocation.startTag;
    const snippet = code.slice(startOffset, Math.min(endOffset, startOffset + 1000));
    findings.push({
      key, title: "Accessibility: " + title, line: startLine, category: "best-practice",
      severity, snippet, explanation, suggestion, fixedCode: example,
      confidenceNote: "Static HTML check. Adapt the example to the page and verify the rendered result.",
    });
  }
  const page = elements.find(({node}) => node.tagName === "html")?.node;
  if (page && !value(page, "lang")) {
    report(page, /language|\blang\b/i, "Missing page language",
      "A screen reader needs the page language to choose the right pronunciation.",
      "Set lang to the language of this document. Use en for English.", '<html lang="en">');
  }
  if (page && !elements.some(({node}) => node.tagName === "title" && node.parentNode?.tagName === "head" && content.has(node))) {
    report(elements.find(({node}) => node.tagName === "head")?.node || page, /page title|document title|<title>/i,
      "Missing page title", "People switching browser tabs need to identify this page.",
      "Add a short, unique title inside the head.", "<title>Gallery | Photo journal</title>");
  }
  for (const {node, label} of elements) {
    if (hidden.has(node) || node.namespaceURI !== "http://www.w3.org/1999/xhtml") continue;
    const tag = node.tagName;
    const type = value(node, "type").toLowerCase();
    const role = value(node, "role").toLowerCase();
    if (tag === "img" && !has(node, "alt") && !["presentation","none"].includes(role) &&
        !value(node,"aria-label") && !(has(node,"aria-labelledby") && named(node))) {
      report(node, /\balt\b|alternative text|image description/i, "Image missing alt text",
        "A screen reader may announce the file name without explaining the image.",
        'Describe the image in context. Use alt="" only if the image is decorative.',
        '<img src="lake.jpg" alt="A sailboat on the lake">');
    }
    const button = tag === "button" || role === "button";
    const link = (tag === "a" && has(node, "href")) || role === "link";
    if ((button || link) && !named(node) && !content.has(node) && tag !== "input") {
      report(node, button ? /button.*(empty|name|text|label|aria|content)|(empty|unnamed|unlabel|accessible name|missing text).*button/i
        : /(link|anchor).*(empty|name|text|label|aria|content)|(empty|unnamed|unlabel|accessible name|missing text).*(link|anchor)/i,
        (button ? "Button" : "Link") + " has no accessible name",
        "A screen reader cannot tell the user what this control does.",
        "Use descriptive visible text. For an icon-only control, provide an accessible name.",
        button ? '<button type="button">Open gallery</button>' : '<a href="/gallery">View gallery</a>', "high");
    }
    if (["input","select","textarea"].includes(tag) && !named(node) &&
        !externalLabels.has(attr(node,"id")) && !(label && content.has(label) &&
          (!has(label,"for") || attr(label,"for") === attr(node,"id")))) {
      if (tag === "input" && (["hidden","submit","reset"].includes(type) ||
          (type === "button" && value(node,"value")) || (type === "image" && value(node,"alt")))) continue;
      report(node, /label|form control|input name/i, "Form control needs a label",
        "Without a label, people may not know what information to enter. Placeholder text disappears as they type.",
        "Connect a visible label to a unique control id, or wrap the control in its label.",
        '<label for="email">Email</label>\n<input id="email" type="email">', "high");
    }
    if (tag === "iframe" && !named(node)) {
      report(node, /iframe|frame title/i, "Frame has no accessible name",
        "Users navigating by frame need to know what the embedded content contains.",
        "Add a descriptive title to the iframe.", '<iframe title="Campus map" src="/map"></iframe>');
    }
    if (/^h[1-6]$/.test(tag) && !content.has(node) && !named(node)) {
      report(node, /heading/i, "Empty heading", "Empty headings make heading navigation confusing.",
        "Give this section a descriptive heading or remove the empty element.", "<h2>Recent photos</h2>");
    }
  }
  return findings;
}

export function includeAccessibility(code, analysis) {
  const checks = checkHtml(code);
  if (!checks.length) return analysis;
  const others = analysis.issues.filter(issue => !checks.some(check =>
    check.key.test(issue.title) && (check.line === issue.line ||
      (!issue.line && issue.snippet?.includes(check.snippet)))));
  const rank = { critical: 0, high: 1, medium: 2, low: 3 };
  const issues = [...checks.map(({key, ...issue}) => issue), ...others]
    .sort((a,b) => rank[a.severity] - rank[b.severity] || a.line - b.line).slice(0, 30);
  const count = checks.length;
  return {
    ...analysis, issues,
    summary: "HTML checks found " + count + " accessibility " + (count === 1 ? "issue" : "issues") +
      (others.length ? " and the review flagged " + others.length + " other potential issues" : "") +
      "." + (checks.length + others.length > 30 ? " Showing the 30 highest-priority findings." : ""),
    recommendations: ["Verify keyboard navigation, contrast and screen reader output in the rendered page.",
      ...analysis.recommendations].slice(0,10),
  };
}
