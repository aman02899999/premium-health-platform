"use client";

import Link from "next/link";
import { Flame, CalendarCheck, Timer } from "lucide-react";
import { useStored } from "@/components/hub/useStored";
import { lastSevenDays, localDate, mergeLogs, streak, type WorkoutLogEntry } from "@/lib/fitness/workout-log";
import { shortDate } from "@/lib/member-data";

export function WorkoutLogPanel() {
  const [log] = useStored<WorkoutLogEntry[]>("rfc-workout-log", [], mergeLogs);
  const list = Array.isArray(log) ? log : [];
  const today = localDate();
  const week = lastSevenDays(list, today);
  const days = streak(list, today);

  return (
    <div id="my-log" className="glass scroll-mt-28 rounded-3xl p-6">
      <h2 className="font-display text-2xl text-white">My workout log</h2>
      <p className="mt-1 text-sm text-white/55">
        Finish any workout and tap how it felt to log it. <Link href="/account?next=/workouts" className="underline">Sign in</Link> to keep your log on every device.
      </p>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-black/25 p-3">
          <Flame className="mx-auto h-5 w-5 text-brand" />
          <p className="font-display text-2xl text-white">{days}</p>
          <p className="text-xs text-white/55">day streak</p>
        </div>
        <div className="rounded-2xl bg-black/25 p-3">
          <CalendarCheck className="mx-auto h-5 w-5 text-sky" />
          <p className="font-display text-2xl text-white">{week.workouts}</p>
          <p className="text-xs text-white/55">workouts, 7 days</p>
        </div>
        <div className="rounded-2xl bg-black/25 p-3">
          <Timer className="mx-auto h-5 w-5 text-emerald-300" />
          <p className="font-display text-2xl text-white">{week.minutes}</p>
          <p className="text-xs text-white/55">minutes, 7 days</p>
        </div>
      </div>
      {list.length === 0 ? (
        <p className="mt-5 text-sm text-white/60">Nothing logged yet. Pick a workout below and press Start.</p>
      ) : (
        <ul className="mt-5 divide-y divide-white/10">
          {list.slice(0, 10).map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
              <span className="w-16 shrink-0 text-white/50">{shortDate(e.date, today)}</span>
              <Link href={`/workouts/${e.slug}`} className="flex-1 font-semibold text-white hover:text-brand">
                {e.title}
              </Link>
              <span className="text-white/55">{e.minutes} min</span>
              {e.effort && <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs capitalize text-white/70">{e.effort}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
