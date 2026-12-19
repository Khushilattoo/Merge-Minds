import { afterEach, it, expect, vi } from "vitest";
import { analyzeCode, splitForReview } from "../services/aiService.js";
import { listRepoFiles, getFileContent, languageForPath } from "../services/githubService.js";
import { validateCodeInput } from "../utils/validate.js";
import Review from "../models/Review.js";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const ok = data => new Response(JSON.stringify(data));
const completion = issues => ok({choices:[{message:{content:JSON.stringify({issues})}}]});

it.each([["index.HTML","html","<img src='x'>"],["style.css","css","a{color:red!important}"],
  ["app.ts","typescript","const a: any = 1"],["App.tsx","typescript","const a: any = 1"]])(
  "supports %s through validation, rules and storage",async(path,language,sample)=>{
    const code = sample.padEnd(100000," ");
    expect(languageForPath(path)).toBe(language);
    expect(validateCodeInput({code,language}).error).toBeUndefined();
    const {analysis} = await analyzeCode({code,language});
    expect(analysis.issues.length).toBeGreaterThan(0);
    const review = new Review({code,language,userId:"123456789012345678901234",score:90,...analysis});
    expect(review.validateSync()).toBeUndefined();
  });

it("lists and retrieves files up to 100 KB",async()=>{
  const tree = [100000,100001].map((size,i)=>({type:"blob",size,path:i+".tsx"}));
  vi.stubGlobal("fetch",vi.fn().mockResolvedValueOnce(ok({default_branch:"main"}))
    .mockResolvedValueOnce(ok({tree})).mockResolvedValueOnce(ok({type:"file",size:100000,
      content:Buffer.from("x".repeat(100000)).toString("base64")})));
  const result=await listRepoFiles("a","b");
  expect(result.files.map(f=>f.path)).toEqual(["0.tsx"]);
  expect((await getFileContent("a","b","0.tsx")).content.length).toBe(100000);
});
it("preserves minified code and Unicode across boundaries",()=>{
  const code="x".repeat(11999)+"🌍"+"a".repeat(30000);
  const parts=splitForReview(code);
  expect(parts.map(p=>p.source).join("")).toBe(code);
  expect(parts[1].source.startsWith("🌍")).toBe(true);
});
it("corrects line numbers after a section break",async()=>{
  vi.stubEnv("AI_API_KEY","mock");
  vi.stubGlobal("fetch",vi.fn().mockResolvedValueOnce(completion([]))
    .mockResolvedValueOnce(completion([{title:"issue",line:1,snippet:"target"}])));
  const result=await analyzeCode({language:"typescript",code:"a\n".repeat(6000)+"target"});
  expect(result.analysis.issues[0].line).toBe(6001);
});
it("recovers from provider JSON rejection with one plain retry",async()=>{
  vi.stubEnv("AI_API_KEY","mock");
  const f=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({error:{code:"json_validate_failed"}}),{status:400}))
    .mockResolvedValueOnce(completion([]));
  vi.stubGlobal("fetch",f);
  const result=await analyzeCode({code:"<main/>",language:"html"});
  expect(result.provider.name).toBe("openai-compatible");
  expect(JSON.parse(f.mock.calls[1][1].body).response_format).toBeUndefined();
});
it("requests a strict review schema for Groq GPT-OSS", async () => {
  vi.stubEnv("AI_API_KEY", "mock");
  vi.stubEnv("AI_BASE_URL", "https://api.groq.com/openai/v1/");
  vi.stubEnv("AI_MODEL", "openai/gpt-oss-20b");
  const request = vi.fn().mockResolvedValue(completion([]));
  vi.stubGlobal("fetch", request);
  const result = await analyzeCode({code:"body { color: navy; }",language:"css"});
  const body = JSON.parse(request.mock.calls[0][1].body);
  expect(body.response_format.type).toBe("json_schema");
  const {strict, schema} = body.response_format.json_schema;
  expect(strict).toBe(true);
  for (const obj of [schema, schema.properties.issues.items, schema.properties.complexity]) {
    expect(obj.additionalProperties).toBe(false);
    expect(obj.required).toEqual(Object.keys(obj.properties));
  }
  expect(result.provider.name).toBe("openai-compatible");
});
it("clearly distinguishes rules after two invalid answers",async()=>{
  vi.stubEnv("AI_API_KEY","mock");
  const f=vi.fn(async()=>ok({choices:[{message:{content:"invalid"}}]}));
  vi.stubGlobal("fetch",f);
  const result=await analyzeCode({code:"<img>",language:"html"});
  expect(result.provider.name).toBe("fallback-rules");
  expect(f).toHaveBeenCalledTimes(2);
});
