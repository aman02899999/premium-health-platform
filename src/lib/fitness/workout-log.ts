// Pure rules for the members' workout log (saved under the "rfc-workout-log" sync key).

export type Effort = "easy" | "good" | "hard";

export type WorkoutLogEntry = {
  /** Unique per entry: ISO timestamp + routine slug. */
  id: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
  slug: string;
  title: string;
  minutes: number;
  rounds: number;
  effort?: Effort;
};

/** Keep the log well under the 200 KB per-row limit in public.user_data. */
export const MAX_LOG_ENTRIES = 400;

const byNewest = (a: WorkoutLogEntry, b: WorkoutLogEntry) => b.id.localeCompare(a.id);

export function addLog(list: WorkoutLogEntry[], entry: WorkoutLogEntry): WorkoutLogEntry[] {
  return [entry, ...list.filter((x) => x.id !== entry.id)].sort(byNewest).slice(0, MAX_LOG_ENTRIES);
}

/** Signing in on a device with workouts logged while signed out: keep both, no duplicates. */
export function mergeLogs(cloud: WorkoutLogEntry[], local: WorkoutLogEntry[]): WorkoutLogEntry[] {
  const seen = new Map<string, WorkoutLogEntry>();
  for (const e of [...(Array.isArray(local) ? local : []), ...(Array.isArray(cloud) ? cloud : [])]) seen.set(e.id, e);
  return [...seen.values()].sort(byNewest).slice(0, MAX_LOG_ENTRIES);
}

const dayBefore = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
};

/**
 * Days in a row with at least one workout, ending today or yesterday (so the streak isn't
 * lost before you've had a chance to train today).
 */
export function streak(list: WorkoutLogEntry[], today: string): number {
  const days = new Set(list.map((e) => e.date));
  let day = days.has(today) ? today : dayBefore(today);
  let n = 0;
  while (days.has(day)) {
    n++;
    day = dayBefore(day);
  }
  return n;
}

/** Workouts and minutes in the 7 days ending today. */
export function lastSevenDays(list: WorkoutLogEntry[], today: string) {
  let from = today;
  for (let i = 0; i < 6; i++) from = dayBefore(from);
  const recent = list.filter((e) => e.date >= from && e.date <= today);
  return { workouts: recent.length, minutes: recent.reduce((t, e) => t + (e.minutes || 0), 0) };
}

/** Local calendar date (the member's own day, not UTC). */
export function localDate(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
