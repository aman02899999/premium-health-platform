import { describe, expect, it } from "vitest";
import { BOOKS } from "./catalog";
import { DESI_RESET, DESI_RESET_COACHING, FLAGSHIP_BOOKS, isLibraryProductSlug } from "./flagship";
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
