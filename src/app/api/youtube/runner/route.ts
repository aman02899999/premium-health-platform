import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { isDbConfigured } from "@/health/db";
import { nurtureBusiness } from "@/lib/growth/daily";
import { runApprovedYoutubeRelease, claimRunnerApprovedClip, claimRunnerClip, claimRunnerLong, claimRunnerShort, recordRunnerClip, recordRunnerLong, recordRunnerShort, YT_SLOTS, type YtSlot } from "@/lib/youtube/automation";
import { claimClipRender, recordClipRender, recordApprovedClip } from "@/lib/youtube/clips";
import { runApprovedMetaRelease } from "@/lib/youtube/meta-distribution";
import { parseRunnerRequest } from "@/lib/youtube/runner-protocol";

export const dynamic = "force-dynamic";

// The GitHub runner (.github/workflows/youtube-shorts.yml) renders the Shorts so the app server doesn't
// spend its CPU on them. It calls this with the same CRON_SECRET as the scheduler:
//   {action:"claim", slot}         -> a job (script, business details, a 1-hour YouTube token) or why not
//   {action:"result", id, result}  -> records the upload on the claimed row
//   {action:"claim-long"} / {action:"result-long", id, result} -> the same for the day's long video,
//   which the runner reads from its own checkout (public/youtube/long/), so the app server never reads the MP4
//   {action:"claim-clip"} / {action:"result-clip", id, result, uploadedFinal} -> the owner's next phone clip
export async function POST(req: Request) {
  if (!cronAuthorized(req, process.env, { allowUnsetInDev: false })) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDbConfigured) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  const parsed = parseRunnerRequest(await req.json().catch(() => null), YT_SLOTS);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    if (parsed.value.action === "claim") {
      const job = await claimRunnerShort(parsed.value.slot as YtSlot, new Date(), await nurtureBusiness());
      return NextResponse.json(typeof job === "string" ? { ok: true, status: job } : { ok: true, job }, { headers: { "cache-control": "no-store" } });
    }
    if (parsed.value.action === "claim-long") {
      const job = await claimRunnerLong(new Date());
      return NextResponse.json(typeof job === "string" ? { ok: true, status: job } : { ok: true, job }, { headers: { "cache-control": "no-store" } });
    }
    if(parsed.value.action==="release-approved-meta"){
      const status=await runApprovedMetaRelease(parsed.value.platform,(await nurtureBusiness()).phone);
      return NextResponse.json({ok:["off","none","published","not claimed"].includes(status),status},{headers:{"cache-control":"no-store"}});
    }
    if(parsed.value.action==="release-approved-youtube"){
      const status=await runApprovedYoutubeRelease();
      return NextResponse.json({ok:status!=="needs reconciliation",status},{headers:{"cache-control":"no-store"}});
    }
    if(parsed.value.action==="claim-approved-clip"){
      const job=await claimRunnerApprovedClip(await nurtureBusiness());
      return NextResponse.json(job?{ok:true,job}:{ok:true,status:"none"},{headers:{"cache-control":"private, no-store"}});
    }
    if(parsed.value.action==="result-approved-clip"){
      const saved=await recordApprovedClip(parsed.value.id,parsed.value.result);
      return NextResponse.json({ok:saved},{status:saved?200:409,headers:{"cache-control":"no-store"}});
    }
    if (parsed.value.action === "claim-clip-render") {
      const job=await claimClipRender();
      return NextResponse.json(job?{ok:true,job}:{ok:true,status:"none"},{headers:{"cache-control":"no-store"}});
    }
    if (parsed.value.action === "result-clip-render") {
      const saved=await recordClipRender(parsed.value.id,parsed.value.ok);
      return NextResponse.json({ok:saved},{status:saved?200:409,headers:{"cache-control":"no-store"}});
    }
    if (parsed.value.action === "claim-clip") {
      const job = await claimRunnerClip(await nurtureBusiness());
      return NextResponse.json(typeof job === "string" ? { ok: true, status: job } : { ok: true, job }, { headers: { "cache-control": "no-store" } });
    }
    if (parsed.value.action === "result-clip") {
      const saved = await recordRunnerClip(parsed.value.id, parsed.value.result, parsed.value.uploadedFinal);
      return NextResponse.json({ ok: saved }, { status: saved ? 200 : 409 });
    }
    const v = parsed.value;
    const saved = v.action === "result-long" ? await recordRunnerLong(v.id, v.result) : await recordRunnerShort(v.id, v.result);
    return NextResponse.json({ ok: saved }, { status: saved ? 200 : 409 });
  } catch (err) {
    console.error("[youtube-runner] failed:", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ ok: false, error: "Run failed" }, { status: 500 });
  }
}
