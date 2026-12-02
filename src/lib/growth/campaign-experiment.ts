import { createHash } from "node:crypto";

export type Variant = "A" | "B";

/** Stable assignment for an experiment and normalized delivery address.
 * Independent of recipient ordering, retries and recurring run dates.
 */
export function campaignVariant(experimentId: string, address: string): Variant {
  const hash = createHash("sha256").update(JSON.stringify([experimentId, address.trim().toLowerCase()])).digest();
  return hash.readUInt32BE(0) < 0x80000000 ? "A" : "B";
}

export type VariantCounts = { sent: number; delivered: number; clicked: number; failed: number };

/** Click rate uses sent messages as denominator, including delivery failures.
 * No automatic winner: these descriptive rates are not a significance test.
 */
export function variantClickRate(counts: VariantCounts): number | null {
  return counts.sent > 0 ? counts.clicked / counts.sent : null;
}
