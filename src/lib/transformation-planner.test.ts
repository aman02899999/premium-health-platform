import {describe,it,expect} from "vitest";
import {cleanPlanner,toggleHabit,plannerSummary,plannerCsv} from "./transformation-planner";
describe("90-day planner",()=>{
 it("rejects malformed values, invalid days and unknown or duplicated habits",()=>{
  expect(cleanPlanner(null)).toEqual({});
  expect(cleanPlanner({"0":["meals"],"91":["meals"],"01":["meals"],"1":["meals","meals","invalid"],"2":"recovery","90":["movement","recovery"]})).toEqual({"1":["meals"],"90":["movement","recovery"]});
 });
 it("toggles habits without mutating the previous record",()=>{
  const first=toggleHabit({},1,"movement");
  const second=toggleHabit(first,1,"meals");
  expect(first).toEqual({"1":["movement"]});
  expect(toggleHabit(second,1,"movement")).toEqual({"1":["meals"]});
  expect(toggleHabit(first,1,"movement")).toEqual({});
  expect(toggleHabit(first,91,"meals")).toEqual(first);
 });
 it("counts complete days and total checks independently",()=>{
  expect(plannerSummary({"1":["movement","meals","recovery"],"2":["meals"]})).toEqual({loggedDays:2,completedDays:1,checks:4});
 });
 it("exports exactly 90 days with numeric cells",()=>{
  const lines=plannerCsv({"90":["recovery"],"1":["movement","meals"]}).split("\r\n");
  expect(lines).toHaveLength(91);
  expect(lines[0]).toBe("Day,Movement,Meals,Recovery");
  expect(lines[1]).toBe("1,1,1,0");
  expect(lines[90]).toBe("90,0,0,1");
 });
});
