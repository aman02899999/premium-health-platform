// Offline preview only. No publishing, external requests, or credentials.
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../docs/marketing/evergreen-captions.json", import.meta.url), "utf8"));
const languages = ["English", "Hindi", "Hinglish"];
const fail = (message) => { throw new Error(message); };
const site = "https://www.royalfitnesclub.in/";
const channels = new Map([
  ["facebook", "social"],
  ["instagram", "social"],
  ["whatsapp", "whatsapp"],
  ["email", "email"],
]);
const goalPages = new Map([
  ["Trial enquiry", "/contact#trial"],
  ["Trainer enquiry", "/contact"],
  ["Gym enquiry", "/contact"],
  ["Visit planning", "/contact"],
  ["Membership enquiry", "/membership"],
  ["Workout planner", "/workout-planner"],
  ["Gym tour", "/gallery"],
  ["Gym bag", "/contact"],
  ["Training journal", "/workout-planner"],
]);
if (bank.schemaVersion !== 1 || bank.reviewRequired !== true || !Array.isArray(bank.items) || !bank.items.length) fail("Invalid draft library");
const ids = new Set();
const captions = new Set();
for (const item of bank.items) {
  if (typeof item.id !== "string" || !/^rfc-evergreen-\d{2,}$/.test(item.id) || ids.has(item.id)) fail("Missing or duplicate ID");
  if (!languages.includes(item.language) || typeof item.topic !== "string" || !item.topic.trim()) fail("Invalid topic or language: " + item.id);
  if (item.status !== "draft" || typeof item.caption !== "string" || !item.caption.trim() || captions.has(item.caption.trim())) fail("Invalid or duplicate draft: " + item.id);
  if (!item.caption.includes(site)) fail("Missing website link: " + item.id);
  if (item.language === "Hindi" && !/[\u0900-\u097f]/u.test(item.caption)) fail("Hindi script missing: " + item.id);
  ids.add(item.id);
  captions.add(item.caption.trim());
}
const [start, option, channel, ...extra] = process.argv.slice(2);
if (option !== undefined && (option !== "--channel" || !channels.has(channel) || extra.length)) {
  fail("Use: node scripts/marketing-calendar.mjs YYYY-MM-DD [--channel facebook|instagram|whatsapp|email]");
}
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
  const header = ["date", "id", "language", "topic", "caption", "status"];
  if (channel) header.push("channel", "destination_url");
  console.log(header.map(csv).join(","));
  // The bank uses a bare homepage link. Do not alter any future editorial deep links.
  const bareHome = /https:\/\/www\.royalfitnesclub\.in\/(?=\s|$)/gu;
  for (const item of ordered) {
    const row = [date.toISOString().slice(0,10), item.id, item.language, item.topic, item.caption, "draft"];
    if (channel) {
      const destination = new URL(goalPages.get(item.topic) ?? "/", site);
      destination.searchParams.set("utm_source", channel);
      destination.searchParams.set("utm_medium", channels.get(channel));
      destination.searchParams.set("utm_campaign", "rfc_evergreen_" + start.slice(0, 7));
      destination.searchParams.set("utm_content", item.id);
      const url = destination.href;
      // Instagram captions do not provide ordinary clickable web links. Use the
      // separate URL field for a bio or story link, and review the copy manually.
      if (channel !== "instagram") row[4] = item.caption.replace(bareHome, url);
      row.push(channel, url);
    }
    console.log(row.map(csv).join(","));
    date.setUTCDate(date.getUTCDate() + 1);
  }
}
