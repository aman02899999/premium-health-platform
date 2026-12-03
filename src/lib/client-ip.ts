/**
 * The visitor's IP address, for rate limits and the Meta Conversions API.
 *
 * Google's front end (Cloud Run) and Vercel both ADD the real address to the end of
 * X-Forwarded-For. Anything before it is whatever the visitor typed, so the leftmost entry
 * can be faked: rotating it used to dodge every form's rate limit. Count trusted proxies from
 * the right instead. One hop (the default) fits Cloud Run's custom domain and Vercel; set
 * TRUSTED_PROXY_HOPS if a load balancer or CDN is ever put in front.
 */
export function clientIp(req: Request, env: Record<string, string | undefined> = process.env): string {
  const parts = (req.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length) {
    const n = Number.parseInt(env.TRUSTED_PROXY_HOPS ?? "", 10);
    const hops = Number.isFinite(n) && n >= 1 ? n : 1;
    return parts[Math.max(0, parts.length - hops)];
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
