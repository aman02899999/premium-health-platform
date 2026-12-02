import { describe, expect, it } from "vitest";
import { campaignVariant, variantClickRate } from "./campaign-experiment";

describe("campaign experiments", () => {
  it("normalizes addresses and keeps assignments stable", () => {
    const a = campaignVariant("campaign-1", " Customer@Example.com ");
    expect(campaignVariant("campaign-1", "customer@example.com")).toBe(a);
    expect(campaignVariant("campaign-1", "CUSTOMER@EXAMPLE.COM")).toBe(a);
  });
  it("allocates a large synthetic audience across both variants", () => {
    const addresses = Array.from({length: 1000}, (_, i) => `test-${i}@example.com`);
    const a = addresses.filter(x => campaignVariant("campaign-1", x) === "A").length;
    expect(a).toBeGreaterThan(400);
    expect(a).toBeLessThan(600);
    const first = new Map(addresses.map(x => [x, campaignVariant("campaign-1", x)]));
    expect(addresses.reverse().every(x => first.get(x) === campaignVariant("campaign-1", x))).toBe(true);
  });
  it("does not report a click rate before messages are sent", () => {
    expect(variantClickRate({sent:0, delivered:0, clicked:0, failed:0})).toBeNull();
    expect(variantClickRate({sent:100, delivered:80, clicked:20, failed:20})).toBe(0.2);
  });
});
