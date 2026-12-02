export const MAX_CAMPAIGN_SPEND_PAISE = 100_000_000;
export type SpendParse = { ok: true; paise: number | null } | { ok: false; error: string };

/** Accept decimal rupee strings only; null explicitly clears the recorded amount.
 * Blank, missing, negative, exponential and fractional-paise values are rejected.
 * The limit is an administrative guardrail of INR 10 lakh per campaign.
 */
export function parseCampaignSpend(value: unknown): SpendParse {
  if (value === null) return { ok: true, paise: null };
  const error = "Enter a rupee amount from 0 to 1000000 with at most two decimal places, or explicitly clear it.";
  if (typeof value !== "string" || value.length > 32) return { ok: false, error };
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return { ok: false, error };
  const paise = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return paise <= MAX_CAMPAIGN_SPEND_PAISE ? { ok: true, paise } : { ok: false, error };
}
