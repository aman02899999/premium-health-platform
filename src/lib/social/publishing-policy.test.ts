import { describe, expect, it } from "vitest";
import { socialPublishingPaused } from "./publishing-policy";

describe("social publishing emergency pause", () => {
  it("pauses only on explicit true", () => {
    expect(socialPublishingPaused({ SOCIAL_PUBLISHING_PAUSED: "true" })).toBe(true);
  });
  it.each([undefined, "", "false", "TRUE", "1"])("preserves existing behavior for %s", (value) => {
    expect(socialPublishingPaused({ SOCIAL_PUBLISHING_PAUSED: value })).toBe(false);
  });
});
