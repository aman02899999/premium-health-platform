export type CampaignEfficiencyInput = {
  spendPaise: number | null;
  influencedRevenuePaise: number;
  matchedBuyerAddresses: number;
  sentMessages: number;
};
export type CampaignEfficiency = {
  costPerMatchedBuyerPaise: number | null;
  costPerSentMessagePaise: number | null;
  influencedRevenueToSpend: number | null;
};
const nonnegativeInteger = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** Descriptive efficiency, not incremental ROI or new-customer acquisition cost.
 * Missing spend is unknown, never free. Revenue can overlap between campaigns.
 */
export function campaignEfficiency(input: CampaignEfficiencyInput): CampaignEfficiency {
  const { spendPaise, influencedRevenuePaise, matchedBuyerAddresses, sentMessages } = input;
  const known = spendPaise !== null && nonnegativeInteger(spendPaise);
  return {
    costPerMatchedBuyerPaise: known && nonnegativeInteger(matchedBuyerAddresses) && matchedBuyerAddresses > 0 ? Math.round(spendPaise! / matchedBuyerAddresses) : null,
    costPerSentMessagePaise: known && nonnegativeInteger(sentMessages) && sentMessages > 0 ? Math.round(spendPaise! / sentMessages) : null,
    influencedRevenueToSpend: known && spendPaise! > 0 && nonnegativeInteger(influencedRevenuePaise) ? influencedRevenuePaise / spendPaise! : null,
  };
}
