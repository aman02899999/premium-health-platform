import { describe, expect, it } from "vitest";
import { parseCampaignSpend } from "./campaign-spend";

describe("campaign spend validation", () => {
  it("converts decimal rupees to integer paise", () => {
    for (const [input, paise] of [["2500.50",250050],["0.01",1],["0.1",10],["1000000.00",100000000],[" 42 ",4200]] as const) {
      expect(parseCampaignSpend(input)).toEqual({ok:true,paise});
    }
  });
  it("distinguishes unknown spend from zero", () => {
    expect(parseCampaignSpend(null)).toEqual({ok:true,paise:null});
    expect(parseCampaignSpend("0")).toEqual({ok:true,paise:0});
  });
  it("rejects invalid or out-of-range amounts", () => {
    for (const value of [undefined,""," ",-1,0,NaN,Infinity,{},[],"-1","1e3","1.001","1000000.01","1,000","₹100","0x10","1.","+1","9".repeat(100)]) {
      expect(parseCampaignSpend(value).ok).toBe(false);
    }
  });
});
