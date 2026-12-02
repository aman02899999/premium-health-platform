import { describe, expect, it } from "vitest";
import { campaignEfficiency } from "./campaign-efficiency";

const base = { spendPaise: 200000, influencedRevenuePaise: 4400000, matchedBuyerAddresses: 20, sentMessages: 500 };
describe("campaign efficiency", () => {
  it("calculates descriptive cost and revenue ratios in paise", () => {
    expect(campaignEfficiency(base)).toEqual({ costPerMatchedBuyerPaise:10000, costPerSentMessagePaise:400, influencedRevenueToSpend:22 });
  });
  it("does not interpret unknown or invalid spend as free", () => {
    for (const spendPaise of [null, -1, NaN, Infinity, 0.5]) {
      expect(campaignEfficiency({...base,spendPaise})).toEqual({costPerMatchedBuyerPaise:null,costPerSentMessagePaise:null,influencedRevenueToSpend:null});
    }
  });
  it("distinguishes confirmed zero spend from missing spend", () => {
    expect(campaignEfficiency({...base,spendPaise:0})).toEqual({costPerMatchedBuyerPaise:0,costPerSentMessagePaise:0,influencedRevenueToSpend:null});
  });
  it("avoids undefined ratios for empty audiences", () => {
    expect(campaignEfficiency({...base,matchedBuyerAddresses:0,sentMessages:0})).toEqual({costPerMatchedBuyerPaise:null,costPerSentMessagePaise:null,influencedRevenueToSpend:22});
  });
  it("rejects negative or fractional count and revenue inputs", () => {
    expect(campaignEfficiency({...base,matchedBuyerAddresses:-1,sentMessages:0.5,influencedRevenuePaise:-1})).toEqual({costPerMatchedBuyerPaise:null,costPerSentMessagePaise:null,influencedRevenueToSpend:null});
  });
});
