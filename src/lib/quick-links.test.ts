import { describe, expect, it } from "vitest";
import { DEFAULT_CONTENT } from "@/lib/content/defaults";
import { applyOffer, OFFERS } from "@/lib/offers";
import { DEFAULT_QUICK_LINKS, QUICK_LINK_IDS, resolveQuickLinks, type QuickLink } from "./quick-links";

const during = applyOffer(DEFAULT_CONTENT.plans, "2026-11-29", OFFERS);
const after = applyOffer(DEFAULT_CONTENT.plans, "2027-01-05", OFFERS);

describe("resolveQuickLinks", () => {
  it("shows the money features with prices taken from the code, not typed in", () => {
    const tiles = resolveQuickLinks(DEFAULT_QUICK_LINKS, during);
    expect(tiles.map((t) => [t.id, t.href, t.price])).toEqual([
      ["diet-trial", "/diet-chart?plan=trial#order", "₹49"],
      ["festive", "/membership", "till 31 Dec"],
      ["join", "/join", "from ₹1,500"],
      ["diet-plan", "/diet-chart", "from ₹999"],
      ["library", "/library", "from ₹79"],
    ]);
  });

  it("hides the festive tile once the offer has ended, and the join price goes back to standard", () => {
    const tiles = resolveQuickLinks(DEFAULT_QUICK_LINKS, after);
    expect(tiles.find((t) => t.id === "festive")).toBeUndefined();
    expect(tiles.find((t) => t.id === "join")?.price).toBe("from ₹2,000");
  });

  it("drops hidden tiles, duplicates and unknown destinations (so the store can never be added)", () => {
    const items = [
      { id: "join", label: "Join", note: "", show: true },
      { id: "join", label: "Join again", note: "", show: true },
      { id: "store", label: "Shop", note: "", show: true },
      { id: "library", label: "Books", note: "", show: false },
    ] as unknown as QuickLink[];
    expect(resolveQuickLinks(items, during).map((t) => t.label)).toEqual(["Join"]);
  });

  it("falls back to the default label when the admin leaves it blank", () => {
    const [tile] = resolveQuickLinks([{ id: "library", label: "  ", note: "", show: true }], during);
    expect(tile.label).toBe("eBook library");
  });

  it("copes with a missing or broken saved list", () => {
    expect(resolveQuickLinks(undefined, during)).toEqual([]);
    expect(resolveQuickLinks("oops" as unknown as QuickLink[], during)).toEqual([]);
  });

  it("offers only known destinations to the admin, and never the supplement store", () => {
    expect(QUICK_LINK_IDS).not.toContain("store");
    expect(DEFAULT_QUICK_LINKS.every((l) => QUICK_LINK_IDS.includes(l.id))).toBe(true);
  });

  it("keeps the free Knowledge Challenge available but off by default", () => {
    const challenge = DEFAULT_QUICK_LINKS.find((l) => l.id === "challenge");
    expect(challenge?.show).toBe(false);
    const [tile] = resolveQuickLinks([{ ...challenge!, show: true }], during);
    expect(tile).toMatchObject({ href: "/challenge", price: "Free" });
  });
});
