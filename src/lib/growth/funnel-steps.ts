import "server-only";
import { pool } from "@/health/db";
import { addDays } from "./dates";
import type { SiteStep, StepRow } from "./funnel-map";

// The website side of the funnel map on public.funnel_steps_daily: one counter per India day and step.

export async function countStep(day: string, step: SiteStep): Promise<void> {
  await pool.query(
    `insert into public.funnel_steps_daily (day, step, hits) values ($1, $2, 1)
     on conflict (day, step) do update set hits = public.funnel_steps_daily.hits + 1`,
    [day, step],
  );
}

/** The last `days` India days, today included. */
export async function stepRows(today: string, days = 30): Promise<StepRow[]> {
  const { rows } = await pool.query<{ day: string; step: string; hits: number }>(
    `select to_char(day, 'YYYY-MM-DD') as day, step, hits from public.funnel_steps_daily where day > $1::date order by day`,
    [addDays(today, -days)],
  );
  return rows;
}
