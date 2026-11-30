import { describe, it, expect, vi } from "vitest";
import { openFDAProvider } from "./provider";

describe("openfda provider", () => {
  it("has correct metadata", () => {
    expect(openFDAProvider.name).toBe("openfda");
    expect(openFDAProvider.status).toBe("AVAILABLE");
    expect(openFDAProvider.config.requiresKey).toBe(false);
  });

  it("search returns structure even on failure", async () => {
    const mock = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Simulated network failure"));
    try {
      const res = await openFDAProvider.search({ query: "nonexistentdrugxyz123", limit: 1 });
      expect(res.data).toEqual([]);
      expect(res.live).toBe(false);
      expect(mock).toHaveBeenCalled();
    } finally {
      mock.mockRestore();
    }
  });
});
