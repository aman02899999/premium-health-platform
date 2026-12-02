import { describe, expect, it } from "vitest";
import { heartbeat, operationsPolicy } from "./operations-core";
import { allowed } from "./team-core";
import { sectionsFor } from "./hub";

describe("operations oversight", () => {
  const now = Date.parse("2026-11-29T12:00:00Z");
  it("distinguishes missing, stale, failed and recent scheduler reports", () => {
    expect(heartbeat(undefined,null,now).state).toBe("unknown");
    expect(heartbeat({ok:true},"invalid",now).state).toBe("unknown");
    expect(heartbeat({ok:true},"2026-11-29T11:30:00Z",now).state).toBe("stale");
    expect(heartbeat({ok:false},"2026-11-29T11:55:00Z",now).state).toBe("attention");
    expect(heartbeat({ok:true},"2026-11-29T11:55:00Z",now).state).toBe("recent");
    expect(heartbeat({ok:true},"2026-11-29T12:10:00Z",now).state).toBe("unknown");
  });
  it("reports policy without interpreting missing credentials as verified connectivity", () => {
    expect(operationsPolicy({ANTHROPIC_API_KEY:"test"})).toEqual({customerAi:false,marketingAi:false,dispatchGuard:false,instagram:true,facebook:true,youtube:true});
    expect(operationsPolicy({FACEBOOK_PUBLISHING_PAUSED:"true",DURABLE_PUBLISH_DISPATCH:"true"})).toMatchObject({facebook:false,instagram:true,dispatchGuard:true});
    expect(operationsPolicy({SOCIAL_PUBLISHING_PAUSED:"true"})).toMatchObject({facebook:false,instagram:false,youtube:false});
  });
  it.each(["owner","manager","agent","reviewer"] as const)("restricts oversight and navigation for %s", (role) => {
    const permitted = role === "owner" || role === "manager";
    expect(allowed(role,"/admin/operations")).toBe(permitted);
    expect(sectionsFor(role).flatMap(s=>s.tiles).some(t=>t.id==="operations")).toBe(permitted);
  });
});
