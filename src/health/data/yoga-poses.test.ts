import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { YOGA_POSES, YOGA_POSE_SOURCES, getPose } from "./yoga-poses";
import { POSE_MEDIA, RFC_POSE_ILLUSTRATIONS, poseMedia } from "./yoga-pose-media";
import { MOVES, moveImage, poseHref, type Move, type MoveId } from "@/lib/fitness/moves";

// Health-content rules: no cure, gland, organ or hormone claims; no made-up numbers.
const BANNED = [/\bcures?\b/i, /\bheal(s|ing)?\b/i, /guarantee/i, /detox/i, /thyroid/i, /kundalini/i, /chakra\b/i, /hormon/i, /\bliver\b/i, /kidney/i, /ovar/i, /pituitary/i, /\d+\s?%/, /proven/i];

describe("yoga pose library", () => {
  it("has 60 poses with unique, URL-safe slugs", () => {
    expect(YOGA_POSES).toHaveLength(60);
    const slugs = YOGA_POSES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("gives every pose steps, an easier option and a safety note", () => {
    for (const p of YOGA_POSES) {
      expect(p.steps.length, p.slug).toBeGreaterThanOrEqual(4);
      expect(p.works.length, p.slug).toBeGreaterThanOrEqual(3);
      expect(p.easier.length, p.slug).toBeGreaterThan(10);
      expect(p.caution.length, p.slug).toBeGreaterThan(20);
      expect(p.devanagari, p.slug).toMatch(/[ऀ-ॿ]/);
    }
  });

  it("makes no medical claims", () => {
    const text = JSON.stringify(YOGA_POSES.map(({ works, steps, easier, caution }) => ({ works, steps, easier, caution })));
    for (const re of BANNED) expect(text, String(re)).not.toMatch(re);
  });

  it("cites https sources", () => {
    expect(YOGA_POSE_SOURCES.length).toBeGreaterThanOrEqual(2);
    for (const s of YOGA_POSE_SOURCES) expect(s.url).toMatch(/^https:\/\//);
  });
});

describe("pose photos and demos", () => {
  it("only maps pictures to real poses, and every file exists", () => {
    for (const [slug, m] of Object.entries(POSE_MEDIA)) {
      expect(getPose(slug), slug).toBeDefined();
      expect(existsSync(path.join(process.cwd(), "public", m.src)), m.src).toBe(true);
      expect(m.alt.length, slug).toBeGreaterThan(10);
    }
  });

  it("credits every photo with a creator, licence link and source link", () => {
    for (const [slug, m] of Object.entries(POSE_MEDIA)) {
      if (m.kind !== "photo") continue;
      expect(m.creator.length, slug).toBeGreaterThan(1);
      expect(m.licenseUrl, slug).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      expect(m.sourceUrl, slug).toMatch(/^https:\/\//);
    }
  });
});

describe("pose illustrations", () => {
  it("map to real poses, have a file each, no orphans, and win over photos", () => {
    const slugs = Object.keys(RFC_POSE_ILLUSTRATIONS);
    expect(slugs.length).toBeGreaterThanOrEqual(20);
    for (const slug of slugs) {
      const m = RFC_POSE_ILLUSTRATIONS[slug];
      expect(getPose(slug), slug).toBeDefined();
      expect(m.kind).toBe("illustration");
      expect(m.alt).toMatch(/^AI illustration: /);
      expect(existsSync(path.join(process.cwd(), "public", m.src)), m.src).toBe(true);
      expect(poseMedia(slug)).toBe(m);
    }
    const files = readdirSync(path.join(process.cwd(), "public/yoga/rfc")).map((f) => f.replace(/\.webp$/, ""));
    for (const f of files) expect(slugs, `orphan pose illustration ${f}`).toContain(f);
  });
});

describe("yoga moves in workouts", () => {
  const entries = Object.entries(MOVES) as [MoveId, Move][];

  it("point at poses that exist", () => {
    for (const [id, m] of entries) {
      if (m.pose) {
        expect(m.yoga, id).toBe(true);
        expect(getPose(m.pose), `${id} → ${m.pose}`).toBeDefined();
        expect(poseHref(m)).toBe(`/health/yoga/poses/${m.pose}`);
      }
    }
  });

  it("show the pose picture when the move has no demo of its own", () => {
    expect(moveImage("downward-dog")?.src).toBe("/demos/rfc/downward-dog.webp");
    expect(moveImage("squat")?.src).toBe("/demos/rfc/squat.webp");
    expect(moveImage("pigeon-pose")?.illustration).toBe(true);
  });
});
