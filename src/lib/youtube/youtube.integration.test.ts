// YouTube Shorts automation on a real Postgres (migrations applied), with rendering and YouTube stubbed:
//   TEST_DATABASE_URL=postgresql://postgres:pg@127.0.0.1:5432/rfc_test npx vitest run src/lib/youtube
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ShortDeps } from "./automation";
import type { VideoMeta } from "./client";
import { shortTitle } from "./shorts-core";

vi.mock("server-only", () => ({}));

const url = process.env.TEST_DATABASE_URL;
const biz = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://www.example.in", coach: "Coach Aman Sharma", address: "Gejha Village, Sector 93, Noida" };
// 08:00 IST on 6 Nov 2026.
const now = new Date("2026-11-06T02:30:00Z");

describe.skipIf(!url)("YouTube Shorts on a real database", () => {
  type Pool = import("pg").Pool;
  let pool: Pool;
  let yt: typeof import("./automation");
  let bank: typeof import("./shorts-bank");
  const uploads: VideoMeta[] = [];
  let fail: string | null = null;
  let privacy = "public";
  let revoked = false;
  const deps: ShortDeps = {
    render: async (s) => Buffer.from(`mp4:${s.id}`),
    upload: async (_t, _v, meta) => {
      uploads.push(meta);
      return fail ? { ok: false, error: fail, quota: /quota/.test(fail) } : { ok: true, id: `vid${uploads.length}`, privacy, url: `https://youtube.com/shorts/vid${uploads.length}` };
    },
    access: async () => (revoked ? { ok: false, error: "Token has been expired or revoked.", revoked: true } : { ok: true, token: "access-1" }),
  };

  beforeAll(async () => {
    process.env.POSTGRES_URL = url;
    pool = (await import("@/health/db")).pool;
    yt = await import("./automation");
    bank = await import("./shorts-bank");
  });
  afterAll(async () => {
    await pool.query("truncate public.social_posts, public.integration_tokens");
  });
  beforeEach(async () => {
    await pool.query("truncate public.social_posts, public.integration_tokens");
    process.env.YOUTUBE_CLIENT_ID = "cid";
    process.env.YOUTUBE_CLIENT_SECRET = "secret";
    delete process.env.YOUTUBE_SHORTS;
    delete process.env.YOUTUBE_PRIVACY;
    delete process.env.YOUTUBE_CONSERVATIVE_RETRY;
    uploads.length = 0;
    fail = null;
    privacy = "public";
    revoked = false;
  });
  const connect = () => pool.query(`insert into public.integration_tokens (name, value) values ('youtube:refresh', 'refresh-1')`);
  const rows = async () => (await pool.query(`select channel, post_date::text as date, theme, status, external_id, permalink, error from public.social_posts order by channel, post_date`)).rows;

  it("does nothing until the channel is connected, or when switched off", async () => {
    expect(await yt.runShort(1, now, biz, deps)).toBe("not-connected");
    await connect();
    process.env.YOUTUBE_SHORTS = "off";
    expect(await yt.runShort(1, now, biz, deps)).toBe("off");
    delete process.env.YOUTUBE_CLIENT_ID;
    delete process.env.YOUTUBE_SHORTS;
    expect(await yt.runShort(1, now, biz, deps)).toBe("off");
    expect(uploads).toHaveLength(0);
    expect(await rows()).toEqual([]);
  });

  it("three slots upload three different scripts in bank order, each once, with title, description and tags", async () => {
    await connect();
    for (const s of [1, 2, 3] as const) expect(await yt.runShort(s, now, biz, deps)).toMatch(/^published https:\/\/youtube.com\/shorts\/vid/);
    expect(uploads.map((u) => u.title)).toEqual(bank.SHORTS.slice(0, 3).map(shortTitle));
    expect(uploads.every((u) => u.privacy === "public" && u.tags.length > 3 && u.description.includes("+91 88518 30081"))).toBe(true);
    const r = await rows();
    expect(r.map((x) => [x.channel, x.date, x.theme, x.status])).toEqual([
      ["youtube-1", "2026-11-06", bank.SHORTS[0].id, "published"],
      ["youtube-2", "2026-11-06", bank.SHORTS[1].id, "published"],
      ["youtube-3", "2026-11-06", bank.SHORTS[2].id, "published"],
    ]);
    // The late retry run finds every slot done and uploads nothing.
    for (const s of [1, 2, 3] as const) expect(await yt.runShort(s, now, biz, deps)).toBe("already-posted");
    expect(uploads).toHaveLength(3);
    // The next day carries on with the next scripts.
    await yt.runShort(1, new Date("2026-11-07T02:30:00Z"), biz, deps);
    expect(uploads.at(-1)!.title).toBe(shortTitle(bank.SHORTS[3]));
    expect((await yt.youtubeStatus()).left).toBe(bank.SHORTS.length - 4);
  });

  it("a failed upload is recorded and retried later with the same script, never skipping it", async () => {
    await connect();
    fail = "quotaExceeded: The request cannot be completed because you have exceeded your quota.";
    expect(await yt.runShort(1, now, biz, deps)).toMatch(/^failed: quotaExceeded/);
    expect((await rows())[0]).toMatchObject({ status: "failed", theme: bank.SHORTS[0].id, error: expect.stringContaining("quotaExceeded") });
    fail = null;
    expect(await yt.runShort(1, now, biz, deps)).toMatch(/^published/);
    expect(await rows()).toEqual([expect.objectContaining({ channel: "youtube-1", status: "published", theme: bank.SHORTS[0].id, error: null, external_id: "vid2" })]);
  });

  it("flags a Short YouTube kept private (API project not audited yet)", async () => {
    await connect();
    privacy = "private";
    expect(await yt.runShort(2, now, biz, deps)).toMatch(/YouTube kept it private/);
    expect((await rows())[0]).toMatchObject({ status: "published", error: "uploaded as private" });
  });

  it("an expired sign-in fails with a plain fix and uploads nothing", async () => {
    await connect();
    revoked = true;
    expect(await yt.runShort(1, now, biz, deps)).toMatch(/connect the channel again/);
    expect(uploads).toHaveLength(0);
    expect((await rows())[0]).toMatchObject({ status: "failed" });
  });

  it("stops when every script has been used", async () => {
    await connect();
    const values = bank.SHORTS.map((s, i) => `('youtube-${(i % 3) + 1}', date '2026-01-01' + ${Math.floor(i / 3)}, '${s.id}', 'published')`).join(",");
    await pool.query(`insert into public.social_posts (channel, post_date, theme, status) values ${values}`);
    expect(await yt.runShort(1, now, biz, deps)).toBe("bank-empty");
    expect((await yt.youtubeStatus()).left).toBe(0);
  });

  describe("GitHub runner", () => {
    it("claims the next script, hands over a token and records the upload", async () => {
      await connect();
      const job = await yt.claimRunnerShort(1, now, biz, deps);
      if (typeof job === "string") throw new Error(job);
      expect(job).toMatchObject({ slot: 1, shortId: bank.SHORTS[0].id, index: 0, token: "access-1" });
      expect(job.meta.privacy).toBe("public");
      expect((await rows())[0]).toMatchObject({ channel: "youtube-1", status: "pending", theme: bank.SHORTS[0].id });
      expect(await yt.recordRunnerShort(job.id, { ok: true, id: "vidR", privacy: "public", url: "https://youtube.com/shorts/vidR" })).toBe(true);
      expect((await rows())[0]).toMatchObject({ status: "published", permalink: "https://youtube.com/shorts/vidR" });
      // A published slot is not claimed again, and a closed row can't be overwritten.
      expect(await yt.claimRunnerShort(1, now, biz, deps)).toBe("already-posted");
      expect(await yt.recordRunnerShort(job.id, { ok: false, error: "late", quota: false })).toBe(false);
      expect((await rows())[0]).toMatchObject({ status: "published" });
    });

    it("a failed runner upload frees the slot for the retry with the next script", async () => {
      await connect();
      const first = await yt.claimRunnerShort(2, now, biz, deps);
      if (typeof first === "string") throw new Error(first);
      expect(await yt.recordRunnerShort(first.id, { ok: false, error: "Render/upload: boom", quota: false })).toBe(true);
      expect((await rows())[0]).toMatchObject({ status: "failed", error: "Render/upload: boom" });
      const retry = await yt.claimRunnerShort(2, now, biz, deps);
      expect(typeof retry === "string" ? retry : retry.slot).toBe(2);
    });

    it("does not reclaim an interrupted pending slot even after its old lease would expire", async () => {
      await connect();
      const first = await yt.claimRunnerShort(1, now, biz, deps);
      if (typeof first === "string") throw new Error(first);
      await pool.query("update public.social_posts set created_at=now()-interval '2 hours' where id=$1",[first.id]);
      expect(await yt.claimRunnerShort(1, now, biz, deps)).toBe("already-posted");
      expect(await yt.recordRunnerShort(first.id,{ok:true,id:"late-video",privacy:"public",url:"https://youtube.com/shorts/late-video"})).toBe(true);
    });

    it("holds an uncertain script across days in conservative mode", async () => {
      await connect();
      process.env.YOUTUBE_CONSERVATIVE_RETRY="true";
      try {
        const first=await yt.claimRunnerShort(1,now,biz,deps);
        if(typeof first==="string") throw new Error(first);
        await yt.recordRunnerShort(first.id,{ok:false,error:"Upload response lost",quota:false});
        expect(await yt.claimRunnerShort(1,now,biz,deps)).toBe("already-posted");
        const next=await yt.claimRunnerShort(1,new Date("2026-11-07T02:30:00Z"),biz,deps);
        if(typeof next==="string") throw new Error(next);
        expect(next.shortId).not.toBe(first.shortId);
      } finally { delete process.env.YOUTUBE_CONSERVATIVE_RETRY; }
    });

    it("an expired sign-in fails the claim and gives the runner nothing", async () => {
      await connect();
      revoked = true;
      expect(await yt.claimRunnerShort(3, now, biz, deps)).toMatch(/connect the channel again/);
      expect((await rows())[0]).toMatchObject({ status: "failed" });
    });

    it("renders on the app server only when YOUTUBE_RENDERER=server", () => {
      expect(yt.shortsRenderedOnServer({})).toBe(false);
      expect(yt.shortsRenderedOnServer({ YOUTUBE_RENDERER: "server" })).toBe(true);
    });
  });

  describe("long videos", () => {
    const longUploads: VideoMeta[] = [];
    const downloads: string[] = [];
    let thumbFails = false;
    const longDeps: import("./automation").LongDeps = {
      download: async (u) => {
        downloads.push(u);
        return Buffer.from(u);
      },
      upload: async (_t, _v, meta) => {
        longUploads.push(meta);
        return fail ? { ok: false, error: fail, quota: false } : { ok: true, id: `long${longUploads.length}`, privacy: "public", url: `https://youtube.com/shorts/long${longUploads.length}` };
      },
      thumbnail: async () => (thumbFails ? { ok: false, error: "forbidden: channel not verified" } : { ok: true }),
      access: deps.access,
    };
    beforeEach(() => {
      longUploads.length = 0;
      downloads.length = 0;
      thumbFails = false;
    });
    // 13:00 IST on 9 Nov 2026: only the first video is due. On 10 Nov two more are (same date).
    const nov9 = new Date("2026-11-09T07:30:00Z");
    const nov10 = new Date("2026-11-10T07:30:00Z");

    it("uploads each due video once, oldest first, one a day unless two share a date, with a watch link and the thumbnail", async () => {
      await connect();
      expect(await yt.runLongVideo(nov9, longDeps)).toBe("published https://www.youtube.com/watch?v=long1");
      expect(longUploads[0].title).toMatch(/^10 Fitness Myths/);
      expect(longUploads[0].description).toContain("Chapters\n0:00 Intro");
      expect(downloads).toEqual([expect.stringMatching(/\/youtube\/long\/long-fitness-myths-10\.mp4$/), expect.stringMatching(/\/youtube\/long\/long-fitness-myths-10\.jpg$/)]);
      expect(await yt.runLongVideo(nov9, longDeps)).toBe("none-due");
      // 10 Nov: the two videos dated that day both go up in one run, on the day's extra channel too.
      expect(await yt.runLongVideo(nov10, longDeps)).toBe("published https://www.youtube.com/watch?v=long2; published https://www.youtube.com/watch?v=long3");
      expect(longUploads.slice(1).map((u) => u.title.slice(0, 15))).toEqual(["8 Desi Diet Myt", "8 Exercise Myth"]);
      expect(await yt.runLongVideo(nov10, longDeps)).toBe("none-due");
      // The next one isn't due until 12 Nov.
      expect(await yt.runLongVideo(new Date("2026-11-11T07:30:00Z"), longDeps)).toBe("none-due");
      expect((await rows()).map((r) => [r.channel, r.theme, r.status, r.permalink])).toEqual([
        ["youtube-long", "long-fitness-myths-10", "published", "https://www.youtube.com/watch?v=long1"],
        ["youtube-long", "long-desi-diet-myths-8", "published", "https://www.youtube.com/watch?v=long2"],
        ["youtube-long-2", "long-exercise-myths-8", "published", "https://www.youtube.com/watch?v=long3"],
      ]);
      // Long videos never count against the Shorts bank.
      expect((await yt.youtubeStatus()).left).toBe(bank.SHORTS.length);
    });

    it("never puts up more than three long videos on one day", async () => {
      await connect();
      for (const ch of ["youtube-long", "youtube-long-2", "youtube-long-3"]) {
        await pool.query(`insert into public.social_posts (channel, post_date, theme, status) values ($1, '2026-11-10', $2, 'published')`, [ch, `other-${ch}`]);
      }
      expect(await yt.runLongVideo(nov10, longDeps)).toBe("already-posted");
      expect(longUploads).toHaveLength(0);
    });

    it("waits for its date, retries a failed upload, and reports a thumbnail it couldn't set", async () => {
      await connect();
      expect(await yt.runLongVideo(new Date("2026-11-08T07:30:00Z"), longDeps)).toBe("none-due");
      fail = "uploadLimitExceeded: too many";
      expect(await yt.runLongVideo(nov9, longDeps)).toMatch(/^failed: uploadLimitExceeded/);
      fail = null;
      thumbFails = true;
      expect(await yt.runLongVideo(nov9, longDeps)).toMatch(/^published .*thumbnail not set: forbidden/);
      expect(longUploads.map((u) => u.title.slice(0, 15))).toEqual(["10 Fitness Myth", "10 Fitness Myth"]);
      expect(await rows()).toEqual([expect.objectContaining({ channel: "youtube-long", status: "published", error: null })]);
    });

    it("GitHub runner: claims the due video with its file paths, records a watch link, and frees a failed one", async () => {
      await connect();
      const job = await yt.claimRunnerLong(nov9, longDeps);
      if (typeof job === "string") throw new Error(job);
      expect(job).toMatchObject({ videoId: "long-fitness-myths-10", file: "/youtube/long/long-fitness-myths-10.mp4", thumb: "/youtube/long/long-fitness-myths-10.jpg", token: "access-1" });
      expect(job.meta.title).toMatch(/^10 Fitness Myths/);
      // A claimed row isn't handed out twice while the runner works on it.
      expect(await yt.claimRunnerLong(nov9, longDeps)).toBe("none-due");
      expect(await yt.recordRunnerLong(job.id, { ok: false, error: "Read/upload: boom", quota: false })).toBe(true);
      const retry = await yt.claimRunnerLong(nov9, longDeps);
      if (typeof retry === "string") throw new Error(retry);
      expect(await yt.recordRunnerLong(retry.id, { ok: true, id: "vidL", privacy: "public", url: "https://youtube.com/shorts/vidL" })).toBe(true);
      expect(await rows()).toEqual([expect.objectContaining({ channel: "youtube-long", status: "published", permalink: "https://www.youtube.com/watch?v=vidL" })]);
      // A late report can't reopen a closed row, and a Shorts row can't be closed as a long video.
      expect(await yt.recordRunnerLong(retry.id, { ok: false, error: "late", quota: false })).toBe(false);
      const short = await yt.claimRunnerShort(1, nov9, biz, deps);
      if (typeof short === "string") throw new Error(short);
      expect(await yt.recordRunnerLong(short.id, { ok: true, id: "x", privacy: "public", url: "https://youtube.com/x" })).toBe(false);
      expect(longUploads).toHaveLength(0);
    });

    it("does nothing when switched off or not connected", async () => {
      expect(await yt.runLongVideo(nov9, longDeps)).toBe("not-connected");
      await connect();
      process.env.YOUTUBE_SHORTS = "off";
      expect(await yt.runLongVideo(nov9, longDeps)).toBe("off");
      expect(longUploads).toHaveLength(0);
    });
  });
});
