// Runs inside the Docker build (Dockerfile, build stage): removes Reels that were already posted
// from the image's public/social/reels, so each stored copy of the site is smaller. The repo keeps
// every file. See src/lib/growth/reel-prune.ts.
//
//   npx tsx scripts/prune-posted-reels.ts [publicDir]   (DRY_RUN=1 lists without removing)
import { readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { indiaToday, postedReelFiles } from "../src/lib/growth/reel-prune";
import { SPECIAL_REELS } from "../src/lib/growth/special-days";

const dir = join(process.argv[2] ?? "public", "social/reels");
const present = new Set(readdirSync(dir));
const today = indiaToday();
let bytes = 0;
let n = 0;
for (const file of postedReelFiles(SPECIAL_REELS, today)) {
  if (!present.has(file)) continue;
  const path = join(dir, file);
  bytes += statSync(path).size;
  n++;
  if (process.env.DRY_RUN !== "1") unlinkSync(path);
}
console.log(`Posted Reels left out of the image (today ${today}): ${n} files, ${(bytes / 1e6).toFixed(0)} MB${process.env.DRY_RUN === "1" ? " (dry run)" : ""}`);
