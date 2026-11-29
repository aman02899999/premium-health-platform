type Env = Record<string, string | undefined>;

/** Pause new automated Instagram, Facebook and YouTube publishing work without touching customer services. */
export function socialPublishingPaused(env: Env = process.env): boolean {
  return env.SOCIAL_PUBLISHING_PAUSED === "true";
}
