import { afterEach, expect, it, vi } from "vitest";
import { checkHtml, includeAccessibility } from "../services/htmlAccessibility.js";
import { analyzeCode } from "../services/aiService.js";
import { analyzeWithRules } from "../services/demoEngine.js";
import { calculateScore } from "../services/scoreService.js";
import { samples } from "../data/samples.js";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const snippet = '<main>\n<img\n src="lake.jpg">\n<button></button>\n</main>';
it("reports original lines and examples even if the AI misses both issues", async () => {
  vi.stubEnv("AI_API_KEY","mock");
  vi.stubGlobal("fetch",vi.fn(async()=>Response.json({choices:[{message:{
    content:JSON.stringify({issues:[],summary:"Looks good."})
  }}]})));
  const {analysis} = await analyzeCode({code:snippet,language:"html"});
  expect(analysis.summary).toContain("2 accessibility issues");
  expect(analysis.issues.map(i=>i.line)).toEqual([4,2]);
  expect(analysis.issues.every(i=>i.fixedCode && i.suggestion)).toBe(true);
  expect(calculateScore(analysis.issues).score).toBe(85);
});
it("keeps accessibility checks after a provider failure",async()=>{
  vi.stubEnv("AI_API_KEY","mock");
  vi.stubGlobal("fetch",vi.fn(async()=>new Response("{}",{status:503})));
  const {provider,analysis}=await analyzeCode({code:snippet,language:"html"});
  expect(provider.name).toBe("fallback-rules");
  expect(analysis.issues).toHaveLength(2);
});
it("does not double count equivalent AI issues or drop unrelated ones",()=>{
  const issues = [{title:"Missing alt attribute",line:2},{title:"Empty button",line:4},
    {title:"Button unexpectedly submits form",line:4,severity:"medium"}];
  const result=includeAccessibility(snippet,{issues,recommendations:[]});
  expect(result.issues).toHaveLength(3);
  expect(result.issues).toContain(issues[2]);
});
it("recognizes visible, associated and ARIA names and decorative images",()=>{
  expect(checkHtml(`<html lang="en"><head><title>Test</title></head><body>
    <img alt="" src="decoration.png"><button><img src="x" alt="Open"></button>
    <button aria-label="Add"><span aria-hidden="true">+</span></button>
    <input id="q"><label for="q">Search</label>
    <label>Message <textarea></textarea></label>
    <span id="country" hidden>Country</span><select aria-labelledby="country"></select>
    <a href="/">Home</a><iframe title="Map"></iframe></body></html>`)).toEqual([]);
});
it("checks documents and fragments separately and ignores inert markup",()=>{
  expect(checkHtml('<html><head></head><body></body></html>')).toHaveLength(2);
  expect(checkHtml('<!-- <img> --><script>"<button>"</script><template><img></template><div hidden><button></button></div>')).toEqual([]);
  expect(checkHtml('<h2></h2><iframe></iframe><a href="/"></a><select aria-labelledby="missing"></select>')).toHaveLength(4);
});
it("detects three issues in the public sample and limits repeated issues",()=>{
  const example = samples.find(s=>s.id==="html");
  expect(analyzeWithRules(example.code,"html").issues).toHaveLength(3);
  expect(analyzeWithRules("<img>".repeat(50),"html").issues).toHaveLength(30);
});
