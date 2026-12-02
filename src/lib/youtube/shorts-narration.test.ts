import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./shorts-frames", () => ({ shortFrames: async () => [] }));
vi.mock("@/lib/social/cover", () => ({ galleryDataUrl: async () => "" }));

import { SHORTS } from "./shorts-bank";
import { shortScenes, shortSeconds } from "./shorts-core";
import { sceneSecondsOf, shortLines, stretchTimed } from "./shorts-narration";

const timed = shortScenes(SHORTS[0]);

describe("Shorts voiceover", () => {
  it("is silent without a script", () => {
    expect(shortLines(timed, undefined)).toBeNull();
  });

  it("keeps the subscribe and end scenes silent even if the script voices them", () => {
    const lines = shortLines(timed, timed.map(() => "कुछ बोलो"))!;
    timed.forEach((t, i) => expect(lines[i] === null).toBe(t.scene.kind === "subscribe" || t.scene.kind === "end"));
  });

  it("rejects a script that does not line up with the scenes", () => {
    expect(() => shortLines(timed, ["एक"])).toThrow(/lines for/);
  });

  it("stretches only the final hold, keeping the word pops and never shortening a scene", () => {
    const want = timed.map((t, i) => sceneSecondsOf(t) + (i === 1 ? 2.5 : 0));
    const out = stretchTimed(timed, want);
    expect(out[1].steps.slice(0, -1)).toEqual(timed[1].steps.slice(0, -1));
    expect(sceneSecondsOf(out[1])).toBeCloseTo(want[1], 2);
    expect(shortSeconds(out)).toBeCloseTo(shortSeconds(timed) + 2.5, 1);
    expect(stretchTimed(timed, timed.map(() => 0))).toEqual(timed);
  });
});

describe("SHORTS_NARRATION switch", async () => {
  const { shortsVoiced } = await import("./shorts");
  it("is off unless set to on", () => {
    expect(shortsVoiced({})).toBe(false);
    expect(shortsVoiced({ SHORTS_NARRATION: "on" })).toBe(true);
  });
});
