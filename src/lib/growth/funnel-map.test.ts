import { describe, expect, it } from "vitest";
import { barWidth, dailySeries, funnelMap, isContactHref, isSiteStep, siteLeak, stepsForPath, sumSteps } from "./funnel-map";

const desk = { source: "All", leads: 16, booked: 4, came: 2, joined: 1, onlineRupees: 0 };

describe("which website steps a page counts", () => {
  it("counts every gym page as a visit, and Membership/Join as seeing prices", () => {
    expect(stepsForPath("/")).toEqual(["visit"]);
    expect(stepsForPath("/programs")).toEqual(["visit"]);
    expect(stepsForPath("/membership")).toEqual(["visit", "prices"]);
    expect(stepsForPath("/membership/")).toEqual(["visit", "prices"]);
    expect(stepsForPath("/join?plan=monthly")).toEqual(["visit", "prices", "join"]);
  });

  it("never counts owner, member or health-portal pages", () => {
    for (const p of ["/admin", "/admin/growth", "/account", "/api/leads", "/health", "/health/blog/x", "/hi/health/blog"]) expect(stepsForPath(p)).toEqual([]);
  });

  it("only accepts known step names from the browser", () => {
    expect(isSiteStep("visit")).toBe(true);
    expect(isSiteStep("reach")).toBe(true);
    expect(isSiteStep("drop table")).toBe(false);
    expect(isSiteStep(5)).toBe(false);
  });

  it("recognises Call and WhatsApp links, and nothing else", () => {
    expect(isContactHref("tel:+918851830081")).toBe(true);
    expect(isContactHref("https://wa.me/919266840289?text=hi")).toBe(true);
    expect(isContactHref("https://api.whatsapp.com/send?phone=91")).toBe(true);
    expect(isContactHref("https://www.instagram.com/royalfitness93_")).toBe(false);
    expect(isContactHref("/contact")).toBe(false);
  });
});

describe("adding up the counts", () => {
  const rows = [
    { day: "2026-11-01", step: "visit", hits: 10 },
    { day: "2026-11-20", step: "visit", hits: 5 },
    { day: "2026-11-20", step: "reach", hits: 2 },
    { day: "2026-11-20", step: "bogus", hits: 99 },
  ];

  it("sums known steps and ignores unknown ones", () => {
    const t = sumSteps(rows);
    expect(t.visit).toBe(15);
    expect(t.reach).toBe(2);
    expect(Object.keys(t)).not.toContain("bogus");
  });

  it("can start from a day", () => {
    expect(sumSteps(rows, "2026-11-10").visit).toBe(5);
  });

  it("fills empty days for the chart", () => {
    expect(dailySeries(rows, ["2026-11-19", "2026-11-20"])).toEqual([
      { day: "2026-11-19", visit: 0, reach: 0 },
      { day: "2026-11-20", visit: 5, reach: 2 },
    ]);
  });
});

describe("the funnel map", () => {
  const site = { visit: 200, prices: 60, join: 10, tap: 12, form: 6, reach: 15 };

  it("chains each stage to the one before it", () => {
    const m = funnelMap(site, desk, 3);
    expect(m.site.map((s) => [s.count, s.fromPrev])).toEqual([
      [200, null],
      [60, "30%"],
      [15, "25%"],
    ]);
    expect(m.desk.map((s) => [s.count, s.fromPrev])).toEqual([
      [16, null],
      [4, "25%"],
      [2, "50%"],
      [1, "50%"],
    ]);
    expect(m.desk[0].meaning).toContain("3 still not called");
    expect(m.side.map((s) => s.count)).toEqual([12, 6, 10]);
    expect(m.tracking).toBe(true);
  });

  it("names the weakest website step once there is enough traffic", () => {
    expect(siteLeak(site)).toMatch(/^Only 25% of people who saw prices/);
    expect(siteLeak({ ...site, prices: 20, reach: 15 })).toMatch(/^Only 10% of visitors open the prices/);
    expect(siteLeak({ ...site, visit: 29 })).toBeNull();
  });

  it("falls back to the pipeline's leak while the website counter is new", () => {
    const m = funnelMap({ visit: 0, prices: 0, join: 0, tap: 0, form: 0, reach: 0 }, desk, 0);
    expect(m.tracking).toBe(false);
    expect(m.leak).toMatch(/book a trial/);
  });

  it("keeps bars visible and proportional", () => {
    expect(barWidth(200, 200)).toBe(100);
    expect(barWidth(60, 200)).toBe(30);
    expect(barWidth(0, 200)).toBe(4);
    expect(barWidth(5, 0)).toBe(4);
  });
});
