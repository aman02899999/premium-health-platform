import { describe, expect, it } from "vitest";
import { retentionSummary, type RetentionMember } from "./retention";
import { addDays } from "./dates";

const today = "2026-12-02";
const member = (days: number, extra: Partial<RetentionMember> = {}): RetentionMember => ({
  startOn: "2026-01-01", expiresOn: addDays(today, days), reminders: true, offersOk: true, ...extra,
});
describe("retention snapshot", () => {
  it("classifies exact renewal and lapsed boundaries without double counting segments", () => {
    const result = retentionSummary([0, 7, 8, 30, 31, -1, -30, -31, -90, -91].map(d => member(d)), today);
    expect(result).toEqual({active:5,due7:2,due8to30:2,lapsed30:2,lapsed31to90:2,lapsedOlder:1,upcoming:0,reminderEligible7:2,winbackEligible90:4});
  });
  it("separates upcoming memberships and respects reminder and offer preferences", () => {
    expect(retentionSummary([
      member(7,{reminders:false}), member(-1,{offersOk:false}), member(-31,{reminders:false}),
      member(-90), member(30,{startOn:addDays(today,1)}),
    ],today)).toMatchObject({active:1,due7:1,reminderEligible7:0,lapsed30:1,lapsed31to90:2,winbackEligible90:1,upcoming:1});
  });
  it("returns zero counts for an empty register", () => {
    expect(Object.values(retentionSummary([],today)).every(n => n === 0)).toBe(true);
  });
});
