/**
 * Only same-site relative redirects after sign-in. The URL parser drops tabs and newlines
 * and treats "\" like "/", so "/\t/evil.example" would turn into "//evil.example" and leave
 * the site: refuse control characters and backslashes outright, then check that the path
 * still resolves to this origin.
 */
export function safeNextPath(next: string | null | undefined, fallback: string): string {
  if (!next || !next.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  const base = "https://same-origin.invalid";
  try {
    const u = new URL(next, base);
    return u.origin === base ? u.pathname + u.search + u.hash : fallback;
  } catch {
    return fallback;
  }
}
