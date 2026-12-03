/**
 * Admin settings for the Baby & Child Care section (admin → Baby Care). Card text and pictures
 * live in code (src/health/data/baby-care.ts); the admin can hide a card, add a short notice at
 * the top of the section, and name the paediatrician who reviewed it.
 */
export type BabyCareSettings = {
  /** Card numbers (1–48) hidden from the site. */
  hiddenCards: number[];
  /** "Dr Name, MD (Paediatrics)": only once they have reviewed the section and agreed to be named. */
  reviewer: string;
  /** Optional one-line notice shown at the top of the section. Empty = hidden. */
  notice: string;
};

export const DEFAULT_BABY_CARE: BabyCareSettings = { hiddenCards: [], reviewer: "", notice: "" };

/** Tolerates old or hand-edited rows: anything malformed falls back to the default. */
export function readBabyCare(raw: unknown): BabyCareSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof BabyCareSettings, unknown>>;
  const hidden = Array.isArray(r.hiddenCards)
    ? [...new Set(r.hiddenCards.filter((n): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 48))].sort((a, b) => a - b)
    : [];
  return {
    hiddenCards: hidden,
    reviewer: typeof r.reviewer === "string" ? r.reviewer.trim().slice(0, 160) : "",
    notice: typeof r.notice === "string" ? r.notice.trim().slice(0, 280) : "",
  };
}
