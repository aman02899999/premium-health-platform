import { daysBetween } from "./dates";

export type RetentionMember = { startOn: string; expiresOn: string; reminders: boolean; offersOk: boolean };
export type RetentionSummary = { active: number; due7: number; due8to30: number; lapsed30: number; lapsed31to90: number; lapsedOlder: number; upcoming: number; reminderEligible7: number; winbackEligible90: number };

/** Snapshot of recorded membership dates, not a churn prediction or historical renewal rate. */
export function retentionSummary(members: RetentionMember[], today: string): RetentionSummary {
  const out: RetentionSummary = { active: 0, due7: 0, due8to30: 0, lapsed30: 0, lapsed31to90: 0, lapsedOlder: 0, upcoming: 0, reminderEligible7: 0, winbackEligible90: 0 };
  for (const m of members) {
    if (m.startOn > today) { out.upcoming++; continue; }
    const days = daysBetween(today, m.expiresOn);
    if (days >= 0) {
      out.active++;
      if (days <= 7) { out.due7++; if (m.reminders) out.reminderEligible7++; }
      else if (days <= 30) out.due8to30++;
    } else if (days >= -30) {
      out.lapsed30++;
      if (m.reminders && m.offersOk) out.winbackEligible90++;
    } else if (days >= -90) {
      out.lapsed31to90++;
      if (m.reminders && m.offersOk) out.winbackEligible90++;
    } else out.lapsedOlder++;
  }
  return out;
}
