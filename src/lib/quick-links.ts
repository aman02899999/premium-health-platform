import { DIET_PLANS } from "@/lib/growth/config";
import { BOOKS } from "@/lib/library/catalog";
import type { OfferPlan } from "@/lib/offers";
import { formatINR } from "@/lib/site";

// Quick-access tiles near the top of the gym home page: one tap to each feature that earns money.
// The admin edits the wording, order and on/off (Admin → Home & Hero → Quick-access buttons).
// Links and prices always come from the code, so a tile can never show a stale price or point
// somewhere broken. The supplement store is deliberately not a destination (it's behind "Coming soon").

import { DEFAULT_LABEL, QUICK_LINK_IDS, type QuickLink, type QuickLinkId } from "./quick-links-config";

export { DEFAULT_QUICK_LINKS, QUICK_LINK_IDS, QUICK_LINK_OPTIONS, type QuickLink, type QuickLinkId } from "./quick-links-config";

/** A tile ready to render. */
export type QuickTile = { id: QuickLinkId; label: string; note: string; href: string; price: string; hot: boolean };

const isId = (v: unknown): v is QuickLinkId => typeof v === "string" && (QUICK_LINK_IDS as readonly string[]).includes(v);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Turns the saved list into tiles: drops hidden, duplicate and unknown entries, and fills in link + price. */
export function resolveQuickLinks(items: QuickLink[] | undefined, plans: OfferPlan[]): QuickTile[] {
  if (!Array.isArray(items)) return [];
  const offerPlan = plans.find((p) => p.offer);
  const singlePrices = plans.map((p) => p.price).filter((n) => n > 0);
  const trial = DIET_PLANS.find((p) => p.trial);
  const fullDiet = DIET_PLANS.filter((p) => !p.trial).map((p) => p.priceRupees);
  const book = BOOKS.map((b) => b.price).filter((n) => n > 0);

  const tile = (id: QuickLinkId): { href: string; price: string; hot?: boolean } | null => {
    switch (id) {
      case "diet-trial":
        return trial ? { href: "/diet-chart?plan=trial#order", price: formatINR(trial.priceRupees), hot: true } : null;
      case "festive":
        return offerPlan?.offer ? { href: "/membership", price: `till ${endDay(offerPlan.offer.endsOn)}`, hot: true } : null;
      case "join":
        return singlePrices.length ? { href: "/join", price: `from ${formatINR(Math.min(...singlePrices))}` } : null;
      case "diet-plan":
        return fullDiet.length ? { href: "/diet-chart", price: `from ${formatINR(Math.min(...fullDiet))}` } : null;
      case "library":
        return book.length ? { href: "/library", price: `from ${formatINR(Math.min(...book))}` } : null;
      case "challenge":
        return { href: "/challenge", price: "Free" };
    }
  };

  const seen = new Set<QuickLinkId>();
  const out: QuickTile[] = [];
  for (const item of items) {
    if (!item || !isId(item.id) || item.show === false || seen.has(item.id)) continue;
    const t = tile(item.id);
    if (!t) continue;
    seen.add(item.id);
    out.push({ id: item.id, label: text(item.label, 40) || DEFAULT_LABEL[item.id], note: text(item.note, 60), href: t.href, price: t.price, hot: !!t.hot });
  }
  return out;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function endDay(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return m && d ? `${d} ${MONTHS[m - 1]}` : iso;
}
