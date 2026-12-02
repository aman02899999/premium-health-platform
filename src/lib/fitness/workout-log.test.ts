import { describe, expect, it } from "vitest";
import { addLog, lastSevenDays, MAX_LOG_ENTRIES, mergeLogs, streak, type WorkoutLogEntry } from "./workout-log";

const e = (date: string, n = 0, slug = "core-strength-15"): WorkoutLogEntry => ({ id: `${date}T0${n}:00:00.000Z-${slug}`, date, slug, title: "Core", minutes: 15, rounds: 2 });

describe("workout log", () => {
  it("adds newest first and replaces an entry with the same id", () => {
    const list = addLog(addLog([], e("2026-12-01")), e("2026-12-02"));
    expect(list.map((x) => x.date)).toEqual(["2026-12-02", "2026-12-01"]);
    expect(addLog(list, { ...e("2026-12-02"), effort: "hard" })).toHaveLength(2);
  });

  it("caps the log size", () => {
    let list: WorkoutLogEntry[] = [];
    for (let i = 0; i < MAX_LOG_ENTRIES + 5; i++) list = addLog(list, { ...e("2026-01-01"), id: `x${String(i).padStart(4, "0")}` });
    expect(list).toHaveLength(MAX_LOG_ENTRIES);
  });

  it("merges cloud and local without duplicates", () => {
    const merged = mergeLogs([e("2026-12-01"), e("2026-12-02")], [e("2026-12-02"), e("2026-12-03")]);
    expect(merged.map((x) => x.date)).toEqual(["2026-12-03", "2026-12-02", "2026-12-01"]);
    expect(mergeLogs(null as unknown as WorkoutLogEntry[], [e("2026-12-01")])).toHaveLength(1);
  });

  it("counts a streak ending today or yesterday", () => {
    const list = [e("2026-12-02"), e("2026-12-01"), e("2026-12-01", 1), e("2026-11-30"), e("2026-11-27")];
    expect(streak(list, "2026-12-02")).toBe(3);
    expect(streak(list, "2026-12-03")).toBe(3);
    expect(streak(list, "2026-12-04")).toBe(0);
    expect(streak([e("2026-03-01"), e("2026-02-28")], "2026-03-01")).toBe(2);
  });

  it("sums the last 7 days", () => {
    const list = [e("2026-12-02"), e("2026-11-26"), e("2026-11-25")];
    expect(lastSevenDays(list, "2026-12-02")).toEqual({ workouts: 2, minutes: 30 });
  });
});
