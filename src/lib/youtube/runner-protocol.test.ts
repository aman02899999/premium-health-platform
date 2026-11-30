import { describe, expect, it } from "vitest";
import { parseRunnerRequest } from "./runner-protocol";

const SLOTS = [1, 2, 3] as const;
const ID = "0b9f6f0e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";

describe("parseRunnerRequest", () => {
  it("accepts a claim for a known slot only", () => {
    expect(parseRunnerRequest({ action: "claim", slot: 2 }, SLOTS)).toEqual({ ok: true, value: { action: "claim", slot: 2 } });
    expect(parseRunnerRequest({ action: "claim", slot: 4 }, SLOTS).ok).toBe(false);
    expect(parseRunnerRequest({ action: "claim", slot: "1" }, SLOTS).ok).toBe(false);
  });

  it("accepts a published result with a YouTube URL", () => {
    const r = parseRunnerRequest({ action: "result", id: ID, result: { ok: true, id: "abc_DEF-123", privacy: "public", url: "https://youtube.com/shorts/abc_DEF-123" } }, SLOTS);
    expect(r).toEqual({ ok: true, value: { action: "result", id: ID, result: { ok: true, id: "abc_DEF-123", privacy: "public", url: "https://youtube.com/shorts/abc_DEF-123" } } });
  });

  it("rejects a published result pointing anywhere but YouTube", () => {
    expect(parseRunnerRequest({ action: "result", id: ID, result: { ok: true, id: "x", privacy: "public", url: "https://evil.example/x" } }, SLOTS).ok).toBe(false);
    expect(parseRunnerRequest({ action: "result", id: ID, result: { ok: true, id: "<script>", privacy: "public", url: "https://youtube.com/x" } }, SLOTS).ok).toBe(false);
  });

  it("keeps a failure's message short and defaults quota to false", () => {
    const r = parseRunnerRequest({ action: "result", id: ID, result: { ok: false, error: "x".repeat(500) } }, SLOTS);
    expect(r.ok && r.value.action === "result" && !r.value.result.ok && r.value.result.error.length).toBe(300);
    expect(r.ok && r.value.action === "result" && !r.value.result.ok && r.value.result.quota).toBe(false);
  });

  it("accepts the long-video claim and result", () => {
    expect(parseRunnerRequest({ action: "claim-long" }, SLOTS)).toEqual({ ok: true, value: { action: "claim-long" } });
    const r = parseRunnerRequest({ action: "result-long", id: ID, result: { ok: false, error: "boom" } }, SLOTS);
    expect(r).toEqual({ ok: true, value: { action: "result-long", id: ID, result: { ok: false, error: "boom", quota: false } } });
    expect(parseRunnerRequest({ action: "result-long", id: "nope", result: { ok: false } }, SLOTS).ok).toBe(false);
  });

  it("accepts private render claims and strictly validates render results", () => {
    expect(parseRunnerRequest({action:"claim-clip-render"},SLOTS)).toEqual({ok:true,value:{action:"claim-clip-render"}});
    expect(parseRunnerRequest({action:"result-clip-render",id:ID,ok:true},SLOTS)).toEqual({ok:true,value:{action:"result-clip-render",id:ID,ok:true}});
    expect(parseRunnerRequest({action:"result-clip-render",id:ID,ok:false},SLOTS).ok).toBe(true);
    expect(parseRunnerRequest({action:"result-clip-render",id:"invalid",ok:true},SLOTS).ok).toBe(false);
    expect(parseRunnerRequest({action:"result-clip-render",id:ID,ok:"true"},SLOTS).ok).toBe(false);
    expect(parseRunnerRequest({action:"result-clip-render",id:ID,result:{ok:true}},SLOTS).ok).toBe(false);
  });

  it("accepts only exact private YouTube staging results",()=>{
    const result={ok:true,id:"abc_DEF-123",privacy:"private",url:"https://youtube.com/shorts/abc_DEF-123"};
    expect(parseRunnerRequest({action:"claim-approved-clip"},SLOTS).ok).toBe(true);
    expect(parseRunnerRequest({action:"result-approved-clip",id:ID,result},SLOTS).ok).toBe(true);
    for(const patch of [{privacy:"public"},{privacy:"unlisted"},{url:"https://youtube.com/shorts/other"},{id:"short"}]){
      expect(parseRunnerRequest({action:"result-approved-clip",id:ID,result:{...result,...patch}},SLOTS).ok).toBe(false);
    }
    expect(parseRunnerRequest({action:"result-approved-clip",id:ID,result:{ok:false,error:"uncertain"}},SLOTS).ok).toBe(true);
  });

  it("rejects a bad row id, a missing body and unknown actions", () => {
    expect(parseRunnerRequest({ action: "result", id: "1; drop table", result: { ok: false, error: "e" } }, SLOTS).ok).toBe(false);
    expect(parseRunnerRequest(null, SLOTS).ok).toBe(false);
    expect(parseRunnerRequest({ action: "upload" }, SLOTS).ok).toBe(false);
  });
});
