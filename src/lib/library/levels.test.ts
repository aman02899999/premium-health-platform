import { describe, expect, it } from "vitest";
import { BOOKS, TIERS, type Tier } from "./catalog";
import { FLAGSHIP_BOOKS } from "./flagship";
import { LEVELS, levelOf } from "./levels";

describe("library levels", () => {
  it("maps every tier to exactly one of Basic, Advanced, Premium", () => {
    for (const t of Object.keys(TIERS) as Tier[]) expect(Object.keys(LEVELS)).toContain(levelOf(t));
  });
  it("puts short guides in Basic and full manuals in Advanced", () => {
    expect(levelOf("essential")).toBe("basic");
    expect(levelOf("core")).toBe("basic");
    expect(levelOf("signature")).toBe("advanced");
    expect(levelOf("flagship")).toBe("advanced");
    expect(levelOf("professional")).toBe("advanced");
  });
  it("puts every ₹999 programme in Premium, the ₹499 home programme in Advanced, and no library volume in Premium", () => {
    for (const b of FLAGSHIP_BOOKS) expect(levelOf(b.tier)).toBe(b.price >= 999 ? "premium" : "advanced");
    for (const b of BOOKS) expect(levelOf(b.tier)).not.toBe("premium");
  });
  it("orders price ranges so Basic < Advanced < Premium", () => {
    const max = (l: string) => Math.max(...[...BOOKS, ...FLAGSHIP_BOOKS].filter((b) => levelOf(b.tier) === l).map((b) => b.price));
    const min = (l: string) => Math.min(...[...BOOKS, ...FLAGSHIP_BOOKS].filter((b) => levelOf(b.tier) === l).map((b) => b.price));
    expect(max("basic")).toBeLessThan(min("advanced"));
    expect(max("advanced")).toBeLessThan(min("premium"));
  });
});
