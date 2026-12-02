import { describe, expect, it } from "vitest";
import { paidCustomerAiAllowed } from "./customer-ai-policy";

describe("paid customer inference", () => {
  it.each([undefined, "false", "1", "TRUE", ""])("denies opt-in value %s", (value) => {
    expect(paidCustomerAiAllowed({ ALLOW_PAID_CUSTOMER_AI: value, ANTHROPIC_API_KEY: "test-key" })).toBe(false);
  });
  it.each([undefined, "", "  "])("denies missing or blank key %s", (key) => {
    expect(paidCustomerAiAllowed({ ALLOW_PAID_CUSTOMER_AI: "true", ANTHROPIC_API_KEY: key })).toBe(false);
  });
  it("allows only explicit opt-in with a key", () => {
    expect(paidCustomerAiAllowed({ ALLOW_PAID_CUSTOMER_AI: "true", ANTHROPIC_API_KEY: "test-key" })).toBe(true);
  });
});
