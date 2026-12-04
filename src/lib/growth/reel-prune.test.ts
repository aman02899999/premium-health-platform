import { describe, expect, it } from "vitest";
import { addIsoDays, indiaToday, postedReelFiles } from "./reel-prune";
import { SPECIAL_REELS } from "./special-days";

describe("postedReelFiles", () => {
  const reels = [
    { date: "2026-11-20", video: "/social/reels/old.mp4" },
    { date: "2026-11-30", video: "/social/reels/recent.mp4" },
    { date: "2026-12-05", video: "/social/reels/future.mp4" },
    { date: "2026-11-01", video: "/social/reels/reused.mp4" },
    { date: "2026-12-10", video: "/social/reels/reused.mp4" },
    { date: "2026-11-01", video: "/social/other/elsewhere.mp4" },
  ];

  it("leaves out only files whose last use is past the grace days", () => {
    expect(postedReelFiles(reels, "2026-12-02")).toEqual(["old.mp4"]);
  });

  it("keeps a file that is used again later", () => {
    expect(postedReelFiles(reels, "2026-12-02")).not.toContain("reused.mp4");
  });

  it("keeps yesterday's and today's Reels (grace for retries)", () => {
    expect(postedReelFiles(reels, "2026-12-01")).not.toContain("recent.mp4");
    expect(postedReelFiles(reels, "2026-12-03")).toContain("recent.mp4");
  });

  it("never leaves out today's or a future Reel from the real schedule", () => {
    const today = "2026-12-02";
    const out = new Set(postedReelFiles(SPECIAL_REELS, today));
    for (const r of SPECIAL_REELS) {
      if (r.date >= addIsoDays(today, -2)) expect(out.has(r.video.split("/").pop()!)).toBe(false);
    }
  });
});

describe("dates", () => {
  it("adds days across a month end", () => expect(addIsoDays("2026-11-30", 2)).toBe("2026-12-02"));
  it("uses India time", () => expect(indiaToday(new Date("2026-12-01T19:00:00Z"))).toBe("2026-12-02"));
});
