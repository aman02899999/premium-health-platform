import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const catalogue=JSON.parse(readFileSync(new URL("../docs/marketing/global-episode-catalogue.json",import.meta.url),"utf8"));
assert.equal(catalogue.schemaVersion,1);
const ids=new Set();
const allowed=new Set(["/workout-planner","/nutrition","/progress#transformation-planner","/health/premium"]);
for(const e of catalogue.episodes){
 assert.match(e.id,/^global-[a-z]+-[1-9][0-9]*$/);
 assert(!ids.has(e.id));ids.add(e.id);
 assert.equal(e.status,"draft");
 assert.equal(e.reviewRequired,true);
 assert.equal(e.language,"en");
 assert(Number.isInteger(e.targetMinutes)&&e.targetMinutes>=15&&e.targetMinutes<=30);
 assert(allowed.has(e.cta));
 assert(e.title.trim().length>10);
 assert(e.chapters.length>=5);
}
assert.equal(ids.size,24);
console.log("Validated "+ids.size+" draft production briefs; no publication authorized.");
