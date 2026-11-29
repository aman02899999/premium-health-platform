import { describe, expect, it } from "vitest";
import { CERT_SIZE, LEVEL_TOPICS, medalFor, timeTaken } from "./certificate-art";
import { LEVELS } from "./levels";

describe("certificate artwork", () => {
  it("is A4 landscape", () => {
    expect(CERT_SIZE.width / CERT_SIZE.height).toBeCloseTo(297 / 210, 2);
  });

  it("puts the right medal on the seal", () => {
    expect(medalFor(19).label).toBe("GOLD");
    expect(medalFor(18).label).toBe("GOLD");
    expect(medalFor(17).label).toBe("SILVER");
    expect(medalFor(16).label).toBe("SILVER");
    expect(medalFor(14).label).toBe("BRONZE");
  });

  it("formats the time taken and hides a missing one", () => {
    expect(timeTaken(252_000)).toBe("4 min 12 s");
    expect(timeTaken(45_400)).toBe("45 s");
    expect(timeTaken(null)).toBeNull();
    expect(timeTaken(0)).toBeNull();
  });

  it("lists the same topics as the level cards", () => {
    for (const l of LEVELS) for (const t of LEVEL_TOPICS[l.id]) expect(l.blurb.toLowerCase()).toContain(t.toLowerCase());
  });
});
