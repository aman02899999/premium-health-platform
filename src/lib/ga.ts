/**
 * Google Analytics 4 for the whole site: gym pages, the health portal and the Hindi pages (property 559893674, web stream "My website").
 * Its main job is to show which links bring visitors, using their UTM tags: the Google Business
 * Profile website button (utm_campaign=gbp-listing), the weekly profile posts (gbp-weekly) and
 * Instagram.
 *
 * A measurement ID is public by design (it ships in every page), so the fallback is safe to commit.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-KHL1G8CN5W";

/**
 * Owner, coach and member-only areas: never counted, so our own visits don't skew the numbers.
 * The health portal's sign-in, profile, order, download and admin pages count as private too,
 * in English (/health/…) and Hindi (/hi/health/…).
 */
const HEALTH_PRIVATE = ["admin", "profile", "orders", "my-purchases", "auth", "login", "register", "download"];
const PRIVATE_PREFIXES = [
  "/admin",
  "/account",
  ...HEALTH_PRIVATE.flatMap((p) => [`/health/${p}`, `/hi/health/${p}`]),
];

export function isPrivatePath(path: string | null | undefined): boolean {
  if (!path) return false;
  return PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

export function isValidGaId(id: string | undefined): id is string {
  return !!id && /^G-[A-Z0-9]{6,12}$/.test(id);
}

/**
 * Production only. NODE_ENV keeps local development out. Set NEXT_PUBLIC_APP_ENV to staging
 * when building a separate staging deployment.
 */
export function gaEnabled(env: { nodeEnv?: string; appEnv?: string } = {
  nodeEnv: process.env.NODE_ENV,
  appEnv: process.env.NEXT_PUBLIC_APP_ENV,
}): boolean {
  if (env.nodeEnv !== "production") return false;
  if (env.appEnv && env.appEnv !== "production") return false;
  return true;
}
