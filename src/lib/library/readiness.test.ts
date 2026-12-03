import { describe, expect, it } from "vitest";
import { notReadyTitles } from "./cart";
import { priceCart } from "./cart";
import { COMPLETE_LIBRARY_ID, priceTable } from "./pricing";
import { BOOKS } from "./catalog";
import { DESI_RESET } from "./flagship";

describe("notReadyTitles (checkout shows what can't be delivered yet, before the buyer fills the form)", () => {
  const t = priceTable();
  it("is empty when every PDF in the cart is uploaded", () => {
    const q = priceCart([BOOKS[0].slug, BOOKS[1].slug], t)!;
    expect(notReadyTitles(q, t, [BOOKS[5].slug])).toEqual([]);
  });
  it("names a single book or flagship whose PDF is missing", () => {
    const q = priceCart([BOOKS[0].slug, DESI_RESET.slug], t)!;
    expect(notReadyTitles(q, t, [DESI_RESET.slug])).toEqual([DESI_RESET.title]);
  });
  it("catches a missing book hidden inside the complete library", () => {
    const missing = BOOKS[BOOKS.length - 1];
    const q = priceCart([COMPLETE_LIBRARY_ID], t)!;
    expect(notReadyTitles(q, t, [missing.slug])).toEqual([missing.title]);
  });
});
