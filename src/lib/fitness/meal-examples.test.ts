import {describe,it,expect} from "vitest";
import {MEAL_EXAMPLES,mealChoices,mealPortions,mealTotals} from "./meal-examples";
import {foodById,totals} from "./foods";
describe("Indian meal examples",()=>{
 it("uses existing foods, unique IDs and matching diet preferences",()=>{
  expect(new Set(MEAL_EXAMPLES.map(m=>m.id)).size).toBe(6);
  for(const m of MEAL_EXAMPLES){
   const foods=m.foods.map(foodById);
   expect(foods.every(Boolean)).toBe(true);
   expect(foods.every(f=>f?.diet==="veg"||f?.diet===m.diet)).toBe(true);
   if(m.diet!=="veg")expect(foods.some(f=>f?.diet===m.diet)).toBe(true);
  }
  for(const d of ["veg","egg","nonveg"] as const)expect(mealChoices(d)).toHaveLength(2);
 });
 it("reuses food totals and excludes invalid quantities",()=>{
  const items=mealPortions("veg-thali");
  expect(mealTotals(items)).toEqual(totals(items));
  expect(mealTotals([{id:"roti",qty:2}]).kcal).toBe(220);
  expect(mealTotals([{id:"roti",qty:-1},{id:"roti",qty:Infinity},{id:"roti",qty:6}]).kcal).toBe(0);
 });
});
