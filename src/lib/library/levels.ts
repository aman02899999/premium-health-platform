import type { Tier } from "./catalog";

/**
 * Three customer-facing levels over the five internal price tiers, so buyers can tell at a glance
 * what kind of product they are looking at. Prices still come from TIERS.
 */
export const LEVELS = {
  basic: {
    label: "Basic",
    tagline: "Short, focused guides",
    detail: "One topic, explained simply, with a quick plan you can start today.",
    badge: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  },
  advanced: {
    label: "Advanced",
    tagline: "Complete manuals",
    detail: "In-depth books with full programmes, worksheets and trackers.",
    badge: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  premium: {
    label: "Premium",
    tagline: "Complete programmes",
    detail: "Step-by-step programmes with illustrated exercises, meal plans, a results roadmap and a coaching option.",
    badge: "border-rose-400/50 bg-rose-500/15 text-rose-300",
  },
} as const;
export type Level = keyof typeof LEVELS;

const TIER_LEVEL: Record<Tier, Level> = {
  essential: "basic",
  core: "basic",
  signature: "advanced",
  flagship: "advanced",
  professional: "advanced",
  programme: "premium",
};

export const levelOf = (tier: Tier): Level => TIER_LEVEL[tier];
