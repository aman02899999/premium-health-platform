import { describe, expect, it } from "vitest";
import { CERT_SIZE, medalFor } from "./certificate-art";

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
});
