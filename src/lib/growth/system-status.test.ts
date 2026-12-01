import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("setup checklist", () => {
  it("distinguishes configured social publishing from paused publishing", async () => {
    const { setupChecklist } = await import("./system-status");
    const env = { INSTAGRAM_ACCESS_TOKEN: "test-ig", FACEBOOK_PAGE_ID: "page", FACEBOOK_PAGE_TOKEN: "test-fb", YOUTUBE_CLIENT_ID: "test-yt", YOUTUBE_CLIENT_SECRET: "test-secret" };
    const flags = (extra: Record<string, string> = {}) => Object.fromEntries(setupChecklist({ ...env, ...extra }).map(x => [x.key, x.on]));
    expect(flags()).toMatchObject({ INSTAGRAM_ACCESS_TOKEN: true, FACEBOOK_PAGE_TOKEN: true, YOUTUBE_CLIENT_ID: true });
    expect(flags({ SOCIAL_PUBLISHING_PAUSED: "true" })).toMatchObject({ INSTAGRAM_ACCESS_TOKEN: false, FACEBOOK_PAGE_TOKEN: false, YOUTUBE_CLIENT_ID: false });
    expect(flags({ FACEBOOK_PUBLISHING_PAUSED: "true" })).toMatchObject({ INSTAGRAM_ACCESS_TOKEN: true, FACEBOOK_PAGE_TOKEN: false, YOUTUBE_CLIENT_ID: true });
    expect(flags({ INSTAGRAM_PUBLISHING_PAUSED: "true", YOUTUBE_SHORTS: "off" })).toMatchObject({ INSTAGRAM_ACCESS_TOKEN: false, FACEBOOK_PAGE_TOKEN: true, YOUTUBE_CLIENT_ID: false });
    expect(flags({ YOUTUBE_CLIENT_SECRET: "" }).YOUTUBE_CLIENT_ID).toBe(false);
    const checklist = setupChecklist({ ...env, FACEBOOK_PUBLISHING_PAUSED: "true", YOUTUBE_CLIENT_SECRET: "" });
    expect(checklist).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: "INSTAGRAM_ACCESS_TOKEN", on: true, paused: false }),
      expect.objectContaining({ key: "FACEBOOK_PAGE_TOKEN", on: false, paused: true }),
      expect.objectContaining({ key: "YOUTUBE_CLIENT_ID", on: false, paused: false }),
    ]));
    expect(JSON.stringify(setupChecklist(env))).not.toContain("test-secret");
  });

  it("reports which settings exist, never their values", async () => {
    const { setupChecklist } = await import("./system-status");
    const list = setupChecklist({ CRON_SECRET: "x", RESEND_API_KEY: "re", EMAIL_FROM: "a", RAZORPAY_KEY_ID: "k", RAZORPAY_KEY_SECRET: "s", DIET_AUTO_SEND: "off" });
    const on = Object.fromEntries(list.map((x) => [x.key, x.on]));
    expect(on).toMatchObject({ CRON_SECRET: true, RESEND_API_KEY: true, RAZORPAY_KEY_ID: false, COACH_EMAIL: false, DIET_AUTO_SEND: false, WHATSAPP_TOKEN: false });
    expect(JSON.stringify(list)).not.toContain('"re"');
    expect(setupChecklist({ DIET_AUTO_SEND: "no-conditions" }).find((x) => x.key === "DIET_AUTO_SEND")!.on).toBe(true);
  });
});
