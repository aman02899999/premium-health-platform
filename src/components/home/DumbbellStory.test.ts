import { describe, expect, it } from "vitest";
import { FRAME_COUNT, nearestLoaded, pinnedProgress } from "./DumbbellStory";
import fs from "node:fs";
import path from "node:path";

describe("pinnedProgress", () => {
  it("is 0 before the section pins and 1 after it ends", () => {
    expect(pinnedProgress(300, 4000, 800)).toBe(0);
    expect(pinnedProgress(-3200, 4000, 800)).toBe(1);
    expect(pinnedProgress(-5000, 4000, 800)).toBe(1);
  });
  it("is linear while pinned", () => {
    expect(pinnedProgress(-1600, 4000, 800)).toBe(0.5);
  });
  it("never divides by zero when the section is no taller than the screen", () => {
    expect(pinnedProgress(-10, 800, 800)).toBe(0);
  });
});

describe("nearestLoaded", () => {
  it("returns the wanted frame when it is loaded", () => {
    expect(nearestLoaded(5, [false, false, false, false, false, true])).toBe(5);
  });
  it("falls back to the closest loaded frame", () => {
    const loaded = Array(12).fill(false);
    loaded[0] = loaded[8] = true;
    expect(nearestLoaded(6, loaded)).toBe(8);
    expect(nearestLoaded(3, loaded)).toBe(0);
  });
  it("returns -1 when nothing has loaded", () => {
    expect(nearestLoaded(3, Array(10).fill(false))).toBe(-1);
  });
});

describe("dumbbell frames", () => {
  it("ships every frame in both sizes", () => {
    for (const size of [540, 960]) {
      for (let i = 0; i < FRAME_COUNT; i++) {
        const f = path.join(process.cwd(), "public/scroll/dumbbell", String(size), `${String(i).padStart(2, "0")}.webp`);
        expect(fs.existsSync(f), f).toBe(true);
      }
    }
  });
});
