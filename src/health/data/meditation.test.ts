import { describe, expect, it } from "vitest";
import {
  BREATHING_TECHNIQUES,
  MEDITATION_PRACTICES,
  MEDITATION_ROADMAP,
  MEDITATION_SOURCES,
} from "./meditation";

const BANNED = [/\bcures?\b/i, /\bguarantee/i, /\bdetox/i, /\d+\s?%/, /proven/i, /navy seals/i];

function allText(): string {
  return JSON.stringify({ MEDITATION_PRACTICES, BREATHING_TECHNIQUES, MEDITATION_ROADMAP });
}

describe("meditation library data", () => {
  it("has unique ids", () => {
    const ids = [...MEDITATION_PRACTICES, ...BREATHING_TECHNIQUES].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every practice at least 5 steps and a summary", () => {
    for (const p of MEDITATION_PRACTICES) {
      expect(p.steps.length, p.id).toBeGreaterThanOrEqual(5);
      expect(p.summary.length, p.id).toBeGreaterThan(40);
    }
  });

  it("gives every breathing technique a caution", () => {
    for (const b of BREATHING_TECHNIQUES) expect(b.caution.length, b.id).toBeGreaterThan(20);
  });

  it("makes no cure claims or uncited percentages", () => {
    const text = allText();
    for (const re of BANNED) expect(text, String(re)).not.toMatch(re);
  });

  it("cites https sources", () => {
    expect(MEDITATION_SOURCES.length).toBeGreaterThanOrEqual(2);
    for (const s of MEDITATION_SOURCES) expect(s.url).toMatch(/^https:\/\//);
  });
});
