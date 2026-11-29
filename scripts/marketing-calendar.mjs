// Offline preview only. No publishing, external requests, or credentials.
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../docs/marketing/evergreen-captions.json", import.meta.url), "utf8"));
const languages = ["English", "Hindi", "Hinglish"];
const fail = (message) => { throw new Error(message); };
if (bank.schemaVersion !== 1 || bank.reviewRequired !== true || !Array.isArray(bank.items) || !bank.items.length) fail("Invalid draft library");
const ids = new Set();
const captions = new Set();
for (const item of bank.items) {
  if (typeof item.id !== "string" || !/^rfc-evergreen-\d{2,}$/.test(item.id) || ids.has(item.id)) fail("Missing or duplicate ID");
  if (!languages.includes(item.language) || typeof item.topic !== "string" || !item.topic.trim()) fail("Invalid topic or language: " + item.id);
  if (item.status !== "draft" || typeof item.caption !== "string" || !item.caption.trim() || captions.has(item.caption.trim())) fail("Invalid or duplicate draft: " + item.id);
  if (!item.caption.includes("https://www.royalfitnesclub.in/")) fail("Missing website link: " + item.id);
  if (item.language === "Hindi" && !/[\u0900-\u097f]/u.test(item.caption)) fail("Hindi script missing: " + item.id);
  ids.add(item.id);
  captions.add(item.caption.trim());
}
const start = process.argv[2];
if (!start) {
  console.log("Valid draft bank:", bank.items.length, "items;", languages.map(l => l + ": " + bank.items.filter(i => i.language === l).length).join(", "));
} else {
  const date = new Date(start + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== start) fail("Use YYYY-MM-DD");
  const groups = languages.map(l => bank.items.filter(i => i.language === l));
  const ordered = [];
  while (groups.some(g => g.length)) for (const group of groups) if (group.length) ordered.push(group.shift());
  // Prevent spreadsheet formula injection; quote every cell, including multiline text.
  const csv = value => {
    const text = String(value);
    return '"' + (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text).replaceAll('"', '""') + '"';
  };
  console.log(["date", "id", "language", "topic", "caption", "status"].map(csv).join(","));
  for (const item of ordered) {
    console.log([date.toISOString().slice(0,10), item.id, item.language, item.topic, item.caption, "draft"].map(csv).join(","));
    date.setUTCDate(date.getUTCDate() + 1);
  }
}
