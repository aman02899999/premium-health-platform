import { describe, expect, it } from "vitest";
import { BOOKS } from "./catalog";
import { DESI_MUSCLE_16, DESI_MUSCLE_COACHING, DESI_RESET, DESI_RESET_COACHING, FLAGSHIP_BOOKS, FLAGSHIP_PAGE, STRONG_WOMEN_12, STRONG_WOMEN_COACHING, FIT_AFTER_40, FIT_AFTER_40_COACHING, HOME_FIT_8, isLibraryProductSlug } from "./flagship";
import { levelOf } from "./levels";
import { priceCart } from "./cart";
import { COMPLETE_LIBRARY_ID, COMPLETE_LIBRARY_PRICE, bookBySlug, priceTable, quoteCart } from "./pricing";

const t = priceTable();
const reset = DESI_RESET.slug;
const [a, b] = BOOKS.map((x) => x.slug);
const price = (slug: string) => bookBySlug(slug)!.price;

describe("Desi Reset flagship", () => {
  it("is a ₹999 product that sits outside the 65-book library", () => {
    expect(DESI_RESET.price).toBe(999);
    expect(FLAGSHIP_BOOKS).toContain(DESI_RESET);
    expect(BOOKS.some((x) => x.slug === reset || x.volume === DESI_RESET.volume)).toBe(false);
    expect(bookBySlug(reset)).toBe(DESI_RESET);
    expect(isLibraryProductSlug(reset)).toBe(true);
    expect(isLibraryProductSlug(a)).toBe(true);
    expect(isLibraryProductSlug("nope")).toBe(false);
  });

  it("is quoted on its own at its full price, without a volume number in the title", () => {
    expect(quoteCart([reset])).toEqual({ itemId: reset, title: DESI_RESET.title, slugs: [reset], amountPaise: 99_900 });
  });

  it("is not included in the complete library", () => {
    expect(t.complete.slugs).not.toContain(reset);
    const q = priceCart([COMPLETE_LIBRARY_ID, reset], t)!;
    expect(q.total).toBe(COMPLETE_LIBRARY_PRICE + DESI_RESET.price);
    expect(q.slugs).toContain(reset);
    expect(q.slugs).toHaveLength(BOOKS.length + 1);
  });

  it("never gets or triggers the multi-book discount", () => {
    expect(priceCart([reset, a], t)!.discountRate).toBe(0);
    expect(priceCart([reset, a], t)!.total).toBe(DESI_RESET.price + price(a));
    const q = priceCart([reset, a, b], t)!;
    expect(q.discountRate).toBe(0.1);
    expect(q.total).toBe(DESI_RESET.price + price(a) + price(b) - Math.round((price(a) + price(b)) * 0.1));
  });

  it("doesn't make the complete library look like the cheaper choice", () => {
    expect(priceCart([reset], t)!.completeIsCheaper).toBe(false);
    expect(priceCart([reset, a], t)!.completeIsCheaper).toBe(false);
  });

  it("prices the coaching upgrade honestly", () => {
    expect(DESI_RESET_COACHING.price).toBe(7999);
    expect(DESI_RESET_COACHING.bookBuyerPrice).toBe(DESI_RESET_COACHING.price - DESI_RESET.price);
  });
});

describe("Desi Muscle 16 flagship", () => {
  const m = DESI_MUSCLE_16.slug;

  it("is a ₹999 Premium programme outside the library, with its own sales page", () => {
    expect(DESI_MUSCLE_16.price).toBe(999);
    expect(DESI_MUSCLE_16.tier).toBe("programme");
    expect(FLAGSHIP_BOOKS).toContain(DESI_MUSCLE_16);
    expect(BOOKS.some((x) => x.slug === m || x.volume === DESI_MUSCLE_16.volume)).toBe(false);
    expect(bookBySlug(m)).toBe(DESI_MUSCLE_16);
    expect(isLibraryProductSlug(m)).toBe(true);
    expect(levelOf(DESI_MUSCLE_16.tier)).toBe("premium");
    expect(FLAGSHIP_PAGE[m]).toBe("/muscle");
    expect(DESI_MUSCLE_16.chapters).toHaveLength(18);
    expect(DESI_MUSCLE_16.chapters).toContain("Ayurvedic Kitchen Support");
  });

  it("has a unique volume and slug among the programmes", () => {
    expect(new Set(FLAGSHIP_BOOKS.map((x) => x.volume)).size).toBe(FLAGSHIP_BOOKS.length);
    expect(new Set(FLAGSHIP_BOOKS.map((x) => x.slug)).size).toBe(FLAGSHIP_BOOKS.length);
  });

  it("is quoted on its own and never joins a discount or the complete library", () => {
    expect(quoteCart([m])).toEqual({ itemId: m, title: DESI_MUSCLE_16.title, slugs: [m], amountPaise: 99_900 });
    expect(t.complete.slugs).not.toContain(m);
    expect(priceCart([m, reset], t)!.discountRate).toBe(0);
    expect(priceCart([m, reset], t)!.total).toBe(1998);
    expect(priceCart([m, a], t)!.discountRate).toBe(0);
  });

  it("prices its 16-week coaching honestly, at or below the Reset's weekly rate", () => {
    expect(DESI_MUSCLE_COACHING.price).toBe(9999);
    expect(DESI_MUSCLE_COACHING.weeks).toBe(16);
    expect(DESI_MUSCLE_COACHING.bookBuyerPrice).toBe(DESI_MUSCLE_COACHING.price - DESI_MUSCLE_16.price);
    expect(DESI_MUSCLE_COACHING.price / DESI_MUSCLE_COACHING.weeks).toBeLessThanOrEqual(DESI_RESET_COACHING.price / DESI_RESET_COACHING.weeks);
  });

  it("charges more in the gym, where membership is included, and takes the book's price off both", () => {
    for (const [c, book] of [[DESI_RESET_COACHING, DESI_RESET], [DESI_MUSCLE_COACHING, DESI_MUSCLE_16]] as const) {
      expect(c.inGymPrice).toBeGreaterThan(c.price);
      expect(c.bookBuyerPrice).toBe(c.price - book.price);
      expect(c.inGymBookBuyerPrice).toBe(c.inGymPrice - book.price);
    }
    expect(DESI_RESET_COACHING.inGymPrice).toBe(9999);
    expect(DESI_MUSCLE_COACHING.inGymPrice).toBe(12999);
  });
});

describe("Strong Women 12 flagship", () => {
  const w = STRONG_WOMEN_12.slug;

  it("is a ₹999 Premium programme outside the library, with its own sales page", () => {
    expect(STRONG_WOMEN_12.price).toBe(999);
    expect(STRONG_WOMEN_12.tier).toBe("programme");
    expect(FLAGSHIP_BOOKS).toContain(STRONG_WOMEN_12);
    expect(BOOKS.some((x) => x.slug === w || x.volume === STRONG_WOMEN_12.volume)).toBe(false);
    expect(bookBySlug(w)).toBe(STRONG_WOMEN_12);
    expect(isLibraryProductSlug(w)).toBe(true);
    expect(levelOf(STRONG_WOMEN_12.tier)).toBe("premium");
    expect(FLAGSHIP_PAGE[w]).toBe("/strong-women");
    expect(STRONG_WOMEN_12.chapters).toHaveLength(18);
    expect(STRONG_WOMEN_12.chapters).toContain("Ayurvedic Kitchen Support");
    expect(new Set(FLAGSHIP_BOOKS.map((x) => x.volume)).size).toBe(FLAGSHIP_BOOKS.length);
  });

  it("is quoted on its own and never joins a discount or the complete library", () => {
    expect(quoteCart([w])).toEqual({ itemId: w, title: STRONG_WOMEN_12.title, slugs: [w], amountPaise: 99_900 });
    expect(t.complete.slugs).not.toContain(w);
    expect(priceCart([w, a], t)!.discountRate).toBe(0);
  });

  it("prices its 12-week coaching like the Reset: ₹7,999 online, ₹9,999 in the gym, book price off both", () => {
    expect(STRONG_WOMEN_COACHING.weeks).toBe(12);
    expect(STRONG_WOMEN_COACHING.price).toBe(7999);
    expect(STRONG_WOMEN_COACHING.inGymPrice).toBe(9999);
    expect(STRONG_WOMEN_COACHING.bookBuyerPrice).toBe(7999 - STRONG_WOMEN_12.price);
    expect(STRONG_WOMEN_COACHING.inGymBookBuyerPrice).toBe(9999 - STRONG_WOMEN_12.price);
  });
});

describe("Fit After 40 flagship", () => {
  const w = FIT_AFTER_40.slug;

  it("is a ₹999 Premium programme outside the library, with its own sales page", () => {
    expect(FIT_AFTER_40.price).toBe(999);
    expect(FIT_AFTER_40.tier).toBe("programme");
    expect(FLAGSHIP_BOOKS).toContain(FIT_AFTER_40);
    expect(BOOKS.some((x) => x.slug === w || x.volume === FIT_AFTER_40.volume)).toBe(false);
    expect(bookBySlug(w)).toBe(FIT_AFTER_40);
    expect(isLibraryProductSlug(w)).toBe(true);
    expect(levelOf(FIT_AFTER_40.tier)).toBe("premium");
    expect(FLAGSHIP_PAGE[w]).toBe("/fit-after-40");
    expect(FIT_AFTER_40.chapters).toHaveLength(18);
    expect(FIT_AFTER_40.chapters).toContain("Ayurvedic Kitchen Support");
    expect(new Set(FLAGSHIP_BOOKS.map((x) => x.volume)).size).toBe(FLAGSHIP_BOOKS.length);
  });

  it("is quoted on its own and never joins a discount or the complete library", () => {
    expect(quoteCart([w])).toEqual({ itemId: w, title: FIT_AFTER_40.title, slugs: [w], amountPaise: 99_900 });
    expect(t.complete.slugs).not.toContain(w);
    expect(priceCart([w, a], t)!.discountRate).toBe(0);
  });

  it("prices its 12-week coaching like the Reset: ₹7,999 online, ₹9,999 in the gym, book price off both", () => {
    expect(FIT_AFTER_40_COACHING.weeks).toBe(12);
    expect(FIT_AFTER_40_COACHING.price).toBe(7999);
    expect(FIT_AFTER_40_COACHING.inGymPrice).toBe(9999);
    expect(FIT_AFTER_40_COACHING.bookBuyerPrice).toBe(7999 - FIT_AFTER_40.price);
    expect(FIT_AFTER_40_COACHING.inGymBookBuyerPrice).toBe(9999 - FIT_AFTER_40.price);
  });
});

describe("Home Fit 8 programme", () => {
  const h = HOME_FIT_8.slug;

  it("is a ₹499 Advanced programme outside the library, with its own sales page", () => {
    expect(HOME_FIT_8.price).toBe(499);
    expect(levelOf(HOME_FIT_8.tier)).toBe("advanced");
    expect(FLAGSHIP_BOOKS).toContain(HOME_FIT_8);
    expect(BOOKS.some((x) => x.slug === h || x.volume === HOME_FIT_8.volume)).toBe(false);
    expect(bookBySlug(h)).toBe(HOME_FIT_8);
    expect(isLibraryProductSlug(h)).toBe(true);
    expect(FLAGSHIP_PAGE[h]).toBe("/home-fit-8");
    expect(HOME_FIT_8.chapters).toHaveLength(14);
    expect(HOME_FIT_8.chapters).toContain("Ayurvedic Kitchen Support");
    expect(new Set(FLAGSHIP_BOOKS.map((x) => x.volume)).size).toBe(FLAGSHIP_BOOKS.length);
  });

  it("is quoted on its own at its own price and never joins a discount or the complete library", () => {
    expect(quoteCart([h])).toEqual({ itemId: h, title: HOME_FIT_8.title, slugs: [h], amountPaise: 49_900 });
    expect(t.complete.slugs).not.toContain(h);
    expect(priceCart([h, a], t)!.discountRate).toBe(0);
  });
});
