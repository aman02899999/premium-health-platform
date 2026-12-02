import {describe,it,expect} from "vitest";
import bank from "../../../docs/marketing/global-episode-briefs.json";

describe("international episode drafts",()=>{
 it("has unique stable IDs and review-only status",()=>{
  expect(bank.status).toBe("draft");
  expect(bank.reviewRequired).toBe(true);
  expect(bank.language).toBe("en");
  expect(new Set(bank.episodes.map(e=>e.id)).size).toBe(bank.episodes.length);
  expect(bank.episodes.length).toBe(6);
 });
 it("uses existing educational destinations and meaningful chapters",()=>{
  for(const e of bank.episodes){
   expect(e.id).toMatch(/^[a-z0-9-]+$/);
   expect(["/workout-planner","/diet-plans","/progress","/nutrition"]).toContain(e.cta);
   expect(e.targetMinutes).toBeGreaterThanOrEqual(15);
   expect(e.targetMinutes).toBeLessThanOrEqual(30);
   expect(e.chapters).toHaveLength(4);
   expect(new Set(e.chapters).size).toBe(4);
   expect(e.teaser.length).toBeGreaterThan(60);
   expect([e.title,e.teaser,...e.chapters].join(" ")).not.toMatch(/guaranteed|miracle|100%|cure\b/i);
  }
 });
});
