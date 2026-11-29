import { describe, expect, it, vi } from "vitest";
import { PORTAL_BOOT, shouldShowPortal } from "./portal";

describe("homepage discovery portal", () => {
  it.each([["", false], ["?utm_source=instagram", false], ["?portal=0", false], ["?portal=1", true], ["?portal=1&portal=0", false], ["?portal=10", false]])("handles %s", (search, expected) => {
    expect(shouldShowPortal(search)).toBe(expected);
    const setAttribute = vi.fn();
    new Function("location", "document", PORTAL_BOOT)({ search }, { documentElement: { setAttribute } });
    expect(setAttribute).toHaveBeenCalledTimes(expected ? 1 : 0);
    if (expected) expect(setAttribute).toHaveBeenCalledWith("data-portal", "show");
  });
});
