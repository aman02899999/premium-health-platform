import { describe, expect, it } from "vitest";
import { MIN_PLAYERS_FOR_RATE, linkedInAddUrl, passRateLine, issuerFacts } from "./trust";

describe("pass rate line", () => {
  it("stays hidden until enough people have played", () => {
    expect(passRateLine("advance", "2026-12", { players: MIN_PLAYERS_FOR_RATE - 1, passed: 1 })).toBeNull();
  });
  it("shows the whole-percent pass rate with the counts", () => {
    expect(passRateLine("advance", "2026-12", { players: 40, passed: 7 })).toBe("18% of players passed the Advance level in December 2026 (7 of 40).");
  });
  it("shows a 0% rate honestly", () => {
    expect(passRateLine("beginner", "2026-12", { players: 12, passed: 0 })).toBe("0% of players passed the Beginner level in December 2026 (0 of 12).");
  });
});

describe("LinkedIn add-to-profile link", () => {
  const u = new URL(linkedInAddUrl({ code: "RFC-1A2B3C4D", level: "intermediate", issuedAt: "2026-12-14T10:00:00.000Z" }, "https://www.royalfitnesclub.in"));
  it("opens LinkedIn's add certification form", () => {
    expect(u.origin + u.pathname).toBe("https://www.linkedin.com/profile/add");
    expect(u.searchParams.get("startTask")).toBe("CERTIFICATION_NAME");
  });
  it("fills the name, issuer, date, id and verify URL", () => {
    expect(u.searchParams.get("name")).toBe("Royal Knowledge Challenge: Intermediate level");
    expect(u.searchParams.get("organizationName")).toBe("Royal Fitness Club");
    expect(u.searchParams.get("issueYear")).toBe("2026");
    expect(u.searchParams.get("issueMonth")).toBe("12");
    expect(u.searchParams.get("certId")).toBe("RFC-1A2B3C4D");
    expect(u.searchParams.get("certUrl")).toBe("https://www.royalfitnesclub.in/challenge/certificate/RFC-1A2B3C4D");
  });
  it("uses the India date for the issue month", () => {
    const late = new URL(linkedInAddUrl({ code: "RFC-1A2B3C4D", level: "beginner", issuedAt: "2026-11-30T20:00:00.000Z" }, "https://x.in"));
    expect(late.searchParams.get("issueMonth")).toBe("12");
  });
});

describe("issuerFacts", () => {
  it("hides everything when nothing is filled in", () => {
    expect(issuerFacts({ founderCredentials: "" }, { reviewer: "", perk: "  " })).toEqual({ credentials: null, reviewer: null, perk: null });
    expect(issuerFacts({}, undefined)).toEqual({ credentials: null, reviewer: null, perk: null });
  });
  it("trims text fields and caps them at 200 characters", () => {
    const f = issuerFacts({ founderCredentials: "  K11 certified trainer  " }, { reviewer: " Dr X ", perk: "x".repeat(300) });
    expect(f.credentials).toBe("K11 certified trainer");
    expect(f.reviewer).toBe("Dr X");
    expect(f.perk).toHaveLength(200);
  });
});
