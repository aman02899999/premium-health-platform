import { NextResponse } from "next/server";
import { cronAuthorized } from "@/lib/cron-auth";
import { dueJobs } from "@/lib/cron-schedule";
import { claimPublishingDispatch, guardedPublishingJob } from "@/lib/automation/dispatch-guard";
import { localGet } from "@/lib/local-get";
import { paymentSafetyNet } from "@/lib/payments/safety-net";
import { recordStatus } from "@/lib/growth/system-status";
import { evergreenQueueEnabled, evergreenWindow, runQueuedPosters } from "@/lib/social/evergreen-queue";

export const dynamic = "force-dynamic";
// The slowest job (a Reel render) takes a few minutes; Cloud Run's request timeout is set to 15 min.
export const maxDuration = 900;

// Google Cloud Scheduler calls this every 5 minutes with the same "Bearer CRON_SECRET" that Vercel
// Cron used. It runs the vercel.json jobs due in this window, one after another, on this same server.
// On Vercel (where Vercel Cron calls the jobs directly) nothing schedules it, so it never runs there.
export async function GET(req: Request) {
  if (!cronAuthorized(req, process.env, { allowUnsetInDev: false })) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const now = new Date();
  const origin = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const ran: Record<string, number | string> = {};
  const duplicateSlots: string[] = [];
  // Every tick: payments the browser and the webhook both missed, and diet plans that never got
  // built. Read-only towards Razorpay; never throws.
  const payments = await paymentSafetyNet(now);
  for (const job of dueJobs(now)) {
    try {
      // Claim only publishing dispatches. Other jobs, including payments, stay independent.
      // Opt-in until the rollout is verified against the existing server-only ledger.
      if (process.env.DURABLE_PUBLISH_DISPATCH === "true" && guardedPublishingJob(job)) {
        if (await claimPublishingDispatch(job, now) === "duplicate") {
          duplicateSlots.push(job.path);
          continue;
        }
      }
      // Not fetch(): it gives up after 5 minutes, which froze long Reel jobs half way (see local-get.ts).
      const status = await localGet(`${origin}${job.path}`, { authorization: req.headers.get("authorization") ?? "" });
      ran[job.path] = status;
      if (status < 200 || status >= 300) console.error(`[tick] ${job.path} answered ${status}`);
    } catch (err) {
      ran[job.path] = `error: ${(err as Error).message.slice(0, 120)}`;
      console.error(`[tick] ${job.path} failed:`, (err as Error).message);
    }
  }
  // Reuse the existing Cloud Scheduler; no new recurring cloud service.
  if (evergreenQueueEnabled() && evergreenWindow(now)) {
    try {
      const result = await runQueuedPosters(now);
      await recordStatus("evergreen-run", { ...result, at: now.toISOString() });
      ran["evergreen-posters"] = result.attention ? "needs attention" : 200;
    } catch {
      ran["evergreen-posters"] = "queue check failed";
    }
  }
  const failed = Object.entries(ran).filter(([, status]) => typeof status !== "number" || status < 200 || status >= 300).map(([path]) => path);
  const ok = payments.ok && failed.length === 0;
  const summary = { ok, at: now.toISOString(), payments: { ok: payments.ok, checked: payments.checked, recovered: payments.recovered, plansFinished: payments.plansFinished }, attempted: Object.keys(ran).length, failed, duplicateSlots };
  // Record only job names and counts. Keep HTTP 200 for completed orchestration:
  // blind retries of external side effects are not a safe recovery mechanism.
  await recordStatus("cron-tick", summary);
  return NextResponse.json({ ...summary, ran }, { headers: { "cache-control": "no-store" } });
}
