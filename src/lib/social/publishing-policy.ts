type Env = Record<string, string | undefined>;

/** Pause new automated Instagram, Facebook and YouTube publishing work without touching customer services. */
export function socialPublishingPaused(env: Env = process.env): boolean {
  return env.SOCIAL_PUBLISHING_PAUSED === "true";
}

// Separate publishing from credentials: a broken Page must not stop Instagram or Messenger.
export function platformPublishingAllowed(platform: "instagram" | "facebook", env: Env = process.env): boolean {
  return !socialPublishingPaused(env) && (platform === "facebook" ? env.FACEBOOK_PUBLISHING_PAUSED : env.INSTAGRAM_PUBLISHING_PAUSED) !== "true";
}

/** Do not attempt a second publishing method when credentials or permissions were rejected. */
export function publishingAuthorizationFailed(error: string): boolean {
  return /(?:\boauth\b|\btoken\b|\bpermissions?\b|\bunauthori[sz]ed\b|\bforbidden\b|\(#(?:190|200)\)|\bHTTP (?:401|403)\b)/i.test(error);
}
