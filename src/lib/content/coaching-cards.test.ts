import { describe, expect, it } from "vitest";
import { CARD_SECTIONS, COACHING_CARDS } from "./coaching-cards";

describe("RFC coaching cards", () => {
  it("has one activity or recipe and a valid target per uniquely addressable card", () => {
    const ids = new Set(COACHING_CARDS.map(({ id }) => id));
    expect(ids.size).toBe(COACHING_CARDS.length);
    for (const { id } of CARD_SECTIONS) {
      expect(ids.has(id)).toBe(false);
      expect(COACHING_CARDS.some((card) => card.section === id)).toBe(true);
    }
    for (const card of COACHING_CARDS) {
      expect(card.id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(card.steps).toHaveLength(3);
      expect(card.cta.href).toMatch(/^(?:\/[^/]|#|https:\/\/www\.cdc\.gov\/)/);
      expect(card.ingredients !== undefined).toBe(card.section === "nutrition");
    }
  });

  it("provides measured ingredients and adult yield for every complete recipe", () => {
    const recipes = COACHING_CARDS.filter(({ section }) => section === "nutrition");
    expect(recipes).toHaveLength(8);
    for (const card of recipes) {
      expect(card.note).toMatch(/serves (?:1 adult|2 adults)\./);
      expect(card.ingredients?.length).toBeGreaterThan(3);
      expect(card.ingredients?.every((ingredient) => /^[0-9¼½¾⅐-⅞]/u.test(ingredient))).toBe(true);
      expect(card.cta.href).toBe("/nutrition");
    }
  });

  it("offers a distinct goal link for every fitness and nutrition card", () => {
    for (const section of ["fitness", "nutrition"] as const) {
      const cards = COACHING_CARDS.filter((card) => card.section === section);
      expect(cards).toHaveLength(section === "fitness" ? 7 : 8);
      expect(cards.every(({ focus, title }) => !!focus?.trim() && !!title.trim())).toBe(true);
      expect(new Set(cards.map(({ focus }) => focus)).size).toBe(cards.length);
    }
  });

  it("links all five baby activities to age-specific guidance and includes safety notes", () => {
    const cards = COACHING_CARDS.filter(({ section }) => section === "baby-care");
    expect(cards.map(({ source }) => source?.href.split("/").at(-1))).toEqual([
      "2-months.html", "6-months.html", "1-year.html", "2-years.html", "3-years.html",
    ]);
    expect(cards[0].tag).toContain("Birth");
    expect(cards.at(-1)?.tag).toContain("3 years");
    expect(cards.every(({ safety }) => !!safety)).toBe(true);
  });
});
