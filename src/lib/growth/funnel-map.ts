// The sales funnel map: what visitors do on the gym website (counted by the site itself, no
// cookies and nothing personal), joined to what happens after they contact the gym (the leads
// pipeline). Pure, so the admin picture and the tests read the same numbers.
import { biggestLeak, pct, type FunnelRow } from "./funnel";

/**
 * Website steps, each counted at most once per browser visit (the tab's session):
 * visit: opened any gym page. prices: opened Membership or Join. join: opened Join.
 * tap: tapped a Call or WhatsApp button. form: started filling a lead form.
 * reach: did either of the last two (counted once, so it never double-counts).
 */
export const SITE_STEPS = ["visit", "prices", "join", "tap", "form", "reach"] as const;
export type SiteStep = (typeof SITE_STEPS)[number];
export const isSiteStep = (s: unknown): s is SiteStep => typeof s === "string" && (SITE_STEPS as readonly string[]).includes(s);

/** The steps a page view counts. Owner and member areas count nothing. */
export function stepsForPath(path: string): SiteStep[] {
  const p = (path.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  if (/^\/(admin|account|api)(\/|$)/.test(p) || p.startsWith("/health") || p.startsWith("/hi/health")) return [];
  const steps: SiteStep[] = ["visit"];
  if (p === "/membership" || p === "/join" || p.startsWith("/join/")) steps.push("prices");
  if (p === "/join" || p.startsWith("/join/")) steps.push("join");
  return steps;
}

/** A link a visitor taps to phone or WhatsApp the gym. */
export const isContactHref = (href: string) => /^tel:/i.test(href) || /^https?:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//i.test(href);

export type StepRow = { day: string; step: string; hits: number };
export type StepTotals = Record<SiteStep, number>;

export function sumSteps(rows: StepRow[], fromDay?: string): StepTotals {
  const t = Object.fromEntries(SITE_STEPS.map((s) => [s, 0])) as StepTotals;
  for (const r of rows) if (isSiteStep(r.step) && (!fromDay || r.day >= fromDay)) t[r.step] += r.hits;
  return t;
}

/** Visitors and reach-outs per day, oldest first, with empty days filled in. */
export function dailySeries(rows: StepRow[], days: string[]): { day: string; visit: number; reach: number }[] {
  const by = new Map<string, { visit: number; reach: number }>(days.map((d) => [d, { visit: 0, reach: 0 }]));
  for (const r of rows) {
    const d = by.get(r.day);
    if (d && (r.step === "visit" || r.step === "reach")) d[r.step] += r.hits;
  }
  return days.map((day) => ({ day, ...by.get(day)! }));
}

export type LeadFilter = "new" | "contacted" | "trial" | "joined" | "all";
export type Stage = {
  key: string;
  label: string;
  count: number;
  /** "40% of the step before", or null for the first step. */
  fromPrev: string | null;
  /** One plain sentence: what this number means. */
  meaning: string;
  /** One plain sentence: what to do to move more people past it. */
  todo: string;
  /** Which lead list to open when tapped (pipeline stages only). */
  leads?: LeadFilter;
};

export type FunnelMap = { site: Stage[]; side: { label: string; count: number }[]; desk: Stage[]; leak: string | null; tracking: boolean };

const chain = (stages: Omit<Stage, "fromPrev">[]): Stage[] => stages.map((s, i) => ({ ...s, fromPrev: i === 0 ? null : pct(s.count, stages[i - 1].count) }));

/**
 * The biggest website drop, in plain words. Judged only from 30 visitors and 10 price-page views,
 * so a quiet week doesn't give advice from noise.
 */
export function siteLeak(t: StepTotals): string | null {
  if (t.visit < 30) return null;
  const steps = [{ rate: t.prices / t.visit, text: `Only ${pct(t.prices, t.visit)} of visitors open the prices. Put the offer and a "See prices" button higher on the home page and in every post.` }];
  if (t.prices >= 10) steps.push({ rate: t.reach / t.prices, text: `Only ${pct(t.reach, t.prices)} of people who saw prices called, WhatsApped or filled the form. Make the free trial button bigger on the Membership page.` });
  return steps.sort((a, b) => a.rate - b.rate)[0].text;
}

/** The whole picture for the last 30 days. */
export function funnelMap(site: StepTotals, desk: FunnelRow, uncalled: number): FunnelMap {
  const siteStages = chain([
    { key: "visit", label: "Visited the website", count: site.visit, meaning: "Browser visits to the gym pages (the health portal isn't counted).", todo: "More visits come from posts, Reels and the Google profile linking to the site." },
    { key: "prices", label: "Saw the prices", count: site.prices, meaning: "Visits that opened the Membership or Join page.", todo: "Every post and the home page should have a clear \"See prices\" link." },
    { key: "reach", label: "Contacted you", count: site.reach, meaning: "Visits that tapped Call or WhatsApp, or started the trial form.", todo: "The free trial button and WhatsApp button should be on every page, big and easy to tap." },
  ]);
  const deskStages = chain([
    { key: "leads", label: "Left their number", count: desk.leads, meaning: `Form, WhatsApp and campaign leads saved in Leads.${uncalled ? ` ${uncalled} still not called.` : ""}`, todo: "Call every new lead the same day. Leads called within an hour book far more trials.", leads: "new" },
    { key: "booked", label: "Booked a trial", count: desk.booked, meaning: "Leads with a free-trial time.", todo: "On the first call, offer two trial times: \"today 6 PM or tomorrow 7 AM?\"", leads: "contacted" },
    { key: "came", label: "Came for the trial", count: desk.came, meaning: "Trials the desk marked as Came.", todo: "Mark Came or No-show after every trial, and call no-shows the same evening.", leads: "trial" },
    { key: "joined", label: "Joined", count: desk.joined, meaning: "Marked Joined, or a membership with the same mobile number.", todo: "Ask for the sale at the end of the trial, with the festive offer.", leads: "joined" },
  ]);
  return {
    site: siteStages,
    side: [
      { label: "Tapped Call or WhatsApp", count: site.tap },
      { label: "Started the trial form", count: site.form },
      { label: "Opened the Join page", count: site.join },
    ],
    desk: deskStages,
    leak: siteLeak(site) ?? biggestLeak(desk),
    tracking: site.visit > 0,
  };
}

/** Bar width for a stage, as a share of the first stage; never thinner than a visible sliver. */
export const barWidth = (count: number, top: number) => (top > 0 ? Math.max(4, Math.round((count / top) * 100)) : 4);
