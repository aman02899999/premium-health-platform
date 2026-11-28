import { describe, expect, it } from "vitest";
import { addDays, dailyOrder, dayOf, earnsStreakReward, pickDaily, rankFor, streakOf, xpOf } from "./daily";

describe("daily tasks", () => {
  it("uses the India date", () => {
    expect(dayOf(new Date("2026-11-30T18:29:00Z"))).toBe("2026-11-30");
    expect(dayOf(new Date("2026-11-30T18:31:00Z"))).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });

  it("counts a streak ending today, or yesterday when today isn't done yet", () => {
    const days = ["2026-12-01", "2026-12-02", "2026-12-03"];
    expect(streakOf(days, "2026-12-03")).toBe(3);
    expect(streakOf(days, "2026-12-04")).toBe(3);
    expect(streakOf(days, "2026-12-05")).toBe(0);
    expect(streakOf(["2026-12-01", "2026-12-03"], "2026-12-03")).toBe(1);
  });

  it("rewards every 30th day of a streak", () => {
    expect([29, 30, 31, 60].map(earnsStreakReward)).toEqual([false, true, false, true]);
    expect(earnsStreakReward(0)).toBe(false);
  });

  it("gives everyone the same question on a day and a stable option order per player", () => {
    const pool = [{ id: "b002" }, { id: "b001" }, { id: "b003" }];
    expect(pickDaily("2026-12-01", pool)).toEqual(pickDaily("2026-12-01", [...pool].reverse()));
    expect(pickDaily("2026-12-01", [])).toBeNull();
    const o = dailyOrder("u1", "2026-12-01");
    expect([...o].sort()).toEqual([0, 1, 2, 3]);
    expect(dailyOrder("u1", "2026-12-01")).toEqual(o);
  });

  it("adds up points and ranks", () => {
    const xp = xpOf(
      [
        { day: "2026-12-01", correct: true, workout: true, share: true },
        { day: "2026-12-02", correct: false, workout: false, share: false },
        { day: "2026-12-03", correct: null, workout: true, share: false },
      ],
      [{ tier: "gold" }],
    );
    expect(xp).toBe(25 + 10 + 5 + 100);
    expect(rankFor(0)).toMatchObject({ id: "rookie", next: 150 });
    expect(rankFor(150)).toMatchObject({ id: "regular", next: 500 });
    expect(rankFor(9999)).toMatchObject({ id: "royal", next: null });
  });
});
