// Cloud Run hands the app requests addressed to its container (0.0.0.0:8080). Redirects after
// sign-in must go to the public site, never to that address (owner, 28 Nov: Safari "restricted
// network port" after every login).
import { beforeEach, describe, expect, it, vi } from "vitest";

const exchange = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { exchangeCodeForSession: exchange } }) }));
vi.mock("@/lib/supabase/config", async (orig) => ({ ...(await orig<typeof import("@/lib/supabase/config")>()), supabaseConfigured: true }));
vi.mock("@/health/lib/supabase/server", () => ({ createClient: async () => ({ auth: { exchangeCodeForSession: exchange } }) }));
vi.mock("@/health/lib/supabase/config", async (orig) => ({ ...(await orig<typeof import("@/health/lib/supabase/config")>()), supabaseConfigured: true }));
vi.mock("@/lib/growth/welcome", () => ({ isFirstSignIn: () => false, welcome: async () => {} }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: () => {} }));

const { GET } = await import("./route");
const { GET: HEALTH_GET } = await import("../../(health)/health/auth/callback/route");
const { SITE_URL } = await import("@/lib/site");
const container = (path: string) => new Request(`https://0.0.0.0:8080${path}`);

describe("sign-in callback redirects to the public site", () => {
  beforeEach(() => exchange.mockReset());

  it("after a good sign-in", async () => {
    exchange.mockResolvedValue({ data: { user: { id: "u" } }, error: null });
    const res = await GET(container("/auth/callback?code=abc&next=/challenge/play"));
    expect(res.headers.get("location")).toBe(`${SITE_URL}/challenge/play`);
  });

  it("after a failed sign-in", async () => {
    exchange.mockResolvedValue({ data: {}, error: { message: "bad code" } });
    const res = await GET(container("/auth/callback?code=x&next=/account"));
    expect(res.headers.get("location")).toBe(`${SITE_URL}/account?error=signin&next=%2Faccount`);
  });

  it("on the health portal callback", async () => {
    exchange.mockResolvedValue({ error: null });
    expect((await HEALTH_GET(container("/health/auth/callback?code=abc&next=/health/account"))).headers.get("location")).toBe(`${SITE_URL}/health/account`);
    expect((await HEALTH_GET(container("/health/auth/callback"))).headers.get("location")).toBe(`${SITE_URL}/health/login?error=signin`);
  });
});
