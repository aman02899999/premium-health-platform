import type { Arm } from "./experiment-evaluation";

export const FOLLOW_UP_DAYS = 7;
const FOLLOW_UP_MS = FOLLOW_UP_DAYS * 86_400_000;
export type Observation = { address: string; variant: "A" | "B"; status: "pending" | "sent" | "failed" | "cancelled"; sentAt: string | null; firstClickAt: string | null };
export type ObservationResult = { ready: boolean; reason: string; a: Arm; b: Arm };

/** Only a prospectively planned, sealed, one-off cohort can be evaluated.
 * The snapshot must contain every queued address, including failures and cancellations.
 * Fail closed rather than silently excluding unsuccessful sends after assignment.
 */
export function observeExperiment(rows: Observation[], options: { planned: boolean; sealed: boolean; recurring: boolean; expectedRecipients: number; now: Date }): ObservationResult {
  const a: Arm = { recipients: 0, clicked: 0 }, b: Arm = { recipients: 0, clicked: 0 };
  const stop = (reason: string): ObservationResult => ({ ready: false, reason, a: {recipients:0,clicked:0}, b: {recipients:0,clicked:0} });
  if (!options.planned || !options.sealed || options.recurring) return stop("A planned and sealed one-off cohort is required");
  if (!Number.isSafeInteger(options.expectedRecipients) || options.expectedRecipients <= 0 || rows.length !== options.expectedRecipients) return stop("Cohort count does not match sealed plan");
  const now = options.now.getTime();
  if (!Number.isFinite(now)) return stop("Invalid evaluation time");
  const seen = new Set<string>();
  for (const row of rows) {
    const address = row.address.trim().toLowerCase();
    if (!address || seen.has(address) || (row.variant !== "A" && row.variant !== "B")) return stop("Recipient cohort is not unique and disjoint");
    seen.add(address);
    if (row.status !== "sent" || !row.sentAt) return stop("Not all assigned messages have a recorded send");
    const sent = Date.parse(row.sentAt);
    if (!Number.isFinite(sent) || sent + FOLLOW_UP_MS > now) return stop("Seven-day follow-up is not complete");
    const clicked = row.firstClickAt === null ? null : Date.parse(row.firstClickAt);
    if (clicked !== null && (!Number.isFinite(clicked) || clicked < sent || clicked > now)) return stop("Invalid click timestamp");
    const arm = row.variant === "A" ? a : b;
    arm.recipients++;
    if (clicked !== null && clicked <= sent + FOLLOW_UP_MS) arm.clicked++;
  }
  return { ready: true, reason: "Fixed follow-up complete", a, b };
}
