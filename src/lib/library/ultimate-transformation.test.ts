import {describe,it,expect} from "vitest";
import {bundleById,ULTIMATE_TRANSFORMATION_ID} from "./bundles";
import {BOOKS} from "./catalog";
import {quoteLibrary,quoteCart} from "./pricing";
describe("ultimate transformation offer",()=>{
 it("contains ten unique existing books with genuine individual value",()=>{
  const b=bundleById(ULTIMATE_TRANSFORMATION_ID)!;
  expect(new Set(b.slugs).size).toBe(10);
  const books=BOOKS.filter(x=>b.slugs.includes(x.slug));
  expect(books).toHaveLength(10);
  expect(books.reduce((n,x)=>n+x.price,0)).toBe(1260);
  expect(books.reduce((n,x)=>n+x.pages,0)).toBe(588);
  expect(b.listPrice).toBe(1260);
 });
 it("charges exactly INR 200 for all ten protected downloads",()=>{
  const q=quoteLibrary(ULTIMATE_TRANSFORMATION_ID)!;
  expect(q.amountPaise).toBe(20000);
  expect(q.slugs).toEqual(bundleById(ULTIMATE_TRANSFORMATION_ID)!.slugs);
 });
 it("does not charge again for a book included in the bundle",()=>{
  const b=bundleById(ULTIMATE_TRANSFORMATION_ID)!;
  expect(quoteCart([b.id,b.slugs[0]])?.amountPaise).toBe(20000);
 });
});
