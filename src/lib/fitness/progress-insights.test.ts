import {describe,it,expect} from "vitest";
import {progressWindow,progressSummary,validCheckIn,elapsedFraction} from "./progress-insights";
const entries=[{date:"2026-11-01",weight:80,waist:90},{date:"2026-11-29",weight:81,waist:0},{date:"2026-12-01",weight:82,waist:89}];
describe("member progress insights",()=>{
 it("excludes future and out-of-window entries",()=>{expect(progressWindow(entries,"2026-11-29",30)).toEqual(entries.slice(0,2));expect(progressWindow(entries,"2026-11-29", "all")).toHaveLength(2);});
 it("uses neutral signed change and ignores missing measurements",()=>{expect(progressSummary(entries.slice(0,2),"weight").change).toBe(1);expect(progressSummary(entries.slice(0,2),"waist").change).toBeNull();});
 it("rejects invalid dates and measurements",()=>{expect(validCheckIn({...entries[0],weight:-1},"2026-11-29")).toBe(false);expect(validCheckIn({...entries[0],date:"2026-02-30"},"2026-11-29")).toBe(false);expect(validCheckIn(entries[2],"2026-11-29")).toBe(false);});
 it("spaces chart points by elapsed time",()=>{expect(elapsedFraction("2026-11-02","2026-11-01","2026-11-11")).toBeCloseTo(.1);});
});
