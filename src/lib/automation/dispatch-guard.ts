import "server-only";
import { pool } from "@/health/db";
import { dailyMinute, type CronJob } from "@/lib/cron-schedule";

/** Only the social publishing schedules are guarded in this first rollout.
 * Payment recovery, customer reminders and health jobs must not depend on this ledger.
 */
export function guardedPublishingJob(job: CronJob): boolean {
  const path = job.path.split("?")[0];
  return path === "/api/cron/reel" || path === "/api/cron/social" || path === "/api/cron/youtube";
}

/** Distinct scheduled retry slots remain distinct; duplicate ticks share a key.
 * UTC is the scheduler's timezone. Use only the static trusted cron registry.
 */
export function dispatchKey(job: CronJob, now: Date): string {
  const minute = dailyMinute(job.schedule);
  if (minute === null) throw new Error("Unsupported schedule");
  const key = `cron-dispatch:v1:${now.toISOString().slice(0, 10)}:${minute}:${job.path}`;
  if (key.length > 200) throw new Error("Dispatch key too long");
  return key;
}

/** A claim commits before calling the provider. Never delete it on ambiguous failure.
 * This is an at-most-once scheduler dispatch guard, not exactly-once publishing.
 * A crash after claiming may require a staff reconciliation or a later configured retry.
 */
export async function claimPublishingDispatch(job: CronJob, now: Date): Promise<"claimed" | "duplicate"> {
  const result = await pool.query(
    "insert into public.automation_events (key) values ($1) on conflict (key) do nothing",
    [dispatchKey(job, now)],
  );
  return result.rowCount === 1 ? "claimed" : "duplicate";
}
