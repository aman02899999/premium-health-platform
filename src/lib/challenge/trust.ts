// What makes a certificate worth trusting: the real pass rate and an easy way to show it on
// LinkedIn. Pure, no I/O.
import { levelName, monthLabel, type LevelId } from "./levels";

/** Below this many players a percentage says nothing (1 of 1 = "100%"), so it stays hidden. */
export const MIN_PLAYERS_FOR_RATE = 10;

export type PassStats = { players: number; passed: number };

export function passRateLine(level: LevelId, month: string, s: PassStats): string | null {
  if (s.players < MIN_PLAYERS_FOR_RATE) return null;
  const pct = Math.round((s.passed / s.players) * 100);
  return `${pct}% of players passed the ${levelName(level)} level in ${monthLabel(month)} (${s.passed} of ${s.players}).`;
}

/** LinkedIn's "Add licence or certification" form, filled in. */
export function linkedInAddUrl(cert: { code: string; level: LevelId; issuedAt: string }, siteUrl: string): string {
  const india = new Date(new Date(cert.issuedAt).getTime() + 5.5 * 3_600_000);
  const q = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `Royal Knowledge Challenge: ${levelName(cert.level)} level`,
    organizationName: "Royal Fitness Club",
    issueYear: String(india.getUTCFullYear()),
    issueMonth: String(india.getUTCMonth() + 1),
    certId: cert.code,
    certUrl: `${siteUrl}/challenge/certificate/${cert.code}`,
  });
  return `https://www.linkedin.com/profile/add?${q}`;
}

/** Admin-entered facts about who stands behind the certificate (Admin → Business). */
export type ChallengeTrust = { reviewer: string; perk: string };
export type IssuerFacts = { credentials: string | null; reviewer: string | null; perk: string | null };

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 200) : null);

/** What the verify page may show about the issuer. Empty fields stay hidden. */
export function issuerFacts(business: { founderCredentials?: string }, trust: Partial<ChallengeTrust> | undefined): IssuerFacts {
  return { credentials: text(business.founderCredentials), reviewer: text(trust?.reviewer), perk: text(trust?.perk) };
}
