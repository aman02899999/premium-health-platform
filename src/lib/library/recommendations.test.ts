import {describe,it,expect} from "vitest";
import {PRODUCT_GOALS,recommendProducts} from "./recommendations";
import {quoteLibrary} from "./pricing";
import {BOOKS} from "./catalog";
describe("library recommendations",()=>{
 it("only offers existing priced nonsensitive products within budget",()=>{
  for(const goal of PRODUCT_GOALS)for(const budget of [50,100,500,1000]){
   for(const p of recommendProducts(goal,budget)){
    expect(p.price).toBeLessThanOrEqual(budget);
    expect(quoteLibrary(p.id)?.amountPaise).toBe(p.price*100);
    expect(p.volumes.every(v=>BOOKS.some(b=>b.volume===v&&!b.sensitive))).toBe(true);
   }
  }
 });
 it("handles invalid and insufficient budgets",()=>{expect(recommendProducts("beginner",NaN)).toEqual([]);expect(recommendProducts("beginner",1)).toEqual([]);});
});
