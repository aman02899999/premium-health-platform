import { describe, expect, it } from "vitest";
import { clientIp } from "./client-ip";

const req = (headers: Record<string, string>) => new Request("https://www.royalfitnesclub.in/api/leads", { method: "POST", headers });

describe("clientIp", () => {
  it("uses the address Google's front end appended, not one the visitor wrote", () => {
    // A visitor sends "X-Forwarded-For: 1.2.3.4"; Google adds the real address after it.
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }))).toBe("203.0.113.9");
  });

  it("can't be dodged by rotating a fake address in front", () => {
    const a = clientIp(req({ "x-forwarded-for": "10.0.0.1, 203.0.113.9" }));
    const b = clientIp(req({ "x-forwarded-for": "10.0.0.2, 203.0.113.9" }));
    expect(a).toBe(b);
  });

  it("returns the only address when there is one", () => {
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.9" }))).toBe("203.0.113.9");
  });

  it("skips extra trusted hops when TRUSTED_PROXY_HOPS says there are more proxies", () => {
    const r = req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9, 35.191.0.1" });
    expect(clientIp(r, { TRUSTED_PROXY_HOPS: "2" })).toBe("203.0.113.9");
  });

  it("falls back to the leftmost entry when the chain is shorter than the hop count", () => {
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.9" }), { TRUSTED_PROXY_HOPS: "3" })).toBe("203.0.113.9");
  });

  it("ignores a bad hop setting", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }), { TRUSTED_PROXY_HOPS: "abc" })).toBe("203.0.113.9");
  });

  it("uses x-real-ip, then 'unknown', when there is no forwarded header", () => {
    expect(clientIp(req({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(clientIp(req({}))).toBe("unknown");
  });

  it("ignores empty entries", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9, " }))).toBe("203.0.113.9");
  });
});
