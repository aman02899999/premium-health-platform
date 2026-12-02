import { describe, it, expect, vi } from "vitest";
import { unifiedHealthSearch } from "./index";

// Keep local retrieval real, but isolate external provider availability from CI.
vi.mock("../registry", async () => {
  const { ayurvedaProvider } = await import("../providers/ayurveda/provider");
  return { enabledProviders: () => [ayurvedaProvider], listProviders: () => [ayurvedaProvider] };
});

describe("unified health search", () => {
  it("returns categorized results for diabetes", async () => {
    const res = await unifiedHealthSearch({ query: "diabetes", limit: 2 });
    expect(res.query).toBe("diabetes");
    expect(res.total).toBeGreaterThanOrEqual(0);
    expect(res).toHaveProperty("categories");
    expect(res).toHaveProperty("sources");
  });

  it("handles ashwagandha query", async () => {
    const res = await unifiedHealthSearch({ query: "ashwagandha", limit: 2 });
    expect(res.query).toBe("ashwagandha");
    expect(res.categories.ayurveda).toBeDefined();
  });
});
