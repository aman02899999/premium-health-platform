import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Keep timed rebuilds at six hours or longer to limit repeat work. Admin saves
// refresh pages with revalidatePath. A value of 0 keeps the route dynamic.
const MIN_SECONDS = 6 * 60 * 60;
const APP = path.resolve(__dirname, "../app");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name) ? [full] : [];
  });
}

describe("ISR write budget", () => {
  it("never rebuilds an ISR page or route more often than every 6 hours", () => {
    const tooOften: string[] = [];
    for (const file of walk(APP)) {
      const m = readFileSync(file, "utf8").match(/export const revalidate = ([^;]+);/);
      if (!m) continue;
      const seconds = Number(m[1].replace(/_/g, ""));
      if (seconds !== 0 && seconds < MIN_SECONDS) tooOften.push(`${path.relative(APP, file)}: ${m[1]}`);
    }
    expect(tooOften).toEqual([]);
  });
});
