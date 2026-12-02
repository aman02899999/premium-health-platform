import { paidCustomerAiAllowed } from "@/lib/ai/customer-ai-policy";
import { paidMarketingAiProvider } from "@/lib/ai/marketing-ai-policy";
import { platformPublishingAllowed, socialPublishingPaused } from "@/lib/social/publishing-policy";

type Env = Record<string, string | undefined>;
export type Heartbeat = { state: "unknown" | "stale" | "attention" | "recent"; at: string | null };

export function heartbeat(value: unknown, updatedAt: Date | string | null, now = Date.now()): Heartbeat {
  if (!updatedAt || !value || typeof value !== "object" || !("ok" in value) || typeof value.ok !== "boolean") return { state: "unknown", at: null };
  const time = new Date(updatedAt).getTime();
  if (!Number.isFinite(time) || time > now + 60_000) return { state: "unknown", at: null };
  const at = new Date(time).toISOString();
  return { state: now - time > 20 * 60_000 ? "stale" : value.ok ? "recent" : "attention", at };
}

export function operationsPolicy(env: Env = process.env) {
  return {
    customerAi: paidCustomerAiAllowed(env),
    marketingAi: paidMarketingAiProvider(env) !== null,
    dispatchGuard: env.DURABLE_PUBLISH_DISPATCH === "true",
    instagram: platformPublishingAllowed("instagram", env),
    facebook: platformPublishingAllowed("facebook", env),
    youtube: !socialPublishingPaused(env) && env.YOUTUBE_SHORTS !== "off",
  };
}
