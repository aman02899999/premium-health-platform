import { describe, expect, it } from "vitest";
import { paidMarketingAiProvider } from "./marketing-ai-policy";

describe("paid marketing inference", () => {
  it.each([undefined, "", "false", "TRUE", "1"])("blocks provider calls with opt-in %s", (value) => {
    expect(paidMarketingAiProvider({ ALLOW_PAID_MARKETING_AI: value, K_SERVICE: "test", ANTHROPIC_API_KEY: "test" })).toBeNull();
  });
  it("uses explicit commercial permission with credentials", () => {
    expect(paidMarketingAiProvider({ ALLOW_PAID_MARKETING_AI: "true", ANTHROPIC_API_KEY: "test" })).toBe("commercial");
  });
  it("allows explicit cloud inference only on the configured host", () => {
    expect(paidMarketingAiProvider({ ALLOW_PAID_MARKETING_AI: "true", K_SERVICE: "test" })).toBe("vertex");
    expect(paidMarketingAiProvider({ ALLOW_PAID_MARKETING_AI: "true", K_SERVICE: "test", VERTEX_AI: "off" })).toBeNull();
    expect(paidMarketingAiProvider({ ALLOW_PAID_MARKETING_AI: "true" })).toBeNull();
  });
});
