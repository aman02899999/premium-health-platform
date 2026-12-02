import {describe,it,expect} from "vitest";
import {strengthEstimate} from "./strength-estimate";
describe("strength training estimates",()=>{
 it("calculates a recent set and total volume",()=>{
  const r=strengthEstimate(60,5,3)!;
  expect(r.estimatedMax).toBeCloseTo(70);
  expect(r.volume).toBe(900);
  expect(r.reference[2].load).toBeCloseTo(49);
 });
 it("does not inflate a single repetition",()=>expect(strengthEstimate(100,1,1)?.estimatedMax).toBe(100));
 it("preserves the entered weight unit",()=>expect(strengthEstimate(100*2.20462262,5,3)!.estimatedMax/2.20462262).toBeCloseTo(strengthEstimate(100,5,3)!.estimatedMax));
 it.each([[0,5,3],[-1,5,3],[NaN,5,3],[Infinity,5,3],[60,11,3],[60,2.5,3],[60,5,0],[60,5,21],[1501,5,3]])("rejects invalid input %s %s %s",(w,r,s)=>expect(strengthEstimate(w,r,s)).toBeNull());
});
