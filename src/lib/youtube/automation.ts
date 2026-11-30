import { socialPublishingPaused } from "@/lib/social/publishing-policy";
import "server-only";
import { pool } from "@/health/db";
import type { PostBiz } from "@/lib/growth/daily-posts";
import { todayIST } from "@/lib/growth/dates";
import { accessToken, channelTitle, setThumbnail, uploadVideo, youtubeConfigured, youtubePrivacy, youtubeShortsOn, type Fetch, type UploadResult, type VideoMeta } from "./client";
import { SHORTS, type Short } from "./shorts-bank";
import { nextShort, shortDescription, shortTags, shortTitle } from "./shorts-core";
import { renderShort } from "./shorts";
import { SITE_URL, instagramHref } from "@/lib/site";
import { getContent } from "@/lib/content/store";
import { growChannel, type GrowReport, type Links, type Store } from "./engagement";
import { backfillTags, listChannelVideos, type TagsReport } from "./tags-backfill";
import { nextApproved, queuedShort, runAnswerJob, runTrendJob, type AnswerReport, type TrendReport } from "./queue";
import { QUEUE_SLOT } from "./queue-core";
import { LONG_HINDI, longTitleHindiFirst } from "./hindi";
import { hindiThumbnail } from "./hindi-thumb";
import { reserveDistribution, settleDistribution } from "./clip-distribution";
import { releaseExistingVideo } from "./public-release";
import { clipDraftReview } from "./clips";
import { claimApprovedClip, claimClip, recordClip, type RunnerClipJob } from "./clips";
import { clipTitle, clipDescription, CLIP_TAGS } from "./clips-core";
import { LONG_VIDEOS, SERIES_SHORT_SLOT, dueLongVideo, seriesDay, longVideoDescription, longVideoFile, longVideoTags, longVideoThumb, type LongVideo } from "./long-videos";

// Three Shorts a day (vercel.json: /api/cron/youtube?slot=1, 2, 3, and slot=all late at night to
// retry). Each slot is its own social_posts row (channel youtube-1/2/3, one per day), so a slot
// never uploads twice however often the cron runs. Each upload takes the next script nobody has
// used yet, so a failed day never skips a script and none is ever posted twice.

export const YT_SLOTS = [1, 2, 3] as const;
export type YtSlot = (typeof YT_SLOTS)[number];
const REFRESH_KEY = "youtube:refresh";
const CHANNEL_KEY = "youtube:channel";

export type ShortResult = "off" | "not-connected" | "already-posted" | "bank-empty" | "series-day" | `published${string}` | `failed: ${string}`;

async function token(name: string): Promise<string | null> {
  const { rows } = await pool.query<{ value: string }>(`select value from public.integration_tokens where name = $1`, [name]);
  return rows[0]?.value ?? null;
}

async function saveToken(name: string, value: string) {
  await pool.query(
    `insert into public.integration_tokens (name, value, updated_at) values ($1, $2, now())
     on conflict (name) do update set value = excluded.value, updated_at = now()`,
    [name, value.slice(0, 1000)],
  );
}

/** Called by the sign-in callback: keeps the refresh token and the channel's name. */
export async function saveYoutubeConnection(refresh: string, access: string, f: Fetch = fetch): Promise<string | null> {
  await saveToken(REFRESH_KEY, refresh);
  const title = await channelTitle(access, f).catch(() => null);
  if (title) await saveToken(CHANNEL_KEY, title);
  return title;
}

export type YoutubeStatus = { configured: boolean; on: boolean; connected: boolean; channel: string | null; left: number };

/** What Admin shows: set up, switched on, which channel, how many scripts are left. */
export async function youtubeStatus(): Promise<YoutubeStatus> {
  const [refresh, channel, used] = await Promise.all([token(REFRESH_KEY).catch(() => null), token(CHANNEL_KEY).catch(() => null), usedScripts().catch(() => [] as string[])]);
  return { configured: youtubeConfigured(), on: youtubeShortsOn(), connected: !!refresh, channel, left: SHORTS.length - new Set(used).size };
}

/** Scripts already on YouTube or being uploaded right now. */
async function usedScripts(): Promise<string[]> {
  const { rows } = await pool.query<{ theme: string }>(`select theme from public.social_posts where channel like 'youtube-%' and channel not like 'youtube-long%' and (status in ('published', 'pending') or ($1::boolean and status = 'failed' and coalesce(error,'') not like 'YouTube sign-in:%' and coalesce(error,'') not like 'YouTube sign-in expired%'))`, [process.env.YOUTUBE_CONSERVATIVE_RETRY === "true"]);
  return rows.map((r) => r.theme);
}

type Picked = { short: Short; index: number; theme: string };

/**
 * The script for a slot. The midday slot first takes an Admin-approved queue item (a viewer's
 * question answered, a trend fact-check), at most one a day; everything else comes from the bank.
 */
async function pickScript(slot: YtSlot): Promise<Picked | null> {
  if (slot === QUEUE_SLOT) {
    const q = await nextApproved().catch((err) => {
      console.error("[youtube] queue unavailable:", (err as Error).message);
      return null;
    });
    if (q) return q;
  }
  const short = nextShort(await usedScripts());
  return short ? { short, index: SHORTS.findIndex((s) => s.id === short.id), theme: short.id } : null;
}

/** Claims today's slot (or a failed one to retry) for this script; null when the slot is already done. */
async function claim(slot: YtSlot, date: string, theme: string): Promise<string | null> {
  const { rows } = await pool.query<{ id: string }>(
    `insert into public.social_posts (channel, post_date, theme) values ($1, $2, $3)
     on conflict (channel, post_date) do update set status = 'pending', error = null, theme = excluded.theme, created_at = now()
       where public.social_posts.status = 'failed'
          and ($4::boolean = false or public.social_posts.error like 'YouTube sign-in:%' or public.social_posts.error like 'YouTube sign-in expired%')
     returning id`,
    [`youtube-${slot}`, date, theme, process.env.YOUTUBE_CONSERVATIVE_RETRY === "true"],
  );
  return rows[0]?.id ?? null;
}

async function record(id: string, r: UploadResult) {
  await pool.query(`update public.social_posts set status = $2, external_id = $3, permalink = $4, error = $5 where id = $1`, [
    id,
    r.ok ? "published" : "failed",
    r.ok ? r.id : null,
    r.ok ? r.url : null,
    // A video YouTube kept private (API project not audited yet) is published but flagged.
    r.ok ? (r.privacy !== youtubePrivacy() ? `uploaded as ${r.privacy}`.slice(0, 300) : null) : r.error.slice(0, 300),
  ]);
}

export type ShortDeps = {
  render: (short: Short, index: number, biz: PostBiz) => Promise<Buffer>;
  upload: (token: string, video: Buffer, meta: VideoMeta) => Promise<UploadResult>;
  access: (refresh: string) => ReturnType<typeof accessToken>;
};
const DEPS: ShortDeps = { render: renderShort, upload: (t, v, m) => uploadVideo(t, v, m), access: (r) => accessToken(r) };

/** One slot's Short: pick the next script, render it, upload it. Safe to run again. */
export async function runShort(slot: YtSlot, now: Date, biz: PostBiz, deps: ShortDeps = DEPS): Promise<ShortResult> {
  if (!youtubeShortsOn()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const today = todayIST(now);
  if (slot === SERIES_SHORT_SLOT && seriesDay(today)) return "series-day";
  // A failed row of this slot is retried with whatever script is next (its old one is free again).
  const { rows: mine } = await pool.query<{ status: string }>(`select status from public.social_posts where channel = $1 and post_date = $2`, [`youtube-${slot}`, today]);
  if (mine[0]?.status === "published") return "already-posted";
  const pick = await pickScript(slot);
  if (!pick) return "bank-empty";
  const { short, index } = pick;
  const id = await claim(slot, today, pick.theme);
  if (!id) return "already-posted";

  const at = await deps.access(refresh);
  if (!at.ok) {
    const error = at.revoked ? "YouTube sign-in expired or was removed: connect the channel again in Admin → Growth → Social" : `YouTube sign-in: ${at.error}`;
    await record(id, { ok: false, error, quota: false });
    return `failed: ${error}`;
  }
  let result: UploadResult;
  try {
    const video = await deps.render(short, index, biz);
    result = await deps.upload(at.token, video, { title: shortTitle(short), description: shortDescription(short, biz), tags: shortTags(short), privacy: youtubePrivacy() });
  } catch (err) {
    result = { ok: false, error: `Render/upload: ${(err as Error).message}`, quota: false };
  }
  await record(id, result);
  if (!result.ok) {
    console.error(`[youtube] slot ${slot} failed:`, result.error);
    return `failed: ${result.error.slice(0, 160)}`;
  }
  return `published ${result.url}${result.privacy !== youtubePrivacy() ? ` (YouTube kept it ${result.privacy})` : ""}`;
}

// Rendering a Short takes 30–60 s of full CPU, which used most of Vercel Hobby's 4 h a month of
// Active CPU (Nov 2026). So by default the free GitHub runner (.github/workflows/youtube-shorts.yml)
// renders and uploads the Shorts: it asks the site for a job (claimRunnerShort), renders on its own
// machine, uploads straight to YouTube and reports back (recordRunnerShort). The site keeps the
// bookkeeping (which script, which slot, published or failed). YOUTUBE_RENDERER=vercel in Vercel
// brings back rendering inside the cron without a code change.
export const shortsRenderedOnVercel = (env: Record<string, string | undefined> = process.env) => env.YOUTUBE_RENDERER === "vercel";

/** `script` is sent for queue items, which the runner's checkout doesn't have in its bank. */
export type RunnerJob = { id: string; slot: YtSlot; shortId: string; index: number; biz: PostBiz; token: string; meta: VideoMeta; script?: Short };

/** Picks and claims the next Short for a slot and hands the runner what it needs to render and upload it. */
export async function claimRunnerShort(slot: YtSlot, now: Date, biz: PostBiz, deps: Pick<ShortDeps, "access"> = DEPS): Promise<RunnerJob | Exclude<ShortResult, `published${string}`>> {
  if (!youtubeShortsOn()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const today = todayIST(now);
  if (slot === SERIES_SHORT_SLOT && seriesDay(today)) return "series-day";
  const { rows: mine } = await pool.query<{ status: string }>(`select status from public.social_posts where channel = $1 and post_date = $2`, [`youtube-${slot}`, today]);
  if (mine[0]?.status === "published") return "already-posted";
  const pick = await pickScript(slot);
  if (!pick) return "bank-empty";
  const { short, index } = pick;
  const id = await claim(slot, today, pick.theme);
  if (!id) return "already-posted";
  const at = await deps.access(refresh);
  if (!at.ok) {
    const error = at.revoked ? "YouTube sign-in expired or was removed: connect the channel again in Admin → Growth → Social" : `YouTube sign-in: ${at.error}`;
    await record(id, { ok: false, error, quota: false });
    return `failed: ${error}`;
  }
  const meta: VideoMeta = { title: shortTitle(short), description: shortDescription(short, biz), tags: shortTags(short), privacy: youtubePrivacy() };
  const queued = pick.theme.startsWith("q:");
  return { id, slot, shortId: short.id, index, biz, token: at.token, meta, ...(queued ? { script: short } : {}) };
}

/** The runner's report for a claimed slot. Only a row that is still pending can be closed this way. */
export async function recordRunnerShort(id: string, result: UploadResult): Promise<boolean> {
  const { rows } = await pool.query<{ id: string }>(`select id from public.social_posts where id = $1 and channel like 'youtube-%' and channel not like 'youtube-long%' and status = 'pending'`, [id]);
  if (!rows[0]) return false;
  await record(id, result);
  if (!result.ok) console.error(`[youtube] runner upload failed:`, result.error);
  return true;
}

// Long videos (16:9, 4–5 minutes) are ready-made MP4s in public/youtube/long/, listed in
// long-videos.ts. Each goes up once, on or after its date, in its own row, so a failed upload is
// retried by the next cron run and none goes up twice. The day's first long video uses channel
// youtube-long; when more than one is due on a day (two videos given the same date), the extras
// use youtube-long-2 and youtube-long-3. That caps it at three a day, inside YouTube's upload quota.

const LONG = "youtube-long";
const LONG_CHANNELS = [LONG, `${LONG}-2`, `${LONG}-3`];
/** Uploads per cron run: a 12 MB video takes well under a minute, so two fit in the 300 s limit. */
const LONG_PER_RUN = 2;

export type LongDeps = {
  download: (url: string) => Promise<Buffer>;
  upload: (token: string, video: Buffer, meta: VideoMeta) => Promise<UploadResult>;
  thumbnail: (token: string, videoId: string, jpeg: Buffer) => Promise<{ ok: true } | { ok: false; error: string }>;
  access: (refresh: string) => ReturnType<typeof accessToken>;
};

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${url}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
const LONG_DEPS: LongDeps = { download, upload: (t, v, m) => uploadVideo(t, v, m), thumbnail: (t, id, j) => setThumbnail(t, id, j), access: (r) => accessToken(r) };

type OneLong = "off" | "not-connected" | "already-posted" | "none-due" | `published${string}` | `failed: ${string}`;
export type LongResult = OneLong | `${OneLong}; ${string}`;

/** Uploads the long videos that are due today (at most two a run, three a day). Safe to run again. */
export async function runLongVideo(now: Date, deps: LongDeps = LONG_DEPS): Promise<LongResult> {
  if (!youtubeShortsOn()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const out: OneLong[] = [];
  for (let n = 0; n < LONG_PER_RUN; n++) {
    const r = await uploadOneLong(now, refresh, deps);
    // "none-due" / "already-posted" after an upload in this run just means there is nothing more.
    if (n > 0 && (r === "none-due" || r === "already-posted")) break;
    out.push(r);
    if (!r.startsWith("published")) break;
  }
  return out.join("; ") as LongResult;
}

/** Claims the next due long video's row and gets a 1-hour token. Shared by the Vercel cron and the runner. */
async function claimLong(now: Date, refresh: string, access: LongDeps["access"]): Promise<{ id: string; video: LongVideo; token: string } | Exclude<OneLong, `published${string}`>> {
  const today = todayIST(now);
  const { rows: used } = await pool.query<{ theme: string }>(`select theme from public.social_posts where channel like 'youtube-long%' and (status in ('published', 'pending') or ($1::boolean and status = 'failed' and coalesce(error,'') not like 'YouTube sign-in:%' and coalesce(error,'') not like 'YouTube sign-in expired%'))`, [process.env.YOUTUBE_CONSERVATIVE_RETRY === "true"]);
  const video = dueLongVideo(today, used.map((r) => r.theme));
  if (!video) return "none-due";
  let id: string | undefined;
  for (const channel of LONG_CHANNELS) {
    const { rows: claimed } = await pool.query<{ id: string }>(
      `insert into public.social_posts (channel, post_date, theme) values ($1, $2, $3)
       on conflict (channel, post_date) do update set status = 'pending', error = null, theme = excluded.theme, created_at = now()
         where public.social_posts.status = 'failed'
          and ($4::boolean = false or public.social_posts.error like 'YouTube sign-in:%' or public.social_posts.error like 'YouTube sign-in expired%')
       returning id`,
      [channel, today, video.id, process.env.YOUTUBE_CONSERVATIVE_RETRY === "true"],
    );
    id = claimed[0]?.id;
    if (id) break;
  }
  if (!id) return "already-posted";

  const at = await access(refresh);
  if (!at.ok) {
    const error = at.revoked ? "YouTube sign-in expired or was removed: connect the channel again in Admin → Growth → Social" : `YouTube sign-in: ${at.error}`;
    await record(id, { ok: false, error, quota: false });
    return `failed: ${error}`;
  }
  return { id, video, token: at.token };
}

const longMeta = (video: LongVideo): VideoMeta => ({ title: longTitleHindiFirst(video.id, video.title), description: longVideoDescription(video), tags: longVideoTags(video), privacy: youtubePrivacy() });

/** `hindi` is the Devanagari headline the runner adds to the thumbnail (hindi-thumb.ts). */
export type RunnerLongJob = { id: string; videoId: string; file: string; thumb: string; token: string; meta: VideoMeta; hindi?: string };

/** For the GitHub runner: the next due long video, with the paths of its MP4 and thumbnail inside public/. */
export async function claimRunnerLong(now: Date, deps: Pick<LongDeps, "access"> = LONG_DEPS): Promise<RunnerLongJob | Exclude<OneLong, `published${string}`>> {
  if (!youtubeShortsOn()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const c = await claimLong(now, refresh, deps.access);
  if (typeof c === "string") return c;
  const hindi = LONG_HINDI[c.video.id];
  return { id: c.id, videoId: c.video.id, file: longVideoFile(c.video), thumb: longVideoThumb(c.video), token: c.token, meta: longMeta(c.video), ...(hindi ? { hindi } : {}) };
}

/** The runner's report for a claimed long video. Only a pending youtube-long* row can be closed. */
export async function recordRunnerLong(id: string, result: UploadResult): Promise<boolean> {
  const { rows } = await pool.query<{ id: string }>(`select id from public.social_posts where id = $1 and channel like 'youtube-long%' and status = 'pending'`, [id]);
  if (!rows[0]) return false;
  await record(id, result.ok ? { ...result, url: `https://www.youtube.com/watch?v=${result.id}` } : result);
  if (!result.ok) console.error("[youtube] runner long video failed:", result.error);
  return true;
}

async function uploadOneLong(now: Date, refresh: string, deps: LongDeps): Promise<OneLong> {
  const c = await claimLong(now, refresh, deps.access);
  if (typeof c === "string") return c;
  const { id, video } = c;
  const at = { token: c.token };
  let result: UploadResult;
  try {
    const mp4 = await deps.download(`${SITE_URL}${longVideoFile(video)}`);
    result = await deps.upload(at.token, mp4, longMeta(video));
    if (result.ok) result = { ...result, url: `https://www.youtube.com/watch?v=${result.id}` };
  } catch (err) {
    result = { ok: false, error: `Download/upload: ${(err as Error).message}`, quota: false };
  }
  await record(id, result);
  if (!result.ok) {
    console.error("[youtube] long video failed:", result.error);
    return `failed: ${result.error.slice(0, 160)}`;
  }
  // The thumbnail is a nice-to-have: an unverified channel can't set one, and the video is already up.
  let thumb = "";
  try {
    const jpeg = await deps.download(`${SITE_URL}${longVideoThumb(video)}`);
    const hindi = LONG_HINDI[video.id];
    const thumbJpeg = hindi ? await hindiThumbnail(jpeg, hindi).catch(() => jpeg) : jpeg;
    const t = await deps.thumbnail(at.token, result.id, thumbJpeg);
    if (!t.ok) thumb = ` (thumbnail not set: ${t.error.slice(0, 80)})`;
  } catch (err) {
    thumb = ` (thumbnail not set: ${(err as Error).message.slice(0, 80)})`;
  }
  return `published ${result.url}${result.privacy !== youtubePrivacy() ? ` (YouTube kept it ${result.privacy})` : ""}${thumb}`;
}

/**
 * The daily tags job (vercel.json: /api/cron/youtube-tags). Our own videos get the tags from their
 * script, found through social_posts (external_id -> theme); anything else gets tags from its title.
 */
export async function runTagsBackfill(opts: { dry?: boolean } = {}, f: Fetch = fetch): Promise<string | TagsReport> {
  if (socialPublishingPaused() || !youtubeConfigured()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const at = await accessToken(refresh, f);
  if (!at.ok) return `failed: ${at.error}`;
  const { rows } = await pool.query<{ external_id: string; theme: string; channel: string }>(
    `select external_id, theme, channel from public.social_posts where channel like 'youtube-%' and status = 'published' and external_id is not null`,
  );
  const byId = new Map(rows.map((r) => [r.external_id, r]));
  // Queue Shorts (themes "q:<uuid>") aren't in the bank: load their scripts first.
  const queued = new Map<string, Short>();
  for (const r of rows.filter((x) => x.theme.startsWith("q:"))) {
    const q = await queuedShort(r.theme).catch(() => null);
    if (q) queued.set(r.theme, q);
  }
  const wanted = (id: string): string[] | null => {
    const row = byId.get(id);
    if (!row) return null;
    if (row.channel.startsWith("youtube-long")) {
      const v = LONG_VIDEOS.find((l) => l.id === row.theme);
      return v ? longVideoTags(v) : null;
    }
    const s = queued.get(row.theme) ?? SHORTS.find((x) => x.id === row.theme);
    return s ? shortTags(s) : null;
  };
  const r = await backfillTags(at.token, wanted, opts, f);
  return r.ok ? r.report : `failed: ${r.error}`;
}

/**
 * The daily growth job (vercel.json: /api/cron/youtube-grow): topic playlists, one comment per
 * video and "next video" links on long videos (see engagement.ts). What it did is kept in
 * public.youtube_actions so nothing is posted twice.
 */
export async function runChannelGrowth(opts: { dry?: boolean } = {}, f: Fetch = fetch): Promise<string | GrowReport> {
  if (socialPublishingPaused() || !youtubeConfigured()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const at = await accessToken(refresh, f);
  if (!at.ok) return `failed: ${at.error}`;
  const listed = await listChannelVideos(at.token, f);
  if (!listed.ok) return `failed: ${listed.error}`;
  const { rows } = await pool.query<{ key: string; ref: string }>(`select key, ref from public.youtube_actions`);
  const store: Store = {
    done: new Map(rows.map((r) => [r.key, r.ref])),
    save: async (key, ref) => {
      await pool.query(`insert into public.youtube_actions (key, ref) values ($1, $2) on conflict (key) do update set ref = excluded.ref`, [key.slice(0, 120), ref.slice(0, 200)]);
    },
  };
  const c = await getContent();
  const links: Links = {
    instagram: instagramHref(c.business.instagram || "royalfitness93_"),
    igPage: `${SITE_URL}/ig?utm_source=youtube&utm_medium=comment&utm_campaign=yt-comment`,
    phone: (c.business.phone || "88518 30081").replace(/^\+?91[\s-]*/, ""),
  };
  return growChannel(at.token, listed.videos, store, links, opts, f);
}

/**
 * The comment-answer job (vercel.json: /api/cron/youtube-answer, daily; it drafts on Sundays):
 * picks the best viewer question and saves a draft Short for Admin to approve, then replies under
 * the viewer's comment once the answer is live. See queue.ts.
 */
export async function runCommentAnswers(now: Date, opts: { force?: boolean; dry?: boolean } = {}, f: Fetch = fetch): Promise<string | AnswerReport> {
  if (socialPublishingPaused() || !youtubeConfigured()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const at = await accessToken(refresh, f);
  if (!at.ok) return `failed: ${at.error}`;
  return runAnswerJob(at.token, now, opts, f);
}

/** The daily trend fact-check (same cron as the comment answers). Needs no YouTube sign-in to draft. */
export async function runTrendShorts(opts: { dry?: boolean } = {}): Promise<string | TrendReport> {
  if (!youtubeShortsOn()) return "off";
  return runTrendJob(opts);
}

/** For the GitHub runner: the oldest phone clip waiting to be posted (clips.ts), with a 1-hour token. */
export async function claimRunnerClip(biz: PostBiz, deps: Pick<ShortDeps, "access"> = DEPS): Promise<RunnerClipJob | "off" | "not-connected" | "none" | `failed: ${string}`> {
  if (!youtubeShortsOn()) return "off";
  const refresh = await token(REFRESH_KEY);
  if (!refresh) return "not-connected";
  const at = await deps.access(refresh);
  if (!at.ok) return `failed: ${at.revoked ? "YouTube sign-in expired: connect the channel again in Admin" : at.error}`;
  return (await claimClip(at.token, biz.phone, youtubePrivacy())) ?? "none";
}

export const recordRunnerClip = (id: string, result: UploadResult, uploadedFinal: boolean) => recordClip(id, result, uploadedFinal);


export async function claimRunnerApprovedClip(biz:PostBiz){
 if(!youtubeShortsOn()||process.env.APPROVED_CLIP_PUBLISH_ENABLED!=="true")return null;
 const refresh=await token(REFRESH_KEY);
 if(!refresh)return null;
 const at=await accessToken(refresh);
 if(!at.ok)return null;
 const job=await claimApprovedClip();
 if(!job)return null;
 // First rollout stages the approved video privately on YouTube, not publicly.
 const meta:VideoMeta={title:clipTitle(job.input.hook),description:clipDescription(job.input,SITE_URL,biz.phone,job.id),tags:CLIP_TAGS,privacy:"private"};
 return {...job,token:at.token,meta};
}


// One approved public release per scheduled invocation; never re-upload the video.
export async function runApprovedYoutubeRelease(){
 if(!youtubeShortsOn()||process.env.APPROVED_YOUTUBE_PUBLIC_ENABLED!=="true")return "off";
 await pool.query("update public.clip_distribution set status='needs_reconciliation',updated_at=now() where platform='youtube' and status='dispatching' and claimed_at<now()-interval '45 minutes'");
 const {rows}=await pool.query<{clip_id:string;version:string;media_hash:string;youtube_id:string}>(
  `select d.clip_id,d.version,d.media_hash,c.youtube_id from public.clip_distribution d join public.phone_clips c on c.id=d.clip_id
  where d.platform='youtube' and d.status='queued' and c.status='published' and c.error='Staged privately on YouTube' and c.consent=true
  order by d.approved_at limit 1`);
 const job=rows[0];
 if(!job)return "none";
 if(!/^[A-Za-z0-9_-]{11}$/.test(job.youtube_id))return "invalid staged video";
 const refresh=await token(REFRESH_KEY);
 if(!refresh)return "not-connected";
 const at=await accessToken(refresh);
 if(!at.ok)return "not-connected";
 const review=await clipDraftReview(job.clip_id,true);
 if(!review||review.version!==job.version||review.hash!==job.media_hash)return "review mismatch";
 if(!youtubeShortsOn()||process.env.APPROVED_YOUTUBE_PUBLIC_ENABLED!=="true")return "off";
 const hash=await reserveDistribution(job.clip_id,"youtube",job.version);
 if(!hash)return "not claimed";
 let success=false;
 try{
  if(hash===review.hash){
   const {rows:current}=await pool.query("select id from public.phone_clips where id=$1 and youtube_id=$2 and consent=true and error='Staged privately on YouTube' and hook=$3 and captions=$4::jsonb and medical=$5",[job.clip_id,job.youtube_id,review.hook,JSON.stringify(review.captions),review.medical]);
   if(current.length&&youtubeShortsOn()&&process.env.APPROVED_YOUTUBE_PUBLIC_ENABLED==="true")success=await releaseExistingVideo(at.token,job.youtube_id);
  }
 }finally{
  const saved=await settleDistribution(job.clip_id,"youtube",job.version,success?job.youtube_id:null);
  if(!saved)throw new Error("YouTube distribution settlement failed");
 }
 return success?"published":"needs reconciliation";
}
