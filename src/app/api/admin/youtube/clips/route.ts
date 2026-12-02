import { NextResponse } from "next/server";
import { adminIdentity, isAdmin, isManager } from "@/lib/auth";
import { isDbConfigured } from "@/health/db";
import { approveDistribution, cancelDistribution, isClipPlatform, listDistribution } from "@/lib/youtube/clip-distribution";
import { isSameOrigin } from "@/lib/same-origin";
import { cancelClip, clipsConfigured, finishClip, listClips, startClip, clipDraftReview, saveClipDraftReview } from "@/lib/youtube/clips";

// The owner's phone clips in Admin → Social (src/lib/youtube/clips.ts).
// GET                                                        latest clips and where they posted
// POST { action: "start", ext }                              a row and a one-time upload URL (the browser uploads straight to storage)
// POST { action: "finish", id, hook, captions, medical, consent }  ready for private rendering
// POST { action: "cancel" | "retry", id }
// Owners and managers only; uploading and reviewing do not authorize automatic publication.
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isManager())) return NextResponse.json({error:"Owner or manager required"},{status:403});
  if (!isDbConfigured) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  try {
    return NextResponse.json({ clips: await listClips(), configured: clipsConfigured() }, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("[clips] operation failed", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "Couldn't load clips. Is the latest database migration applied?" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isManager())) return NextResponse.json({ error: "Owner or manager required" }, { status: 403 });
  if (!isDbConfigured) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b !== "object" || Array.isArray(b)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  try {
    if (b.action === "start") {
      if (!clipsConfigured()) return NextResponse.json({ error: "Original video uploads are disabled until private storage is ready." }, { status: 409 });
      if (b.consent !== true) return NextResponse.json({error:"Explicit recording consent required before upload."},{status:422});
      const ext = typeof b.ext === "string" ? b.ext.slice(0, 5) : "mp4";
      return NextResponse.json({ ok: true, ...(await startClip(ext, await adminIdentity(), b.consent)) }, { headers: { "cache-control": "private, no-store" } });
    }
    if (typeof b.id !== "string" || !UUID.test(b.id)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
    if (b.action === "distribution-preview") {
      const review=await clipDraftReview(b.id,true);
      if(!review)return NextResponse.json({error:"Private staged video unavailable"},{status:409});
      return NextResponse.json({ok:true,review,distribution:await listDistribution(b.id)},{headers:{"cache-control":"private, no-store"}});
    }
    if (b.action === "distribution-approve" || b.action === "distribution-cancel") {
      if(!isClipPlatform(b.platform))return NextResponse.json({error:"Invalid platform"},{status:400});
      if(b.action==="distribution-approve"&&(b.confirmed!==true||typeof b.version!=="string"||!/^[a-f0-9]{64}$/.test(b.version)))return NextResponse.json({error:"Explicit destination approval required"},{status:422});
      const saved=b.action==="distribution-cancel"?await cancelDistribution(b.id,b.platform):await approveDistribution(b.id,b.platform,String(b.version),await adminIdentity());
      return NextResponse.json(saved?{ok:true}:{error:"Destination state or reviewed content changed"},{status:saved?200:409,headers:{"cache-control":"no-store"}});
    }
    if (b.action === "preview") {
      const review=await clipDraftReview(b.id);
      return NextResponse.json(review?{ok:true,review}:{error:"Draft not ready"},{status:review?200:409,headers:{"cache-control":"private, no-store"}});
    }
    if (b.action === "review") {
      if(typeof b.version!=="string"||! /^[a-f0-9]{64}$/.test(b.version)||typeof b.approved!=="boolean") return NextResponse.json({error:"Invalid review"},{status:400});
      const saved=await saveClipDraftReview(b.id,b.version,await adminIdentity(),b.approved);
      return NextResponse.json(saved?{ok:true}:{error:"Draft changed; preview again"},{status:saved?200:409,headers:{"cache-control":"no-store"}});
    }
    if (b.action === "finish") {
      const r = await finishClip(b.id, b);
      return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, errors: r.errors }, { status: 422 });
    }
    if (b.action === "cancel") {
      if (!(await cancelClip(b.id))) return NextResponse.json({error:"Clip is not cancellable in its current state."},{status:409});
    }
    else if (b.action === "retry") return NextResponse.json({ error: "Verify the previous upload on YouTube before resubmitting a clip." }, { status: 409 });
    else return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[clips] operation failed", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "Couldn't save private clip" }, { status: 500 });
  }
}
