import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { trialSlots } from "@/lib/growth/trials";

const mocks = vi.hoisted(() => ({
  configured: true,
  insert: vi.fn(),
  save: vi.fn(),
  after: vi.fn(),
  attribute: vi.fn(),
  hours: [
    { days: "Monday – Saturday", open: "05:30", close: "11:00" },
    { days: "Monday – Saturday", open: "16:00", close: "22:00" },
  ],
}));
vi.mock("@/health/db", () => ({ get isDbConfigured() { return mocks.configured; } }));
vi.mock("@/lib/content/store", () => ({ getContent: async () => ({ business: { hours: mocks.hours } }), saveLead: mocks.save }));
vi.mock("@/lib/growth/leads", () => ({ insertLead: mocks.insert }));
vi.mock("@/lib/growth/hooks", () => ({ afterLeadSaved: vi.fn() }));
vi.mock("@/lib/growth/marketing", () => ({ recordEmailConsent: vi.fn() }));
vi.mock("@/lib/growth/meta-capi", () => ({ browserContext: () => ({}), sendCapiEvent: vi.fn() }));
vi.mock("@/lib/attribution-store", () => ({ attributeFromRequest: mocks.attribute }));
vi.mock("next/server", () => ({ NextResponse: { json: Response.json }, after: mocks.after }));

const send = (id: string, slot = {}) => POST(new Request("http://example.test/api/leads", {
  method: "POST",
  headers: { "x-forwarded-for": id },
  body: JSON.stringify({ name: "Fixture Visitor", phone: "0000000000", ...slot }),
}));

describe("trial lead confirmations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03T05:00:00Z"));
    mocks.configured = true;
    mocks.insert.mockResolvedValue("fixture-lead");
  });
  afterEach(() => vi.useRealTimers());

  it("returns fresh choices for an expired slot without writing a lead", async () => {
    const response = await send("expired", { trialDate: "2020-01-01", trialTime: "06:00" });
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "trial_slot_unavailable", slots: expect.any(Array) });
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.after).not.toHaveBeenCalled();
  });

  it("confirms an actual saved time only when the scheduled lead is persisted", async () => {
    const day = trialSlots(mocks.hours)[0];
    const response = await send("confirmed", { trialDate: day.date, trialTime: day.times[0] });
    expect(response.status).toBe(200);
    const { trialAt } = await response.json();
    expect(typeof trialAt).toBe("string");
    expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ trialAt }));
  });

  it("does not show a booking for a request saved without a slot", async () => {
    const day = trialSlots(mocks.hours)[0];
    mocks.configured = false;
    const response = await send("fallback", { trialDate: day.date, trialTime: day.times[0] });
    expect(await response.json()).toEqual({ ok: true, trialAt: null });
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.after).not.toHaveBeenCalled();
    expect(mocks.save).toHaveBeenCalledOnce();
  });
});
