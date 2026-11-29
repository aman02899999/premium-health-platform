type Env = Record<string, string | undefined>;

/** Marketing inference is opt-in, even on a host with automatic cloud credentials. */
export function paidMarketingAiProvider(env: Env = process.env): "commercial" | "vertex" | null {
  if (env.ALLOW_PAID_MARKETING_AI !== "true") return null;
  if (env.ANTHROPIC_API_KEY?.trim()) return "commercial";
  if (env.K_SERVICE && env.VERTEX_AI !== "off") return "vertex";
  return null;
}
