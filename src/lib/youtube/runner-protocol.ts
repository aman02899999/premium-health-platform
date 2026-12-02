import type { UploadResult } from "./client";

export type RunnerRequest =
  | { action: "claim"; slot: number }
  | { action: "result"; id: string; result: UploadResult }
  | { action: "claim-long" }
  | { action: "result-long"; id: string; result: UploadResult }
  | { action: "release-approved-meta"; platform:"instagram"|"facebook" }
  | { action: "release-approved-youtube" }
  | { action: "claim-approved-clip" }
  | { action: "result-approved-clip"; id: string; result: UploadResult }
  | { action: "claim-clip-render" }
  | { action: "result-clip-render"; id: string; ok: boolean }
  | { action: "claim-clip" }
  | { action: "result-clip"; id: string; result: UploadResult; uploadedFinal: boolean };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 && v.length <= max ? v : null);

/** Checks the GitHub runner's request body before anything touches the database. */
export function parseRunnerRequest(body: unknown, slots: readonly number[]): { ok: true; value: RunnerRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "JSON body required" };
  const b = body as Record<string, unknown>;
  if (b.action === "claim") {
    return typeof b.slot === "number" && slots.includes(b.slot) ? { ok: true, value: { action: "claim", slot: b.slot } } : { ok: false, error: "Unknown slot" };
  }
  if (b.action === "claim-long") return { ok: true, value: { action: "claim-long" } };
  if (b.action === "release-approved-meta") {
    if(b.platform!=="instagram"&&b.platform!=="facebook")return {ok:false,error:"Invalid Meta destination"};
    return {ok:true,value:{action:"release-approved-meta",platform:b.platform}};
  }
  if (b.action === "release-approved-youtube") return {ok:true,value:{action:"release-approved-youtube"}};
  if (b.action === "claim-approved-clip") return {ok:true,value:{action:"claim-approved-clip"}};
  if (b.action === "result-approved-clip") {
    const inner=parseRunnerRequest({...b,action:"result"},slots);
    if(!inner.ok||inner.value.action!=="result")return {ok:false,error:"Bad approved clip result"};
    const result=inner.value.result;
    if(result.ok&&(!/^[A-Za-z0-9_-]{11}$/.test(result.id)||result.url!==`https://youtube.com/shorts/${result.id}`||result.privacy!=="private"))return {ok:false,error:"Bad approved clip result"};
    return {ok:true,value:{action:"result-approved-clip",id:inner.value.id,result}};
  }
  if (b.action === "claim-clip-render") return { ok: true, value: { action: "claim-clip-render" } };
  if (b.action === "result-clip-render") {
    if(typeof b.id!=="string"||!UUID.test(b.id)||typeof b.ok!=="boolean") return {ok:false,error:"Bad render result"};
    return {ok:true,value:{action:"result-clip-render",id:b.id,ok:b.ok}};
  }
  if (b.action === "claim-clip") return { ok: true, value: { action: "claim-clip" } };
  if (b.action === "result-clip") {
    const inner = parseRunnerRequest({ ...b, action: "result" }, slots);
    if (!inner.ok || inner.value.action !== "result") return inner.ok ? { ok: false, error: "Bad result" } : inner;
    return { ok: true, value: { action: "result-clip", id: inner.value.id, result: inner.value.result, uploadedFinal: b.uploadedFinal === true } };
  }
  if (b.action === "result" || b.action === "result-long") {
    const action = b.action;
    if (typeof b.id !== "string" || !UUID.test(b.id)) return { ok: false, error: "Bad id" };
    const r = b.result as Record<string, unknown> | null;
    if (!r || typeof r !== "object") return { ok: false, error: "Bad result" };
    if (r.ok === true) {
      const id = str(r.id, 64), privacy = str(r.privacy, 20), url = str(r.url, 200);
      if (!id || !privacy || !url || !/^[\w-]+$/.test(id) || !url.startsWith("https://youtube.com/")) return { ok: false, error: "Bad result" };
      return { ok: true, value: { action, id: b.id, result: { ok: true, id, privacy, url } } };
    }
    if (r.ok === false) {
      const error = typeof r.error === "string" ? r.error.slice(0, 300) : "Runner failed";
      return { ok: true, value: { action, id: b.id, result: { ok: false, error, quota: r.quota === true } } };
    }
    return { ok: false, error: "Bad result" };
  }
  return { ok: false, error: "Unknown action" };
}
