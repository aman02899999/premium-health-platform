import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MOVES, MOVE_GROUPS, RFC_ILLUSTRATED, moveDemoSrc, moveImage, type MoveId } from "./moves";
import { EXERCISES } from "./exercises";
import { doseLabel, routineMinutes, ROUTINES } from "./routines";

const ids = Object.keys(MOVES) as MoveId[];

describe("follow-along routines", () => {
  it("have unique slugs", () => {
    expect(new Set(ROUTINES.map((r) => r.slug)).size).toBe(ROUTINES.length);
  });

  it("only use known moves, each with a reps or seconds target", () => {
    for (const r of ROUTINES) {
      expect(r.steps.length, r.slug).toBeGreaterThan(0);
      for (const st of r.steps) {
        expect(MOVES[st.move], `${r.slug}: ${st.move}`).toBeDefined();
        expect(Boolean(st.reps) !== Boolean(st.sec), `${r.slug}: ${st.move}`).toBe(true);
      }
    }
  });

  it("never count a hold in reps", () => {
    const holds: MoveId[] = ["plank", "knee-plank", "side-plank", "wall-sit", "squat-hold", "hollow-hold", "reverse-plank", "glute-bridge-hold", "single-leg-balance", "heel-to-toe-balance"];
    for (const r of ROUTINES) for (const st of r.steps) if (holds.includes(st.move)) expect(st.sec, `${r.slug}: ${st.move}`).toBeTruthy();
  });

  it("make no spot-reduction or fat-burn promises", () => {
    const text = JSON.stringify(ROUTINES.map((r) => [r.title, r.slug]));
    for (const re of [/flat belly/i, /belly fat/i, /arm fat/i, /sculpt/i, /fat.?burn/i, /lose fat/i, /slim/i]) expect(text).not.toMatch(re);
  });

  it("estimate a sensible length", () => {
    for (const r of ROUTINES) {
      const m = routineMinutes(r);
      expect(m, r.slug).toBeGreaterThanOrEqual(3);
      expect(m, r.slug).toBeLessThanOrEqual(75);
    }
    expect(doseLabel({ move: "plank", sec: 30 })).toBe("30 sec");
    expect(doseLabel({ move: "lunge", reps: 12, perSide: true })).toBe("12 reps each side");
  });
});

describe("moves", () => {
  it("have a demo file for every move marked demo, and no orphan files", () => {
    for (const id of ids) {
      const src = moveDemoSrc(id);
      if (src) expect(existsSync(path.join(process.cwd(), "public", src)), id).toBe(true);
    }
    const files = readdirSync(path.join(process.cwd(), "public/demos/exercises")).map((f) => f.replace(/\.webp$/, ""));
    for (const f of files) expect(moveDemoSrc(f as MoveId), `orphan demo ${f}`).toBeTruthy();
  });

  it("use our own illustration first, with a file for each and no orphans", () => {
    expect(RFC_ILLUSTRATED.size).toBeGreaterThanOrEqual(170);
    for (const id of RFC_ILLUSTRATED) {
      expect(MOVES[id], id).toBeDefined();
      const pic = moveImage(id);
      expect(pic?.src).toBe(`/demos/rfc/${id}.webp`);
      expect(pic?.illustration).toBe(true);
      expect(pic?.alt).toMatch(/illustration/);
      expect(existsSync(path.join(process.cwd(), "public", pic!.src)), id).toBe(true);
    }
    const files = readdirSync(path.join(process.cwd(), "public/demos/rfc")).map((f) => f.replace(/\.webp$/, ""));
    for (const f of files) expect(RFC_ILLUSTRATED.has(f as MoveId), `orphan illustration ${f}`).toBe(true);
  });

  it("sit in exactly one move-library section each", () => {
    const seen = MOVE_GROUPS.flatMap((g) => g.ids);
    expect(new Set(seen).size).toBe(seen.length);
    expect(new Set(seen)).toEqual(new Set(ids));
    for (const g of MOVE_GROUPS) expect(g.ids.length, g.title).toBeGreaterThan(0);
  });

  it("link only to exercise guides that exist", () => {
    const slugs = new Set(EXERCISES.map((e) => e.slug));
    for (const id of ids) {
      const g = (MOVES[id] as { guide?: string }).guide;
      if (g) expect(slugs.has(g), `${id} → ${g}`).toBe(true);
    }
  });

  it("have a form cue", () => {
    for (const id of ids) expect(MOVES[id].cue.length, id).toBeGreaterThan(25);
  });
});
