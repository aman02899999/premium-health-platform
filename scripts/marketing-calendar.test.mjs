import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./marketing-calendar.mjs", import.meta.url));
const calendar = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
const count = JSON.parse(readFileSync(new URL("../docs/marketing/evergreen-captions.json", import.meta.url), "utf8")).items.length;
// CSV fields are always quoted. Do not split on newlines inside caption cells.
const records = text => text.match(/^(?:"(?:[^"]|"")*")(?:,"(?:[^"]|"")*")*$/gm);

test("legacy export stays an unpublished, six-column calendar", () => {
  const result = calendar("2026-12-20");
  assert.equal(result.status, 0, result.stderr);
  const [header, ...rows] = records(result.stdout);
  assert.equal(header, '"date","id","language","topic","caption","status"');
  assert.equal(rows.length, count);
  assert.ok(rows[0].startsWith('"2026-12-20"'));
  const last = new Date(Date.UTC(2026, 11, 20 + count - 1)).toISOString().slice(0, 10);
  assert.ok(rows.at(-1).startsWith('"' + last + '"'));
  assert.ok(rows.every(row => row.endsWith(',"draft"')));
});

test("all four channels export unique allowlisted links without publishing", () => {
  for (const [channel, medium] of [["facebook","social"],["instagram","social"],["whatsapp","whatsapp"],["email","email"]]) {
    const result = calendar("2026-12-20", "--channel", channel);
    assert.equal(result.status, 0, result.stderr);
    const [header, ...rows] = records(result.stdout);
    assert.ok(header.endsWith(',"channel","destination_url"'));
    assert.equal(rows.length, count);
    const ids = new Set();
    for (const row of rows) {
      const match = row.match(/,"draft","([^"]+)","(https:\/\/[^"]+)"$/);
      assert.ok(match);
      assert.equal(match[1], channel);
      const url = new URL(match[2]);
      const id = url.searchParams.get("utm_content");
      assert.equal(url.origin, "https://www.royalfitnesclub.in");
      assert.equal(url.searchParams.get("utm_source"), channel);
      assert.equal(url.searchParams.get("utm_medium"), medium);
      assert.equal(url.searchParams.get("utm_campaign"), "rfc_evergreen_2026-12");
      assert.match(id, /^rfc-evergreen-\d+$/);
      ids.add(id);
      if (row.includes('"Trial enquiry"')) assert.equal(url.pathname + url.hash, "/contact#trial");
      if (row.includes('"Membership enquiry"')) assert.equal(url.pathname, "/membership");
      if (row.includes('"Workout planner"')) assert.equal(url.pathname, "/workout-planner");
      assert.equal(row.indexOf(match[2]) < row.lastIndexOf(match[2]), channel !== "instagram");
    }
    assert.equal(ids.size, count);
  }
});

test("bad dates and unsupported options fail without producing rows", () => {
  for (const args of [
    ["2026-02-30"], ["2026-12-20", "--channel", "invalid"], ["2026-12-20", "--channel"], ["--help"]
  ]) {
    const result = calendar(...args);
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, "");
  }
});
