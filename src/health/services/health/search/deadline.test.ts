import { afterEach, describe, expect, it, vi } from "vitest";
import { unifiedHealthSearch } from "./index";

vi.mock("../registry", async () => {
  const { ayurvedaProvider } = await import("../providers/ayurveda/provider");
  return {
    enabledProviders: () => [
      ayurvedaProvider,
      {
        name: "slow-provider",
        displayName: "Slow provider",
        capabilities: { search: true },
        config: { timeoutMs: 3500 },
        search: () => new Promise(() => {}),
      },
    ],
  };
});

afterEach(() => vi.useRealTimers());

describe("health search deadline", () => {
  it("retains available results and marks the response incomplete when a provider stalls", async () => {
    vi.useFakeTimers();
    const pending = unifiedHealthSearch({ query: "ashwagandha", limit: 3 });
    await vi.advanceTimersByTimeAsync(3500);
    const result = await pending;
    expect(result.incomplete).toBe(true);
    expect(result.categories.ayurveda?.length).toBeGreaterThan(0);
    expect(result.sources).toContain("Ayurveda (Traditional)");
  });
});
