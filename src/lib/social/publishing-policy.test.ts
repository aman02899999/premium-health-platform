import { describe, expect, it } from "vitest";
import { socialPublishingPaused, platformPublishingAllowed, publishingAuthorizationFailed } from "./publishing-policy";

describe("social publishing emergency pause", () => {
  it("pauses only on explicit true", () => {
    expect(socialPublishingPaused({ SOCIAL_PUBLISHING_PAUSED: "true" })).toBe(true);
  });
  it.each([undefined, "", "false", "TRUE", "1"])("preserves existing behavior for %s", (value) => {
    expect(socialPublishingPaused({ SOCIAL_PUBLISHING_PAUSED: value })).toBe(false);
  });
});

describe("platform publishing isolation", () => {
  it("pauses Facebook independently from Instagram", () => {
    expect(platformPublishingAllowed("facebook", { FACEBOOK_PUBLISHING_PAUSED: "true" })).toBe(false);
    expect(platformPublishingAllowed("instagram", { FACEBOOK_PUBLISHING_PAUSED: "true" })).toBe(true);
  });
  it("pauses Instagram independently from Facebook", () => {
    expect(platformPublishingAllowed("instagram", { INSTAGRAM_PUBLISHING_PAUSED: "true" })).toBe(false);
    expect(platformPublishingAllowed("facebook", { INSTAGRAM_PUBLISHING_PAUSED: "true" })).toBe(true);
  });
  it("honors the global pause for both", () => {
    for (const p of ["facebook", "instagram"] as const) expect(platformPublishingAllowed(p, { SOCIAL_PUBLISHING_PAUSED: "true" })).toBe(false);
  });
  it.each(["Invalid OAuth access token", "(#200) Permissions error", "HTTP 403", "Token has expired", "Unauthorized"])("recognizes authorization failure: %s", (error) => {
    expect(publishingAuthorizationFailed(error)).toBe(true);
  });
  it.each(["Video file could not be processed", "(#100) Invalid video", "HTTP 503", "Rate limit exceeded"])("does not misclassify media or transient failures: %s", (error) => {
    expect(publishingAuthorizationFailed(error)).toBe(false);
  });
});
