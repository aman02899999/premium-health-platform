import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/growth/daily-posts", () => ({ dailyPost: () => ({}) }));
vi.mock("./reel-frames", () => ({ reelFrames: async () => [] }));
vi.mock("./cover", () => ({ galleryDataUrl: async () => "" }));

import { reelLines, sceneLine } from "./reel-narration";
import type { Scene } from "./reel-scenes";

describe("Reel narration lines", () => {
  it("never voices the CTA/ending scene", () => {
    expect(sceneLine({ kind: "cta", text: "Book a free trial", seconds: 3.5 })).toBeNull();
  });

  it("reads the medical note with the takeaway and joins bullets as sentences", () => {
    const scenes: Scene[] = [
      { kind: "hook", kicker: "FAT LOSS", text: "Walk after meals", seconds: 3 },
      { kind: "takeaway", text: "Ten minutes helps.", note: "General information, not medical advice.", seconds: 4 },
      { kind: "bullets", items: ["Whey", "Creatine!"], seconds: 4 },
      { kind: "cta", text: "Join", seconds: 3.5 },
    ];
    expect(reelLines(scenes)).toEqual(["Walk after meals", "Ten minutes helps. General information, not medical advice.", "Whey. Creatine!", null]);
  });
});

describe("reelVoice switch", async () => {
  const { reelVoice } = await import("./reel");

  it("is off by default and accepts only the two supported languages", () => {
    expect(reelVoice({})).toBeNull();
    expect(reelVoice({ REEL_NARRATION: "on" })).toBeNull();
    expect(reelVoice({ REEL_NARRATION: "hi-IN" })).toBe("hi-IN");
    expect(reelVoice({ REEL_NARRATION: "en-IN" })).toBe("en-IN");
  });
});
