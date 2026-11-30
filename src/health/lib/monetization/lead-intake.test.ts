import { describe, expect, it } from "vitest";
import { parseHealthLead } from "./lead-intake";

const ok = { name: " Priya Sharma ", email: "Priya@Example.com", phone: "+91 98111 22233", service: "diet-consultation", message: "Need a PCOS-friendly plan", consent: true, page: "/health/consultation" };

describe("parseHealthLead", () => {
  it("turns a consultation form into a lead for Admin → Leads", () => {
    expect(parseHealthLead(ok)).toEqual({
      name: "Priya Sharma",
      phone: "9811122233",
      email: "priya@example.com",
      goal: "Diet consultation",
      interest: "diet",
      source: "health-diet-consultation",
      message: "Need a PCOS-friendly plan · from /health/consultation",
    });
    expect(parseHealthLead({ ...ok, service: "corporate-wellness" })).toMatchObject({ goal: "Corporate wellness", interest: "other", source: "health-corporate-wellness" });
    expect(parseHealthLead({ ...ok, service: "fitness-consultation" })).toMatchObject({ interest: "pt" });
    expect(parseHealthLead({ ...ok, email: "" })).toMatchObject({ email: null });
  });

  it("needs a name, a valid mobile, consent and a known service", () => {
    expect(parseHealthLead({ ...ok, name: "A" })).toBe("Please enter your name.");
    expect(parseHealthLead({ ...ok, phone: "" })).toBe("Please enter a valid mobile number (India: 10 digits; elsewhere: +country code and number).");
    expect(parseHealthLead({ ...ok, phone: "12345 67890" })).toBe("Please enter a valid mobile number (India: 10 digits; elsewhere: +country code and number).");
    expect(parseHealthLead({ ...ok, email: "not-an-email" })).toBe("Please enter a valid email, or leave it blank.");
    expect(parseHealthLead({ ...ok, consent: false })).toBe("Please tick the box so we can contact you.");
    expect(parseHealthLead({ ...ok, service: "anything" })).toMatchObject({ source: "health-general", goal: "General enquiry" });
    expect(parseHealthLead(null)).toBe("Invalid request");
  });

  it("preserves international numbers without Indian truncation", () => {
    expect(parseHealthLead({...ok,phone:"+44 7911 123456"})).toMatchObject({phone:"+447911123456"});
    expect(parseHealthLead({...ok,phone:"+1 (415) 555-0123"})).toMatchObject({phone:"+14155550123"});
    expect(typeof parseHealthLead({...ok,phone:"447911123456"})).toBe("string");
    expect(typeof parseHealthLead({...ok,phone:"+91 1234567890"})).toBe("string");
    expect(parseHealthLead({...ok,service:"constructor"})).toMatchObject({source:"health-general"});
  });

  it("keeps within the leads table's limits", () => {
    const long = parseHealthLead({ ...ok, name: "x".repeat(200), message: "m".repeat(2000), page: "/p".repeat(200) });
    expect(typeof long === "object" && long.name.length).toBe(80);
    expect(typeof long === "object" && long.message.length).toBeLessThanOrEqual(600);
  });
});
