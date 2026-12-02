// The /health consultation, partner and advertise forms: what the visitor sent, cleaned into a row
// for public.leads, so it shows up in Admin → Leads next to the gym's enquiries.

const SERVICES = {
  "diet-consultation": { goal: "Diet consultation", interest: "diet" },
  "fitness-consultation": { goal: "Fitness consultation", interest: "pt" },
  "wellness-consultation": { goal: "Wellness consultation", interest: "other" },
  "health-package": { goal: "Health package", interest: "other" },
  "clinic-inquiry": { goal: "Clinic enquiry", interest: "other" },
  "corporate-wellness": { goal: "Corporate wellness", interest: "other" },
  general: { goal: "General enquiry", interest: "other" },
} as const;

export type HealthLead = { name: string; phone: string; email: string | null; goal: string; interest: string; source: string; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** A clean lead, or a message for the visitor. */
export function parseHealthLead(body: unknown): HealthLead | string {
  if (!body || typeof body !== "object") return "Invalid request";
  const b = body as Record<string, unknown>;
  const name = str(b.name).slice(0, 80);
  if (name.length < 2) return "Please enter your name.";
  // Keep international contact numbers intact; never truncate to an Indian number.
  const raw = str(b.phone).replace(/[\s()-]/g, "");
  const indian = raw.replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  const phone = /^[6-9]\d{9}$/.test(indian) ? indian : /^\+[1-9]\d{7,14}$/.test(raw) && !raw.startsWith("+91") ? raw : "";
  if (!phone) return "Please enter a valid mobile number (India: 10 digits; elsewhere: +country code and number).";
  const email = str(b.email).toLowerCase().slice(0, 120);
  if (email && !EMAIL_RE.test(email)) return "Please enter a valid email, or leave it blank.";
  if (b.consent !== true) return "Please tick the box so we can contact you.";
  const key = (Object.prototype.hasOwnProperty.call(SERVICES,str(b.service)) ? str(b.service) : "general") as keyof typeof SERVICES;
  const page = str(b.page).slice(0, 120);
  const message = [str(b.message), page ? `from ${page}` : ""].filter(Boolean).join(" · ").slice(0, 600);
  return { name, phone, email: email || null, goal: SERVICES[key].goal, interest: SERVICES[key].interest, source: `health-${key}`, message };
}
