import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { isDbConfigured } from "@/health/db";
import { nurtureBusiness } from "@/lib/growth/daily";
import { recordStatus } from "@/lib/growth/system-status";
import { runLongVideo, runShort, shortsRenderedOnServer, YT_SLOTS, type YtSlot } from "@/lib/youtube/automation";
import { dispatchRunner } from "@/lib/youtube/runner-dispatch";
import { youtubeShortsOn } from "@/lib/youtube/client";

export const dynamic = "force-dynamic";
// Rendering a one-minute Short with its own music takes about 30–60 s; ?slot=all does up to three.
export const maxDuration = 300;

// The scheduler calls slots 1, 2 and 3 during the day and retries failed slots at night.
// Set YOUTUBE_SHORTS=off in the service environment to stop uploads.
export async function GET(req: Request) {
  if (!cronAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDbConfigured) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  const raw = new URL(req.url).searchParams.get("slot");
  const slots: YtSlot[] | null = raw === "all" ? [...YT_SLOTS] : YT_SLOTS.find((s) => String(s) === raw) ? [Number(raw) as YtSlot] : null;
  if (!slots) return NextResponse.json({ error: "Unknown slot" }, { status: 400 });
  if (!youtubeShortsOn()) return NextResponse.json({ ok: true, status: "off" });
  const now = new Date();
  try {
    const biz = await nurtureBusiness();
    const result: Record<string, string> = {};
    // Shorts are rendered by the free GitHub runner unless YOUTUBE_RENDERER=server (see automation.ts).
    // GitHub's own schedule is unreliable, so this (reliable) cron starts the workflow too.
    if (!shortsRenderedOnServer()) {
      const dispatched = await dispatchRunner(raw as string);
      if (dispatched.startsWith("dispatch-failed")) console.error("[cron] youtube runner dispatch:", dispatched);
      for (const s of slots) result[`slot${s}`] = dispatched;
    }
    // One after another: never two renders at once on one function.
    for (const s of shortsRenderedOnServer() ? slots : []) {
      // Leave room inside the 300 s limit: a slot that doesn't fit now is picked up by the next run.
      if (Date.now() - now.getTime() > 170_000) {
        result[`slot${s}`] = "deferred";
        continue;
      }
      result[`slot${s}`] = await runShort(s, now, biz);
    }
    // The day's long video (if one is due) rides on the midday and late-night runs. The GitHub runner
    // uploads it from its own checkout (started above); only YOUTUBE_RENDERER=server uploads it from here.
    if (shortsRenderedOnServer() && (raw === "2" || raw === "all")) result.long = Date.now() - now.getTime() > 200_000 ? "deferred" : await runLongVideo(now);
    await recordStatus("youtube-run", { at: now.toISOString(), slot: raw, ok: true, result });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[cron] youtube failed:", (err as Error).message);
    await recordStatus("youtube-run", { at: now.toISOString(), slot: raw, ok: false, error: (err as Error).message.slice(0, 300) });
    return NextResponse.json({ ok: false, error: "Run failed" }, { status: 500 });
  }
}
