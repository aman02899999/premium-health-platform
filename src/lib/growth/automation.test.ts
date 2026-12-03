import { describe, expect, it } from "vitest";
import { DIET_PLANS, dietPlan } from "./config";
import { intakeToProfile, parseDietOrder } from "./diet-intake";
import { bannerFor, emailHtml, emailText, noMarkup, splitCta } from "./email-html";
import { nurtureDrafts, steps, type NurtureBiz, type NurtureLead } from "./nurture";
import { DEFAULT_PROFILE } from "@/lib/diet-pro/defaults";
import { bookAccessEmail, dietPlanEmail, dietPlanWhatsApp, dietReceivedEmail } from "./messages";

const biz: NurtureBiz = { name: "Royal Fitness Club", phone: "+91 88518 30081", whatsapp: "918851830081", siteUrl: "https://example.in", coach: "Coach Aman Sharma", membershipFrom: 2000 };
const lead = (interest: NurtureLead["interest"], createdAt = "2026-10-08T06:00:00Z"): NurtureLead => ({ id: `id-${interest}`, name: "Priya Verma", email: "Priya@Example.com", interest, createdAt });

describe("diet plan packages", () => {
  it("are priced on the server, with the 3-month plan at ₹2,999 and a safe default", () => {
    expect(dietPlan("3m")).toMatchObject({ priceRupees: 2999, checkIns: 6, popular: true });
    expect(dietPlan("nope").id).toBe("starter");
    expect(DIET_PLANS.map((p) => p.priceRupees)).toEqual([49, 999, 1999, 2999, 4999, 5999]);
    expect(dietPlan("trial")).toMatchObject({ priceRupees: 49, trial: true });
  });
});

describe("order form", () => {
  const base = { name: "Priya Verma", phone: "9876543210", email: "priya@example.com", age: 30, sex: "female", heightCm: 160, weightKg: 70, goal: "fat-loss", diet: "veg", activity: "light", consent: true };
  it("keeps the plan, measurements, workout details and marketing choice", () => {
    const r = parseDietOrder({ ...base, plan: "3m", marketing: true, neckCm: "33", waistCm: 86, hipCm: 102.3, targetWeightKg: 60, trainingDays: 4, trainTime: "07:15", setting: "home", medicines: "thyroxine 50 mcg" });
    if (typeof r === "string") throw new Error(r);
    expect(r.plan).toBe("3m");
    expect(r.buyer.marketing).toBe(true);
    expect(r.intake).toMatchObject({ neckCm: 33, waistCm: 86, hipCm: 102.5, targetWeightKg: 60, trainingDays: 4, trainTime: "07:15", setting: "home", medicines: "thyroxine 50 mcg" });
  });
  it("drops implausible numbers instead of guessing; email is required (it is the dashboard login), marketing is opt-in", () => {
    expect(parseDietOrder({ ...base, email: "" })).toMatch(/email/);
    const r = parseDietOrder({ ...base, plan: "free-plan", waistCm: 5, trainingDays: 9, trainTime: "25:00" });
    if (typeof r === "string") throw new Error(r);
    expect(r.plan).toBe("starter");
    expect(r.buyer.marketing).toBe(false);
    expect(r.intake.waistCm).toBeUndefined();
    expect(r.intake.trainingDays).toBeUndefined();
    expect(r.intake.trainTime).toBeUndefined();
  });
  it("maps the answers onto a Diet Pro profile, guessing training days from activity", () => {
    const r = parseDietOrder({ ...base, waistCm: 86, neckCm: 33, hipCm: 102, goal: "gain" });
    if (typeof r === "string") throw new Error(r);
    const p = intakeToProfile("Priya Verma", r.intake, DEFAULT_PROFILE);
    expect(p.m).toEqual({ neck: 33, waist: 86, hip: 102 });
    expect(p.trainingDays).toBe(2); // "light"
    expect(p.ratePct).toBe(0.5); // gain default, not the fat-loss default
  });
});

describe("marketing emails", () => {
  it("each interest has its own sequence with one clear next step", () => {
    expect(steps("diet", lead("diet"), biz).map((s) => s.day)).toEqual([0, 2, 5, 9]);
    expect(steps("pt", lead("pt"), biz).map((s) => s.day)).toEqual([0, 3, 7]);
    expect(steps("membership", lead("membership"), biz).map((s) => s.day)).toEqual([0, 3, 7]);
    expect(steps("diet", lead("diet"), biz)[0].cta.url).toBe("https://example.in/diet-chart?plan=3m#order");
    expect(steps("diet", lead("diet"), biz)[0].body).toContain("₹2,999");
    expect(steps("membership", lead("membership"), biz)[0].body).toContain("₹2,000 a month");
    expect(steps("pt", lead("pt"), biz)[0].cta.url).toMatch(/^https:\/\/wa\.me\/918851830081\?text=/);
  });
  it("sends the email due today, catching up within 2 days, once per lead and step", () => {
    const d0 = nurtureDrafts("2026-10-08", [lead("diet")], biz);
    expect(d0).toHaveLength(1);
    expect(d0[0]).toMatchObject({ channel: "email", to: "priya@example.com", kind: "nurture-diet-0", dedupeKey: "nurture-diet-0:id-diet" });
    expect(nurtureDrafts("2026-10-12", [lead("diet")], biz).map((d) => d.kind)).toEqual(["nurture-diet-1"]); // day 4 = day-2 email, caught up
    expect(nurtureDrafts("2026-10-25", [lead("diet")], biz)).toHaveLength(0);
  });
  it("never promises results or calls itself a cure", () => {
    const all = (["diet", "pt", "membership"] as const).flatMap((i) => steps(i, lead(i), biz)).map((s) => `${s.subject} ${s.body}`.toLowerCase()).join(" ");
    expect(all).not.toMatch(/guarantee|\bcure|lose \d+ ?kg in/);
  });
});

describe("email layout", () => {
  it("turns the stored CTA into a button and escapes text", () => {
    const body = "Hi <b>Priya</b>,\n\n• one\n• two\n[[CTA:Start my plan|https://example.in/diet-chart?plan=3m]]";
    expect(splitCta(body).cta).toEqual({ label: "Start my plan", url: "https://example.in/diet-chart?plan=3m" });
    const html = emailHtml(body, { brand: "Royal Fitness Club", footer: "Footer", unsubscribeUrl: "https://example.in/api/unsubscribe?e=x&t=y" });
    expect(html).toContain("&lt;b&gt;Priya&lt;/b&gt;");
    expect(html).toContain("&#10003;"); // the • lines become a ticked list
    expect(html).toContain('href="https://example.in/diet-chart?plan=3m"');
    expect(html).toContain("Unsubscribe");
    expect(emailText(body, "Footer")).toContain("Start my plan: https://example.in/diet-chart?plan=3m");
  });
});

describe("personal layout (order, plan and booking emails)", () => {
  it("is branded and has a button, but no promotions: no meme, quick links or unsubscribe", () => {
    const body = "Hi <b>Priya</b>,\n\nYour plan is attached.\n[[MEME:Top|Bottom]]\n[[CTA:Message your coach|https://wa.me/918851830081]]";
    const html = emailHtml(body, { brand: "Royal Fitness Club", footer: "Royal Fitness Club, Noida", style: "personal", siteUrl: "https://x.in", kind: "diet-plan-email", links: { site: "https://x.in", join: "https://x.in/membership" } });
    expect(html).toContain("&lt;b&gt;Priya&lt;/b&gt;");
    expect(html).toContain('href="https://wa.me/918851830081"');
    expect(html).toContain("https://x.in/brand/logo-mark.png");
    expect(html).toContain("https://x.in/brand/banners/diet.jpg");
    expect(html).toContain("Top"); // memes show here too; quick links and unsubscribe don't
    expect(html).not.toMatch(/Unsubscribe|Join online/);
  });
});

describe("email markup", () => {
  it("never turns a token inside a line (for example in a typed name) into the main button", () => {
    const body = "Hi [[CTA:Confirm|https://evil.example/pay]],\n\nYour trial is booked.\n[[CTA:Get directions|https://maps.example/x]]";
    expect(splitCta(body).cta).toEqual({ label: "Get directions", url: "https://maps.example/x" });
    expect(splitCta("Hi [[CTA:Confirm|https://evil.example/pay]],").cta).toBeNull();
  });

  it("noMarkup breaks up markers in visitor text so it stays plain words", () => {
    const typed = noMarkup("[[CTA:Confirm|https://evil.example/pay]]");
    expect(typed).not.toContain("[[");
    expect(splitCta(`Review:\n${typed}`).cta).toBeNull();
    expect(emailHtml(`Review:\n${typed}`, { brand: "b", footer: "f" })).not.toContain('href="https://evil.example');
  });

  it("finds a button anywhere in the body, not only on the last line", () => {
    const body = "Hi,\n\n[[CTA:Finish my order|https://x.in/pay]]\n\nCoach Aman\nRoyal Fitness Club";
    expect(splitCta(body)).toEqual({ text: "Hi,\n\nCoach Aman\nRoyal Fitness Club", cta: { label: "Finish my order", url: "https://x.in/pay" } });
    const html = emailHtml(body, { brand: "Royal Fitness Club", footer: "f" });
    expect(html).toContain('href="https://x.in/pay"');
    expect(html).not.toContain("[[");
    expect(emailText(body, "f")).toContain("Finish my order: https://x.in/pay\n\nCoach Aman");
  });
  it("renders meme cards in offers but not in coach alerts", () => {
    const body = "Hi\n[[MEME:Me: I'll start Monday|Also me 😐]]";
    expect(emailHtml(body, { brand: "B", footer: "f", style: "newsletter" })).toContain("Also me 😐");
    expect(emailHtml(body, { brand: "B", footer: "f", style: "internal" })).not.toContain("Also me");
    expect(emailText(body, "f")).toContain("Me: I'll start Monday\nAlso me 😐");
  });
  it("picks the banner from the email kind, or the body's [[HERO]]", () => {
    expect(bannerFor("nurture-campaign")).toBe("offer");
    expect(bannerFor("trial-booked-email")).toBe("trial");
    expect(bannerFor("admin-digest")).toBeNull();
    expect(emailHtml("Hi\n[[HERO:welcome]]", { brand: "B", footer: "f", siteUrl: "https://x.in", style: "newsletter" })).toContain("/brand/banners/welcome.jpg");
  });
});

describe("plan delivery messages", () => {
  const o = { id: "o1", name: "Priya Verma", phone: "9876543210", email: "Priya@Example.com" };
  const b = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://example.in" };
  it("WhatsApp carries the PDF as the template's document; email attaches it", () => {
    const wa = dietPlanWhatsApp(o, "3-Month Transformation", "orders/o1/a.pdf", b);
    expect(wa).toMatchObject({ channel: "whatsapp", to: "919876543210", template: "rfc_diet_plan_ready", attachment: "orders/o1/a.pdf" });
    expect(wa.params).toEqual(["Priya", "3-Month Transformation", "Royal Fitness Club"]);
    const em = dietPlanEmail(o, "3-Month Transformation", "orders/o1/a.pdf", { ...b, coach: "Coach Aman Sharma" });
    expect(em).toMatchObject({ channel: "email", to: "priya@example.com", attachment: "orders/o1/a.pdf" });
    expect(em.subject).toContain("3-Month Transformation");
    // A new file (coach edits) is a new message; the same file is never sent twice.
    expect(dietPlanEmail(o, "x", "orders/o1/b.pdf", { ...b, coach: "c" }).dedupeKey).not.toBe(em.dedupeKey);
    expect(dietReceivedEmail(o, "3-Month Transformation", "48 hours", b).body).toContain("48 hours");
  });
});

describe("library receipt", () => {
  const b = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://example.in" };
  const order = { id: "b1", name: "Priya Verma", email: "Priya@Example.com", title: "Complete Library", amountPaise: 49900, accessToken: "tok_abcdefghijklmnopqrstuv", razorpayPaymentId: "pay_123" };
  it("emails the download link and payment id once per order", () => {
    const em = bookAccessEmail(order, b, { days: 365, downloads: 5 });
    expect(em).toMatchObject({ channel: "email", to: "priya@example.com", kind: "book-access-email", dedupeKey: "book-access-email:b1" });
    expect(em.subject).toContain("Complete Library");
    expect(em.body).toContain("https://example.in/library/access/tok_abcdefghijklmnopqrstuv");
    expect(em.body).toContain("pay_123");
    expect(em.body).toContain("₹499");
    expect(em.body).toContain("https://example.in/library/recover");
    expect(em.body).toContain("5 times");
  });
});
