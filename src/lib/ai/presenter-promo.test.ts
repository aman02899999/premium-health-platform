import { describe, expect, it } from "vitest";
import { presenterClipPrompt, presenterPromo, presenterStillPrompt, sceneProblems } from "./presenter-promo";

describe("presenter promo", () => {
  const p = presenterPromo("challenge");

  it("has five spoken scenes that pass the house checks", () => {
    expect(p.scenes).toHaveLength(5);
    expect(p.scenes.flatMap(sceneProblems)).toEqual([]);
  });

  it("states only the real prize worth", () => {
    expect(p.scenes.map((s) => s.line).join(" ")).toContain("पाँच हज़ार रुपये");
  });

  it("puts the exact line in the clip prompt and keeps music out", () => {
    const prompt = presenterClipPrompt(p, p.scenes[0]);
    expect(prompt).toContain(`"${p.scenes[0].line}"`);
    expect(prompt).toContain("no music");
    expect(prompt).toContain("does not resemble any real person");
  });

  it("keeps the still silent-faced and text-free", () => {
    expect(presenterStillPrompt(p, p.scenes[1])).toMatch(/Mouth closed.*No text/);
  });

  it("flags digits, urgency and long lines", () => {
    expect(sceneProblems({ id: "x", shot: "", line: "सिर्फ आज 5000 रुपये" })).toHaveLength(1);
    expect(sceneProblems({ id: "y", shot: "", line: "अ".repeat(120) })[0]).toMatch(/max/);
  });

  it("offers a 25-year-old woman on green screen with two extra looks", () => {
    const f = presenterPromo("challenge-f");
    expect(f.presenter).toMatch(/woman about 25/);
    expect(f.setting).toMatch(/chroma-key green/);
    expect(f.looks).toHaveLength(2);
    expect(f.scenes.flatMap(sceneProblems)).toEqual([]);
  });

  it("falls back to the challenge promo for unknown ids", () => {
    expect(presenterPromo("nope").id).toBe("challenge");
  });
});
