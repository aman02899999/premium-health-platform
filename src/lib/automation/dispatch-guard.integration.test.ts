import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("durable publishing dispatch", () => {
  let guard: typeof import("./dispatch-guard");
  let pool: import("pg").Pool;
  const now = new Date("2099-01-01T13:20:00Z");
  const job = { path: "/api/cron/reel", schedule: "20 13 * * *" };
  const retry = { path: "/api/cron/reel?retry=1", schedule: "40 15 * * *" };

  beforeAll(async () => {
    process.env.POSTGRES_URL = url;
    pool = (await import("@/health/db")).pool;
    guard = await import("./dispatch-guard");
    await pool.query("delete from public.automation_events where key like 'cron-dispatch:v1:2099-01-01:%'");
  });
  afterAll(async () => {
    await pool.query("delete from public.automation_events where key like 'cron-dispatch:v1:2099-01-01:%'");
    await pool.end();
  });

  it("allows a single concurrent dispatch across workers", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => guard.claimPublishingDispatch(job, now)));
    expect(results.filter(r => r === "claimed")).toHaveLength(1);
    expect(results.filter(r => r === "duplicate")).toHaveLength(4);
    expect(await guard.claimPublishingDispatch(job, now)).toBe("duplicate");
    expect(await guard.claimPublishingDispatch(retry, now)).toBe("claimed");
  });
  it("does not guard payment or daily customer and health work", () => {
    for (const path of ["/api/cron/daily", "/health/api/cron/daily", "/api/status"]) {
      expect(guard.guardedPublishingJob({ path, schedule: job.schedule })).toBe(false);
    }
    expect(guard.guardedPublishingJob(job)).toBe(true);
    expect(guard.dispatchKey(job, now)).not.toBe(guard.dispatchKey(job, new Date("2099-01-02T13:20:00Z")));
  });
});
