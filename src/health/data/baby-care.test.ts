import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AGE_BANDS, ART_SHARED, BABY_CARDS, BABY_CARE_FAQS, BABY_CARE_SOURCES, DANGER_SIGNS, TRADITIONS, cardsFor } from "./baby-care";
import { readBabyCare } from "@/lib/content/baby-care-settings";

const PUBLIC = path.resolve(__dirname, "../../../public/health/baby-care");
const APP = path.resolve(__dirname, "../../app/(health)/health/baby-care");

describe("baby care cards", () => {
  it("has the 48 cards from the club's set, numbered once each, 8 per age group", () => {
    expect(BABY_CARDS.map((c) => c.n)).toEqual(Array.from({ length: 48 }, (_, i) => i + 1));
    for (const b of AGE_BANDS) expect(cardsFor(b.slug)).toHaveLength(8);
  });

  it("has a picture and a printable card for every card, named after its number", () => {
    for (const c of BABY_CARDS) {
      expect(c.file.startsWith(String(c.n).padStart(2, "0") + "-")).toBe(true);
      expect(existsSync(path.join(PUBLIC, "art", `${c.file}.webp`))).toBe(true);
      expect(existsSync(path.join(PUBLIC, "cards", `${c.file}.webp`))).toBe(true);
    }
  });

  it("lists only real card numbers as sharing a picture", () => {
    for (const pair of ART_SHARED) for (const n of pair) expect(n >= 1 && n <= 48).toBe(true);
  });

  it("never gives a medicine name, a dose or a cure claim (YMYL)", () => {
    const text = JSON.stringify({ BABY_CARDS, AGE_BANDS, DANGER_SIGNS, TRADITIONS, BABY_CARE_FAQS }).toLowerCase();
    for (const banned of [/paracetamol/, /ibuprofen/, /antibiotic/, /\d\s?mg\b/, /\bml of\b/, /drops of/, /\bcures?\b/, /guarantee/, /miracle/]) {
      expect(text.match(banned)?.[0], String(banned)).toBeUndefined();
    }
  });

  it("cites only https sources", () => {
    expect(BABY_CARE_SOURCES.length).toBeGreaterThan(10);
    for (const s of BABY_CARE_SOURCES) expect(s.url.startsWith("https://")).toBe(true);
  });

  it("keeps each page at three ads or fewer", () => {
    for (const f of ["page.tsx", "[age]/page.tsx", "vaccines/page.tsx"]) {
      const src = readFileSync(path.join(APP, f), "utf8");
      expect((src.match(/<PremiumAwareAd/g) ?? []).length, f).toBeLessThanOrEqual(3);
    }
  });
});

describe("baby care admin settings", () => {
  it("drops bad card numbers, dedupes and sorts", () => {
    expect(readBabyCare({ hiddenCards: [5, 5, 0, 49, 2, "3", 1.5], reviewer: "  Dr A  ", notice: "x" })).toEqual({ hiddenCards: [2, 5], reviewer: "Dr A", notice: "x" });
  });
  it("falls back to defaults for missing or malformed rows", () => {
    expect(readBabyCare(undefined)).toEqual({ hiddenCards: [], reviewer: "", notice: "" });
    expect(readBabyCare("nonsense")).toEqual({ hiddenCards: [], reviewer: "", notice: "" });
  });
  it("hides cards from an age group", () => {
    expect(cardsFor("0-2-months", [1, 2]).map((c) => c.n)).toEqual([3, 4, 5, 6, 7, 8]);
  });
});
