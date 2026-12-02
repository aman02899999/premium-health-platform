import { describe, expect, it } from "vitest";
import { ffmi, bulkCut } from "./calculators";

describe("ffmi", () => {
  it("computes lean mass, FFMI and height-normalised FFMI", () => {
    // 80 kg, 15% fat, 180 cm -> lean 68 kg, FFMI 68/3.24 = 20.99, normalised + 6.1*(1.8-1.8) = 20.99
    const r = ffmi("male", 80, 180, 15);
    expect(r.leanMass).toBe(68);
    expect(r.ffmi).toBe(21);
    expect(r.normalized).toBe(21);
    expect(r.category).toBe("Above average");
  });
  it("adjusts for height", () => {
    const r = ffmi("male", 70, 170, 15); // lean 59.5, FFMI 20.59, norm +6.1*0.1 = 21.2
    expect(r.normalized).toBe(21.2);
  });
  it("uses female bands", () => {
    expect(ffmi("female", 60, 160, 25).category).toBe("Above average"); // 45/2.56=17.6
  });
});

describe("bulkCut", () => {
  it("builds bulk, cut and reverse-diet targets from maintenance", () => {
    const r = bulkCut(2500);
    expect(r.leanBulk).toBe(2750);
    expect(r.cut).toBe(2000);
    expect(r.aggressiveCut).toBe(1875);
    expect(r.reverse.map((s) => s.calories)).toEqual([2100, 2200, 2300, 2400, 2500]);
  });
  it("never sets a cut below 1,200 kcal", () => {
    expect(bulkCut(1400).aggressiveCut).toBe(1200);
    expect(bulkCut(1400).cut).toBe(1200);
  });
});
