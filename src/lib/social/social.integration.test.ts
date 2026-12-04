// Social automation on a real Postgres (migrations applied), with Meta's APIs stubbed:
//   TEST_DATABASE_URL=postgresql://postgres:pg@127.0.0.1:5432/rfc_test npx vitest run src/lib/social/social.integration.test.ts
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/content/store", async () => {
  const { DEFAULT_CONTENT } = await import("@/lib/content/defaults");
  return { getContent: async () => DEFAULT_CONTENT };
});

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("social automation on a real database", () => {
  type Pool = import("pg").Pool;
  let pool: Pool;
  let social: typeof import("./automation");
  const calls: { url: string; body: Record<string, unknown> | null; auth?: string }[] = [];
  let publishFails = false;
  let reelFails = false;
  let collabFails = false;
  let recentMedia: { id: string; caption: string; permalink: string; timestamp: string }[] = [];
  let publishTimesOut = false;
  let aiLabelFails = false;

  beforeAll(async () => {
    process.env.POSTGRES_URL = url;
    process.env.WHATSAPP_TOKEN = "wa-token";
    process.env.WHATSAPP_PHONE_NUMBER_ID = "123";
    process.env.INSTAGRAM_ACCESS_TOKEN = "ig-seed-token";
    process.env.FACEBOOK_PAGE_ID = "PAGE1";
    process.env.FACEBOOK_PAGE_TOKEN = "fb-page-token";
    delete process.env.SOCIAL_AUTO_REPLY;
    vi.stubGlobal("fetch", async (u: string, init?: { body?: string; headers?: Record<string, string> }) => {
      calls.push({ url: u, body: init?.body ? JSON.parse(init.body) : null, auth: init?.headers?.authorization });
      const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "content-type": "application/json" } });
      if (u.includes("/refresh_access_token")) return json({ access_token: "ig-fresh-token", expires_in: 5184000 });
      if (u.includes("/me?fields=user_id")) return json({ user_id: "17841400000", username: "royalfitness93_" });
      if (u.endsWith("/17841400000/media")) {
        if (publishFails) return json({ error: { message: "Only photo or video can be accepted as media type." } }, 400);
        const sent = JSON.parse(init?.body ?? "{}") as { media_type?: string; collaborators?: string[] };
        if (collabFails && sent.collaborators) return json({ error: { message: "Invalid collaborator username" } }, 400);
        if (aiLabelFails && (sent as { is_ai_generated?: string }).is_ai_generated) return json({ error: { message: "(#100) Invalid parameter is_ai_generated" } }, 400);
        const isReel = sent.media_type === "REELS";
        return isReel && reelFails ? json({ error: { message: "The video file you selected is in a format that we don't support." } }, 400) : json({ id: "container-1" });
      }
      if (u.includes("container-1?fields=status_code")) return json({ status_code: "FINISHED" });
      if (u.includes("/17841400000/media?fields=")) return json({ data: recentMedia });
      if (u.endsWith("/media_publish")) {
        if (publishTimesOut) throw new Error("The operation was aborted due to timeout");
        return json({ id: "media-9" });
      }
      if (u.includes("media-9?fields=permalink")) return json({ permalink: "https://www.instagram.com/p/abc/" });
      if (u.endsWith("/17841400000/messages")) return json({ recipient_id: "555", message_id: "mid.out" });
      if (u.endsWith("/123/messages")) return json({ messages: [{ id: "wamid.out" }] });
      if (u.endsWith("/PAGE1?fields=access_token")) return json({ access_token: "page-own-token", id: "PAGE1" });
      if (u.endsWith("/PAGE1/messages")) return json({ recipient_id: "u2", message_id: "fbmid.out" });
      if (u.endsWith("/PAGE1/photos")) return json({ id: "photo1", post_id: "PAGE1_post9" });
      if (u.endsWith("/PAGE1/video_reels")) {
        if (reelFails) return json({ error: { message: "(#100) Reels upload not allowed" } }, 400);
        const phase = (JSON.parse(init?.body ?? "{}") as { upload_phase?: string }).upload_phase;
        return phase === "start" ? json({ video_id: "v77", upload_url: "https://rupload.facebook.test/video-upload/v21.0/v77" }) : json({ success: true });
      }
      if (u === "https://rupload.facebook.test/video-upload/v21.0/v77") return json({ success: true });
      return json({ error: { message: `unexpected ${u}` } }, 404);
    });
    pool = (await import("@/health/db")).pool;
    social = await import("./automation");
  });
  beforeEach(async () => {
    await pool.query("truncate public.social_inbox, public.social_posts, public.integration_tokens, public.leads, public.members, public.message_outbox, public.chat_replies cascade");
    calls.length = 0;
    publishFails = false;
    reelFails = false;
    collabFails = false;
    recentMedia = [];
    publishTimesOut = false;
    aiLabelFails = false;
  });
  afterAll(async () => {
    vi.unstubAllGlobals();
    await pool.end();
  });

  const wa = (id: string, text: string, from = "919876543210", fromName = "Rahul Kumar") => ({ id: `wa:${id}`, channel: "whatsapp" as const, kind: "message" as const, from, fromName, text });

  it("a WhatsApp 'Hi' becomes a lead and gets the menu once; a keyword later still gets its answer", async () => {
    expect(await social.handleInbound(wa("1", "Hi"))).toBe("replied");
    expect(await social.handleInbound(wa("1", "Hi"))).toBe("duplicate"); // Meta retried the webhook
    expect(await social.handleInbound(wa("2", "hello?"))).toBe("logged"); // a coach may be chatting by now
    expect(await social.handleInbound(wa("3", "fees kitni hai"))).toBe("replied");

    const out = calls.filter((c) => c.url.endsWith("/123/messages")).map((c) => c.body!.interactive as { type: string; body: { text: string } });
    expect(out.map((o) => o.type)).toEqual(["list", "button"]); // the menu, then fees with buttons
    expect(out[0].body.text).toContain("Hi Rahul! 👋 Welcome to *Royal Fitness Club*, Noida.");
    expect(out[1].body.text).toContain("*Gym Membership* 💪");

    const leads = (await pool.query("select name, phone, source, interest, follow_ups from public.leads")).rows;
    expect(leads).toEqual([{ name: "Rahul Kumar", phone: "9876543210", source: "whatsapp-inbound", interest: "", follow_ups: false }]);
    const inbox = (await pool.query("select id, intent, replied, lead_id is not null as has_lead from public.social_inbox order by id")).rows;
    expect(inbox).toEqual([
      { id: "wa:1", intent: "hello", replied: true, has_lead: true },
      { id: "wa:2", intent: "hello", replied: false, has_lead: true },
      { id: "wa:3", intent: "price", replied: true, has_lead: true },
    ]);
  });

  it("a reply to a campaign offer gets the fees once and becomes a membership lead; a 'no' is left to the coach", async () => {
    const offer = (to: string) =>
      pool.query(
        `insert into public.message_outbox (channel, to_address, kind, body, template, dedupe_key, status, sent_at) values ('whatsapp', $1, 'offer-broadcast', 'offer', 'rfc_offer_broadcast_v1', $2, 'sent', now() - interval '1 hour')`,
        [to, `campaign:test:${to}`],
      );
    await offer("919876543210");
    await offer("919811112222");

    expect(await social.handleInbound(wa("30", "Interested"))).toBe("replied");
    expect(await social.handleInbound(wa("31", "ok"))).toBe("logged"); // we've answered since the offer: back to the usual rules
    expect(await social.handleInbound(wa("32", "nahi chahiye", "919811112222", "Neha"))).toBe("logged");

    const out = calls.filter((c) => c.url.endsWith("/123/messages"));
    expect(out).toHaveLength(1);
    expect((out[0].body!.interactive as { body: { text: string } }).body.text).toContain("*Gym Membership* 💪");
    const leads = (await pool.query("select phone, source, interest, follow_ups from public.leads order by phone")).rows;
    expect(leads).toEqual([{ phone: "9876543210", source: "whatsapp-campaign", interest: "membership", follow_ups: false }]);
  });

  it("a chat opened from a printed QR is answered and credited to that QR; START PROMOTIONS records consent", async () => {
    await pool.query("truncate public.qr_codes, public.qr_scans, public.marketing_contacts, public.whatsapp_optouts cascade");
    await pool.query(`insert into public.qr_codes (code, label, kind, target) values ('TestQr12', 'Reception', 'bot', 'https://wa.me/919266840289')`);
    expect(await social.handleInbound(wa("40", "Hi! I saw your QR code. Please share the membership offer. (ref TestQr12)"))).toBe("replied");
    expect(await social.handleInbound(wa("41", "Hi (ref NotACode)", "919811113333", "Amit"))).toBe("replied");
    const leads = (await pool.query("select phone, source from public.leads order by phone")).rows;
    expect(leads).toEqual([
      { phone: "9811113333", source: "whatsapp-inbound" },
      { phone: "9876543210", source: "qr:TestQr12" },
    ]);
    expect(await social.handleInbound(wa("42", "START PROMOTIONS", "919822224444", "Sonia"))).toBe("replied");
    const consent = (await pool.query("select channel, address, name, source, unsubscribed_at is null as active from public.marketing_contacts")).rows;
    expect(consent).toEqual([{ channel: "whatsapp", address: "919822224444", name: "Sonia", source: "whatsapp: start promotions", active: true }]);
  });

  it("a chat from a Click-to-WhatsApp ad is credited to the ad campaign", async () => {
    await pool.query("truncate public.ad_campaigns cascade");
    await pool.query(`insert into public.ad_campaigns (name, platform, slug, start_on) values ('Diwali offer', 'meta', 'diwali-offer', current_date)`);
    expect(await social.handleInbound(wa("50", "Hi! I saw your ad. Please share the membership offer. (ad diwali-offer)"))).toBe("replied");
    expect((await pool.query("select source from public.leads")).rows).toEqual([{ source: "ad:diwali-offer" }]);
  });

  it("an existing member who messages is not added as a lead, and a foreign number never is", async () => {
    await pool.query(
      `insert into public.members (name, phone, plan_name, start_on, expires_on, referral_code) values ('Asha Rao', '9123456780', 'Monthly', current_date, current_date + 30, 'RFC-ASHA-2345')`,
    );
    await social.handleInbound(wa("10", "timing?", "919123456780", "Asha"));
    await social.handleInbound(wa("11", "price", "14155550123", "Tom"));
    expect((await pool.query("select count(*)::int as n from public.leads")).rows[0].n).toBe(0);
    expect(calls.filter((c) => c.url.endsWith("/123/messages"))).toHaveLength(2);
  });

  it("an Instagram 'PRICE' comment gets a private reply without asterisks; an ordinary comment gets none", async () => {
    await social.handleInbound({ id: "igc:c1", channel: "instagram", kind: "comment", from: "777", fromName: "fit_priya", text: "PRICE" });
    await social.handleInbound({ id: "igc:c2", channel: "instagram", kind: "comment", from: "778", fromName: "someone", text: "nice physique 🔥" });
    const dms = calls.filter((c) => c.url.endsWith("/17841400000/messages"));
    expect(dms).toHaveLength(1);
    expect(dms[0].body!.recipient).toEqual({ comment_id: "c1" });
    const text = (dms[0].body!.message as { text: string }).text;
    expect(text).toContain("Royal Fitness Club: membership fees");
    expect(text).not.toContain("*");
  });

  it("an Instagram DM the bot leaves unanswered emails the coach; one the bot answers doesn't", async () => {
    process.env.COACH_EMAIL = "coach@example.com";
    try {
      const ig = (id: string, text: string) => ({ id: `igm:${id}`, channel: "instagram" as const, kind: "message" as const, from: "1420948870177609", fromName: "fit_priya", text });
      expect(await social.handleInbound(ig("m1", "hi"))).toBe("replied");
      expect(await social.handleInbound(ig("m2", "can I bring a friend tomorrow evening?"))).toBe("logged");
      // An Instagram comment is public and stays in the notification bell, not the coach's inbox.
      await social.handleInbound({ id: "igc:c9", channel: "instagram", kind: "comment", from: "779", fromName: "someone", text: "nice physique 🔥" });
      const { rows } = await pool.query(`select to_address, subject, body from public.message_outbox where kind = 'chat-alert'`);
      expect(rows).toHaveLength(1);
      expect(rows[0].to_address).toBe("coach@example.com");
      expect(rows[0].subject).toBe("💬 Instagram DM from fit_priya");
      expect(rows[0].body).toContain("can I bring a friend tomorrow evening?");
      expect(rows[0].body).toContain("https://www.instagram.com/direct/inbox/");
      expect(rows[0].body).not.toContain("+1420948870177609");
    } finally {
      delete process.env.COACH_EMAIL;
    }
  });

  it("Facebook: a 'PRICE' comment gets a private reply; the day's post goes on the Page once", async () => {
    await social.handleInbound({ id: "fbc:c9", channel: "facebook", kind: "comment", from: "u2", fromName: "Ravi K", text: "PRICE" });
    const fb = calls.filter((c) => c.url.endsWith("/PAGE1/messages"));
    expect(fb).toHaveLength(1);
    expect(fb[0].body!.recipient).toEqual({ comment_id: "c9" });
    // The System User token is swapped for the Page's own token, which Meta requires to act as the Page.
    expect(fb[0].auth).toBe("Bearer page-own-token");
  });

  it("publishes the day's sales Story once, as a STORIES media with the story image", async () => {
    const now = new Date("2026-10-16T02:15:00Z");
    expect((await social.runInstagramStory(now)).story).toBe("published");
    expect((await social.runInstagramStory(now)).story).toBe("already-posted");
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media).toHaveLength(1);
    expect(media[0].body).toEqual({ image_url: expect.stringMatching(/\/api\/social\/story-image\/2026-10-16\.jpg$/), media_type: "STORIES" });
    const rows = (await pool.query("select channel, status from public.social_posts")).rows;
    expect(rows).toEqual([{ channel: "instagram-story", status: "published" }]);
  });

  it("SOCIAL_AUTO_REPLY=off logs messages without answering", async () => {
    process.env.SOCIAL_AUTO_REPLY = "off";
    expect(await social.handleInbound(wa("20", "price"))).toBe("logged");
    delete process.env.SOCIAL_AUTO_REPLY;
    expect(calls.filter((c) => c.url.endsWith("/123/messages"))).toHaveLength(0);
  });

  const biz = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://www.royalfitnesclub.in", coach: "Coach Aman Sharma", membershipFrom: 2000 };
  const VIDEO = "https://store.test/storage/v1/object/public/social-media/reels/2026-10-12.mp4";
  const fakeDeps = (log: string[], renderFails = false) => ({
    render: async (date: string) => {
      log.push(`render ${date}`);
      if (renderFails) throw new Error("ffmpeg exited 1: out of memory");
      return Buffer.from("mp4");
    },
    upload: async (path: string, _d: Buffer, type: string) => (log.push(`upload ${path} ${type}`), `https://store.test/storage/v1/object/public/social-media/${path}`),
    remove: async (path: string) => void log.push(`remove ${path}`),
  });

  it("the evening Reel: rendered once, published as a Reel on Instagram and Facebook, once a day", async () => {
    const now = new Date("2026-10-12T13:20:00Z"); // 6:50 pm in India
    const log: string[] = [];
    expect(await social.runReels(now, biz, fakeDeps(log))).toEqual({ reel: "rendered", instagram: "reel", facebook: "reel" });
    expect(log).toEqual(["render 2026-10-12", "upload reels/2026-10-12.mp4 video/mp4", "remove reels/2026-09-12.mp4"]);

    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media).toHaveLength(1);
    expect(media[0].body).toMatchObject({ media_type: "REELS", video_url: VIDEO, share_to_feed: "true" });
    expect(String(media[0].body!.caption)).toContain("#RoyalFitnessClub");
    const reels = calls.filter((c) => c.url.endsWith("/PAGE1/video_reels"));
    expect(reels.map((c) => c.body!.upload_phase)).toEqual(["start", "finish"]);
    expect(reels[1].body).toMatchObject({ video_id: "v77", video_state: "PUBLISHED" });
    expect(String(reels[1].body!.description)).toContain("utm_source=facebook");
    expect(reels[0].auth).toBe("Bearer page-own-token");
    expect(calls.find((c) => c.url.startsWith("https://rupload.facebook.test/"))!.auth).toBe("OAuth page-own-token");
    expect(calls.filter((c) => c.url.endsWith("/PAGE1/photos"))).toHaveLength(0);

    const posts = (await pool.query("select channel, status, external_id, permalink from public.social_posts order by channel")).rows;
    expect(posts).toEqual([
      { channel: "facebook", status: "published", external_id: "v77", permalink: "https://www.facebook.com/reel/v77" },
      { channel: "instagram", status: "published", external_id: "media-9", permalink: "https://www.instagram.com/p/abc/" },
    ]);
    // The retry run later that evening finds nothing to do and renders nothing.
    const again: string[] = [];
    expect(await social.runReels(new Date("2026-10-12T15:40:00Z"), biz, fakeDeps(again))).toEqual({ reel: "already-posted", instagram: "already-posted", facebook: "already-posted" });
    expect(again).toEqual([]);
  });

  it("a Reel that can't be published falls back to the day's photo, so the feed never misses a day", async () => {
    reelFails = true;
    const out = await social.runReels(new Date("2026-10-12T13:20:00Z"), biz, fakeDeps([]));
    expect(out.reel).toBe("rendered");
    expect(out.instagram).toMatch(/^photo \(reel failed: The video file/);
    expect(out.facebook).toMatch(/^photo \(reel failed: \(#100\)/);
    const igMedia = calls.filter((c) => c.url.endsWith("/17841400000/media")).map((c) => c.body);
    expect(igMedia[1]).toMatchObject({ image_url: "https://www.royalfitnesclub.in/api/social/post-image/2026-10-12.jpg" });
    expect(calls.find((c) => c.url.endsWith("/PAGE1/photos"))!.body).toMatchObject({ url: "https://www.royalfitnesclub.in/api/social/post-image/2026-10-12.jpg" });
    const rows = (await pool.query("select channel, status from public.social_posts order by channel")).rows;
    expect(rows).toEqual([
      { channel: "facebook", status: "published" },
      { channel: "instagram", status: "published" },
    ]);
  });

  it("a video that fails to render still posts the photo; a failed day is retried by the next run", async () => {
    const log: string[] = [];
    publishFails = true; // Instagram rejects even the photo this time
    const first = await social.runReels(new Date("2026-10-12T13:20:00Z"), biz, fakeDeps(log, true));
    expect(first.reel).toBe("failed: ffmpeg exited 1: out of memory");
    expect(first.instagram).toMatch(/^failed: Only photo/);
    expect(first.facebook).toBe("photo");
    publishFails = false;
    const retry = await social.runReels(new Date("2026-10-12T15:40:00Z"), biz, fakeDeps(log));
    expect(retry).toEqual({ reel: "rendered", instagram: "reel", facebook: "already-posted" });
    const rows = (await pool.query("select channel, status from public.social_posts order by channel")).rows;
    expect(rows).toEqual([
      { channel: "facebook", status: "published" },
      { channel: "instagram", status: "published" },
    ]);
  });

  it("a run that died half way is taken over after 20 minutes, not before", async () => {
    await pool.query(`insert into public.social_posts (channel, post_date, theme, status, created_at) values ('instagram', '2026-10-12', 't', 'pending', now() - interval '5 minutes')`);
    process.env.FACEBOOK_PAGE_ID = "";
    try {
      expect((await social.runReels(new Date("2026-10-12T13:20:00Z"), biz, fakeDeps([]))).instagram).toBe("already-posted");
      await pool.query(`update public.social_posts set created_at = now() - interval '25 minutes'`);
      expect((await social.runReels(new Date("2026-10-12T13:20:00Z"), biz, fakeDeps([]))).instagram).toBe("reel");
    } finally {
      process.env.FACEBOOK_PAGE_ID = "PAGE1";
    }
  });

  it("month plan: the morning card posts once per channel inside the plan, and nothing outside it", async () => {
    const before = await social.runMonthPost("am", new Date("2026-10-31T02:30:00Z"), biz);
    expect(before).toEqual({ instagram: "not-scheduled", facebook: "not-scheduled" });
    expect(calls).toHaveLength(0);

    const now = new Date("2026-11-01T02:30:00Z"); // 8 am in India, day 1
    expect(await social.runMonthPost("am", now, biz)).toEqual({ instagram: "published", facebook: "published" });
    const igMedia = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(igMedia).toHaveLength(1);
    expect(igMedia[0].body).toMatchObject({ image_url: "https://www.royalfitnesclub.in/api/social/card/2026-11-01-am.jpg" });
    expect(String(igMedia[0].body!.caption)).toContain("link in bio");
    const fbPhoto = calls.find((c) => c.url.endsWith("/PAGE1/photos"))!;
    expect(fbPhoto.body).toMatchObject({ url: "https://www.royalfitnesclub.in/api/social/card/2026-11-01-am.jpg" });
    expect(String(fbPhoto.body!.caption ?? fbPhoto.body!.message)).toContain("utm_campaign=month-plan");

    // The evening retry run finds it done; the afternoon card is its own slot.
    expect(await social.runMonthPost("am", new Date("2026-11-01T16:10:00Z"), biz)).toEqual({ instagram: "already-posted", facebook: "already-posted" });
    expect(await social.runMonthPost("pm", new Date("2026-11-01T10:30:00Z"), biz)).toEqual({ instagram: "published", facebook: "published" });
    const rows = (await pool.query("select channel, status from public.social_posts order by channel")).rows;
    expect(rows).toEqual([
      { channel: "facebook-am", status: "published" },
      { channel: "facebook-pm", status: "published" },
      { channel: "instagram-am", status: "published" },
      { channel: "instagram-pm", status: "published" },
    ]);
  });

  it("Diwali (8 Nov): the greeting replaces the morning card and the sales Story; the afternoon card runs as normal", async () => {
    expect(await social.runMonthPost("am", new Date("2026-11-08T02:30:00Z"), biz)).toEqual({ instagram: "published", facebook: "published" });
    const ig = calls.find((c) => c.url.endsWith("/17841400000/media"))!;
    expect(ig.body).toMatchObject({ image_url: "https://www.royalfitnesclub.in/social/diwali-2026-feed.jpg" });
    expect(String(ig.body!.caption)).toContain("Happy Diwali");
    expect(String(ig.body!.caption)).not.toMatch(/https?:\/\//);
    const fb = calls.find((c) => c.url.endsWith("/PAGE1/photos"))!;
    expect(fb.body).toMatchObject({ url: "https://www.royalfitnesclub.in/social/diwali-2026-feed.jpg" });
    expect(String(fb.body!.caption ?? fb.body!.message)).toContain("utm_campaign=diwali-2026");

    calls.length = 0;
    expect(await social.runMonthPost("pm", new Date("2026-11-08T10:30:00Z"), biz)).toEqual({ instagram: "published", facebook: "published" });
    expect(calls.find((c) => c.url.endsWith("/17841400000/media"))!.body).toMatchObject({ image_url: "https://www.royalfitnesclub.in/api/social/card/2026-11-08-pm.jpg" });

    calls.length = 0;
    expect((await social.runInstagramStory(new Date("2026-11-08T02:15:00Z"))).story).toBe("published");
    const story = calls.find((c) => c.url.endsWith("/17841400000/media"))!;
    expect(story.body).toEqual({ image_url: "https://www.royalfitnesclub.in/social/diwali-2026-story.jpg", media_type: "STORIES" });
    const themes = (await pool.query("select channel, theme from public.social_posts where channel in ('instagram-am', 'instagram-story') order by channel")).rows;
    expect(themes).toEqual([
      { channel: "instagram-am", theme: "Happy Diwali 2026" },
      { channel: "instagram-story", theme: "Happy Diwali 2026" },
    ]);
  });

  it("Coach Rubi (20 Nov): the gym Reel takes the midday slot and the diet Reel the evening one, each with a Collab invite", async () => {
    const mid = await social.runSecondReel(new Date("2026-11-20T06:30:00Z"), biz, fakeDeps2([]));
    expect(mid).toEqual({ reel: "ready-made", instagram: "published", facebook: "published" });
    let media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media).toHaveLength(1);
    expect(media[0].body).toMatchObject({ media_type: "REELS", video_url: "https://www.royalfitnesclub.in/social/reels/coach-rubi-gym.mp4", collaborators: ["__rubi_i_love_u"] });
    expect(String(media[0].body!.caption)).toContain("Female's Special");

    calls.length = 0;
    const log: string[] = [];
    const eve = await social.runReels(new Date("2026-11-20T13:20:00Z"), biz, fakeDeps(log));
    expect(eve).toEqual({ reel: "ready-made", instagram: "reel", facebook: "reel" });
    expect(log).toEqual([]); // nothing rendered or uploaded: the file is already on the site
    media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media).toHaveLength(1);
    expect(media[0].body).toMatchObject({ video_url: "https://www.royalfitnesclub.in/social/reels/coach-rubi-diet-trial.mp4", collaborators: ["__rubi_i_love_u"] });
    expect(String(media[0].body!.caption)).toContain("7-Day Trial Plan, sirf ₹49");
    // Facebook gets the diet link, never a photo fallback.
    expect(calls.filter((c) => c.url.endsWith("/PAGE1/photos"))).toHaveLength(0);
    const themes = (await pool.query("select channel, theme from public.social_posts order by channel")).rows;
    expect(themes).toEqual([
      { channel: "facebook", theme: "Coach Rubi: ₹49 7-Day Trial Plan" },
      { channel: "facebook-reel2", theme: "Coach Rubi: Female's Special + free trial" },
      { channel: "instagram", theme: "Coach Rubi: ₹49 7-Day Trial Plan" },
      { channel: "instagram-reel2", theme: "Coach Rubi: Female's Special + free trial" },
    ]);
  });

  it("an AI-made Reel goes out with Instagram's AI info label; a code-drawn one never does", async () => {
    const eve = await social.runReels(new Date("2026-12-02T13:20:00Z"), biz, fakeDeps([]));
    expect(eve).toEqual({ reel: "ready-made", instagram: "reel", facebook: "reel" });
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media).toHaveLength(1);
    expect(media[0].body).toMatchObject({ video_url: "https://www.royalfitnesclub.in/social/reels/paracetamol-goli-andar.mp4", is_ai_generated: "true" });
    expect(String(media[0].body!.caption)).toMatch(/AI se banaye gaye hain/);
    const fb = calls.find((c) => c.url.endsWith("/PAGE1/video_reels") && c.body?.upload_phase === "finish");
    expect(String(fb?.body?.description)).toMatch(/AI se banaye gaye hain/);

    calls.length = 0;
    await social.runReels(new Date("2026-11-10T13:20:00Z"), biz, fakeDeps([]));
    const plain = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(plain.length).toBeGreaterThan(0);
    for (const c of plain) expect(c.body!.is_ai_generated).toBeUndefined();
  });

  it("if Instagram refuses the AI info flag, the Reel still goes out with the caption line", async () => {
    aiLabelFails = true;
    expect((await social.runReels(new Date("2026-12-02T13:20:00Z"), biz, fakeDeps([]))).instagram).toBe("reel");
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media.map((c) => c.body!.is_ai_generated ?? null)).toEqual(["true", null]);
    expect(String(media[1].body!.caption)).toMatch(/AI se banaye gaye hain/);
  });

  it("a refused Collab invite still posts the Reel on our profile; a failed ready-made evening Reel is retried, not swapped for a photo", async () => {
    collabFails = true;
    expect((await social.runSecondReel(new Date("2026-11-20T06:30:00Z"), biz, fakeDeps2([]))).instagram).toBe("published");
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media.map((c) => Boolean(c.body!.collaborators))).toEqual([true, false]);

    calls.length = 0;
    collabFails = false;
    reelFails = true;
    const first = await social.runReels(new Date("2026-11-20T13:20:00Z"), biz, fakeDeps([]));
    expect(first.instagram).toMatch(/^failed: The video file/);
    expect(calls.filter((c) => c.url.endsWith("/PAGE1/photos") || (c.url.endsWith("/17841400000/media") && c.body!.image_url))).toHaveLength(0);
    reelFails = false;
    expect((await social.runReels(new Date("2026-11-20T15:40:00Z"), biz, fakeDeps([]))).instagram).toBe("reel");
  });

  it("a Reel that went live although Instagram timed out is recorded as published, and never posted twice", async () => {
    // 1) The publish call times out, but the Reel is on the profile: count it as published.
    publishTimesOut = true;
    const gym = (await import("@/lib/growth/special-days")).specialReel("2026-11-20")!;
    const live = [{ id: "media-live", caption: gym.instagram, permalink: "https://www.instagram.com/reel/live/", timestamp: new Date().toISOString() }];
    // Not on the profile at the check before posting; there by the time the timed-out publish is checked.
    let looks = 0;
    const realFetch = globalThis.fetch;
    vi.stubGlobal("fetch", async (u: string, init?: RequestInit) => {
      if (u.includes("/17841400000/media?fields=")) {
        looks++;
        return new Response(JSON.stringify({ data: looks === 1 ? [] : live }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return (realFetch as typeof fetch)(u, init);
    });
    try {
      expect((await social.runSecondReel(new Date("2026-11-20T06:30:00Z"), biz, fakeDeps2([]))).instagram).toBe("published");
    } finally {
      vi.stubGlobal("fetch", realFetch);
    }
    const row = (await pool.query("select status, permalink from public.social_posts where channel = 'instagram-reel2'")).rows[0];
    expect(row).toEqual({ status: "published", permalink: "https://www.instagram.com/reel/live/" });

    // 2) An earlier failed run that actually went live: the retry finds it and creates nothing.
    await pool.query("update public.social_posts set status = 'failed', permalink = null where channel = 'instagram-reel2'");
    publishTimesOut = false;
    recentMedia = live;
    calls.length = 0;
    expect((await social.runSecondReel(new Date("2026-11-20T16:10:00Z"), biz, fakeDeps2([]))).instagram).toBe("published");
    expect(calls.filter((c) => c.url.endsWith("/17841400000/media") || c.url.endsWith("/media_publish"))).toHaveLength(0);
  });

  it("month plan: SOCIAL_MONTH_PLAN=off stops every extra post", async () => {
    process.env.SOCIAL_MONTH_PLAN = "off";
    try {
      expect(await social.runMonthPost("am", new Date("2026-11-01T02:30:00Z"), biz)).toEqual({ instagram: "not-scheduled", facebook: "not-scheduled" });
      expect((await social.runSecondReel(new Date("2026-11-01T06:30:00Z"), biz, fakeDeps2([]))).reel).toBe("not-scheduled");
      expect(calls).toHaveLength(0);
    } finally {
      delete process.env.SOCIAL_MONTH_PLAN;
    }
  });

  const fakeDeps2 = (log: string[], renderFails = false) => ({
    render: async (post: { date: string; title: string }, seed: number, photo: string | null) => {
      log.push(`render ${post.date} ${photo}`);
      if (renderFails) throw new Error("ffmpeg exited 1: out of memory");
      return Buffer.from("mp4");
    },
    upload: async (path: string, _d: Buffer, type: string) => (log.push(`upload ${path} ${type}`), `https://store.test/storage/v1/object/public/social-media/${path}`),
    remove: async (path: string) => void log.push(`remove ${path}`),
  });

  it("month plan: the second Reel renders with a gallery photo, posts once, and a failed render is retried", async () => {
    const log: string[] = [];
    const failed = await social.runSecondReel(new Date("2026-11-01T06:30:00Z"), biz, fakeDeps2(log, true));
    expect(failed.reel).toBe("failed: ffmpeg exited 1: out of memory");
    expect(failed.instagram).toMatch(/^failed: No video/);
    expect(calls.filter((c) => c.url.endsWith("/17841400000/media"))).toHaveLength(0);

    const retry = await social.runSecondReel(new Date("2026-11-01T16:10:00Z"), biz, fakeDeps2(log));
    expect(retry).toEqual({ reel: "rendered", instagram: "published", facebook: "published" });
    expect(log.at(-3)).toMatch(/^render 2026-11-01 aman-sharma-[a-z-]+\.webp$/);
    expect(log.slice(-2)).toEqual(["upload reels/2026-11-01-2.mp4 video/mp4", "remove reels/2026-10-02-2.mp4"]);
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media[0].body).toMatchObject({ media_type: "REELS", video_url: "https://store.test/storage/v1/object/public/social-media/reels/2026-11-01-2.mp4" });

    expect((await social.runSecondReel(new Date("2026-11-01T16:30:00Z"), biz, fakeDeps2([]))).reel).toBe("already-posted");
    const rows = (await pool.query("select channel, status from public.social_posts order by channel")).rows;
    expect(rows).toEqual([
      { channel: "facebook-reel2", status: "published" },
      { channel: "instagram-reel2", status: "published" },
    ]);
  });

  it("a ready-made tips Reel (special-days.ts) takes the midday slot: no render, posted from the site's public file", async () => {
    const log: string[] = [];
    const out = await social.runSecondReel(new Date("2026-11-10T06:30:00Z"), biz, fakeDeps2(log));
    expect(out).toEqual({ reel: "ready-made", instagram: "published", facebook: "published" });
    expect(log).toEqual([]); // nothing rendered, uploaded or removed
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media[0].body).toMatchObject({ media_type: "REELS", video_url: "https://www.royalfitnesclub.in/social/reels/fat-loss-myths.mp4" });
    expect(String(media[0].body!.caption)).toContain("Chaaron jhooth hain");
    const rows = (await pool.query("select channel, theme, status from public.social_posts order by channel")).rows;
    expect(rows).toEqual([
      { channel: "facebook-reel2", theme: "Fat loss ke 4 jhooth", status: "published" },
      { channel: "instagram-reel2", theme: "Fat loss ke 4 jhooth", status: "published" },
    ]);
    expect((await social.runSecondReel(new Date("2026-11-10T16:10:00Z"), biz, fakeDeps2(log))).reel).toBe("already-posted");
  });

  it("a myth Story replaces the sales Story on its day", async () => {
    await social.runInstagramStory(new Date("2026-11-10T02:15:00Z"));
    const media = calls.filter((c) => c.url.endsWith("/17841400000/media"));
    expect(media[0].body).toMatchObject({ media_type: "STORIES", image_url: "https://www.royalfitnesclub.in/social/myth-01.jpg" });
  });

  it("the morning Story keeps the Instagram token fresh", async () => {
    const out = await social.runInstagramStory(new Date("2026-10-12T02:15:00Z"));
    expect(out).toEqual({ story: "published", token: "refreshed" });
    expect(calls.filter((c) => c.url.includes("/refresh_access_token"))).toHaveLength(1);
    expect((await pool.query("select value from public.integration_tokens")).rows).toEqual([{ value: "ig-fresh-token" }]);
  });
});
