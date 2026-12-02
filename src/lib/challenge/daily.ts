// Daily tasks (owner, 28 Nov: "add daily task to boost their profile… 30 days → prize").
// Pure rules, no I/O. Days are India dates (YYYY-MM-DD).
//   1. Question of the day: one approved quiz question, the same for everyone that day. This is
//      the task that keeps the streak alive, because the server can check it.
//   2. Workout done: the player ticks it themselves (it can't be checked, so it only adds points).
//   3. Share today's question with a friend (tapping share; also points only).
// A 30-day streak of the question of the day earns one free quiz attempt, automatically.
import { createHash } from "crypto";

export const STREAK_REWARD_DAYS = 30;
export const XP = { question: 10, correct: 5, workout: 5, share: 5, pass: 50, silver: 30, gold: 50 } as const;
export type DailyTask = "workout" | "share";

export function dayOf(now = new Date()): string {
  return new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Current streak: consecutive days with the question of the day answered, ending today, or
 * ending yesterday when today isn't done yet (so the streak doesn't look broken in the morning).
 */
export function streakOf(answeredDays: string[], today: string): number {
  const set = new Set(answeredDays);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** True on the day a streak reaches 30, 60, 90… (each earns one attempt). */
export function earnsStreakReward(streakIncludingToday: number): boolean {
  return streakIncludingToday > 0 && streakIncludingToday % STREAK_REWARD_DAYS === 0;
}

const h = (s: string) => createHash("sha256").update(s).digest();

/** The question of the day: the same for everyone on a day, from the approved pool (ids sorted). */
export function pickDaily<T extends { id: string }>(day: string, pool: T[]): T | null {
  if (!pool.length) return null;
  const sorted = [...pool].sort((a, b) => a.id.localeCompare(b.id));
  return sorted[h(`daily:${day}`).readUInt32BE(0) % sorted.length];
}

/** Option order for one player on one day: shuffled, but stable if they reload. */
export function dailyOrder(userId: string, day: string, n = 4): number[] {
  const seed = h(`order:${userId}:${day}`);
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = seed[i] % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export type RoyalRank = { id: string; label: string; min: number; next: number | null };
export const RANKS: { id: string; label: string; min: number }[] = [
  { id: "rookie", label: "Rookie", min: 0 },
  { id: "regular", label: "Regular", min: 150 },
  { id: "pro", label: "Pro", min: 500 },
  { id: "elite", label: "Elite", min: 1200 },
  { id: "royal", label: "Royal", min: 2500 },
];

export function rankFor(xp: number): RoyalRank {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].min) i++;
  return { ...RANKS[i], next: RANKS[i + 1]?.min ?? null };
}

export type DayRow = { day: string; correct: boolean | null; workout: boolean; share: boolean };

/** Points from daily tasks plus quiz passes (best tier per level per month counts once). */
export function xpOf(days: DayRow[], passes: { tier: "gold" | "silver" | "bronze" }[]): number {
  let xp = 0;
  for (const d of days) {
    if (d.correct !== null) xp += XP.question + (d.correct ? XP.correct : 0);
    if (d.workout) xp += XP.workout;
    if (d.share) xp += XP.share;
  }
  for (const p of passes) xp += XP.pass + (p.tier === "gold" ? XP.gold : p.tier === "silver" ? XP.silver : 0);
  return xp;
}
