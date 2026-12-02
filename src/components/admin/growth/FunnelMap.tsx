"use client";

import { useMemo, useState } from "react";
import { ChevronRight, Lightbulb } from "lucide-react";
import { addDays } from "@/lib/growth/dates";
import { funnelTotals, type FunnelRow } from "@/lib/growth/funnel";
import { barWidth, dailySeries, funnelMap, sumSteps, type LeadFilter, type Stage, type StepRow } from "@/lib/growth/funnel-map";

/**
 * Admin → Leads: the sales funnel as a picture. Website steps (counted by the site) flow into the
 * leads pipeline. Tap any step for what it means and what to do; pipeline steps open their leads.
 */
export function FunnelMap({ today, steps, funnel, uncalled, onLeads }: { today: string; steps: StepRow[]; funnel: FunnelRow[]; uncalled: number; onLeads: (f: LeadFilter) => void }) {
  const days = useMemo(() => Array.from({ length: 30 }, (_, i) => addDays(today, i - 29)), [today]);
  const map = useMemo(() => funnelMap(sumSteps(steps, days[0]), funnelTotals(funnel), uncalled), [steps, funnel, uncalled, days]);
  const series = useMemo(() => dailySeries(steps, days), [steps, days]);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section aria-labelledby="funnel-map-title" className="rounded-2xl bg-white/[.04] p-4 ring-1 ring-white/10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="funnel-map-title" className="text-sm font-bold">
          Sales funnel, last 30 days
        </h2>
        <p className="text-[11px] text-white/45">Tap any step to see what it means and what to do</p>
      </div>

      {map.leak && (
        <p className="mt-3 flex gap-2 rounded-xl bg-amber-400/10 p-3 text-xs text-amber-100 ring-1 ring-amber-300/20">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
          <span>
            <b>Fix this first:</b> {map.leak}
          </span>
        </p>
      )}

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-sky-300/80">1 · On the website</p>
          {map.tracking ? (
            <>
              <Bars stages={map.site} tone="sky" open={open} setOpen={setOpen} />
              <ul className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-white/60">
                {map.side.map((s) => (
                  <li key={s.label} className="rounded-full bg-white/[.06] px-2 py-0.5">
                    {s.label}: <b className="text-white">{s.count}</b>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="rounded-xl bg-white/[.03] p-3 text-xs text-white/55">Website counting started with this update. Numbers appear here from the first visit after it goes live, and the picture fills in over the next few days.</p>
          )}
        </div>
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-emerald-300/80">2 · After they contact you</p>
          {map.desk[0].count ? <Bars stages={map.desk} tone="emerald" open={open} setOpen={setOpen} onLeads={onLeads} /> : <p className="rounded-xl bg-white/[.03] p-3 text-xs text-white/55">No leads in the last 30 days yet.</p>}
        </div>
      </div>

      {map.tracking && <DailyChart series={series} />}
      <p className="mt-3 text-[11px] text-white/40">Website steps count browser visits (the same person on two phones counts twice; search-engine bots aren&apos;t counted). Calls straight from Google Maps or Instagram don&apos;t pass through the website, so they appear only once you add them as leads.</p>
    </section>
  );
}

const TONE = {
  sky: { bar: "bg-gradient-to-r from-sky-500/70 to-sky-400/40", ring: "ring-sky-300/40" },
  emerald: { bar: "bg-gradient-to-r from-emerald-500/70 to-emerald-400/40", ring: "ring-emerald-300/40" },
};

function Bars({ stages, tone, open, setOpen, onLeads }: { stages: Stage[]; tone: keyof typeof TONE; open: string | null; setOpen: (k: string | null) => void; onLeads?: (f: LeadFilter) => void }) {
  const top = stages[0].count;
  return (
    <ol className="grid gap-1.5">
      {stages.map((s) => {
        const isOpen = open === s.key;
        return (
          <li key={s.key}>
            {s.fromPrev && <p className="pl-1 text-[10px] text-white/40">↓ {s.fromPrev} move on</p>}
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.key)} className={`group relative block w-full overflow-hidden rounded-xl bg-white/[.03] text-left ring-1 transition ${isOpen ? TONE[tone].ring : "ring-white/5 hover:ring-white/20"}`}>
              <span aria-hidden className={`absolute inset-y-0 left-0 ${TONE[tone].bar} transition-[width] duration-700`} style={{ width: `${barWidth(s.count, top)}%` }} />
              <span className="relative flex items-center gap-2 px-3 py-2.5 text-sm">
                <b className="w-12 shrink-0 tabular-nums text-white">{s.count.toLocaleString("en-IN")}</b>
                <span className="mr-auto text-white/90">{s.label}</span>
                <ChevronRight aria-hidden className={`h-4 w-4 text-white/40 transition ${isOpen ? "rotate-90" : ""}`} />
              </span>
            </button>
            {isOpen && (
              <div className="mt-1 rounded-xl bg-black/30 p-3 text-xs text-white/75">
                <p>{s.meaning}</p>
                <p className="mt-1.5 text-white">
                  <b>What to do:</b> {s.todo}
                </p>
                {s.leads && onLeads && (
                  <button type="button" onClick={() => onLeads(s.leads!)} className="mt-2 rounded-lg bg-emerald-400/15 px-2.5 py-1 font-bold text-emerald-200">
                    {s.key === "leads" ? "Show leads not called yet" : "Show these leads"}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Visitors per day with the visits that contacted you; tap or hover a day for its numbers. */
function DailyChart({ series }: { series: { day: string; visit: number; reach: number }[] }) {
  const [pick, setPick] = useState<number | null>(null);
  const max = Math.max(1, ...series.map((d) => d.visit));
  const shown = pick === null ? null : series[pick];
  const label = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-white/55">
        <p>
          <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-sky-400/70" /> Visits <span className="ml-2 mr-1 inline-block h-2 w-2 rounded-sm bg-emerald-400" /> Contacted you
        </p>
        <p aria-live="polite" className="tabular-nums text-white/80">
          {shown ? `${label(shown.day)}: ${shown.visit} visits, ${shown.reach} contacted you` : "Tap a day"}
        </p>
      </div>
      <div role="group" aria-label="Visits per day, last 30 days" className="mt-2 flex h-24 items-end gap-[3px]" onMouseLeave={() => setPick(null)}>
        {series.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${label(d.day)}: ${d.visit} visits, ${d.reach} contacted you`}
            onMouseEnter={() => setPick(i)}
            onFocus={() => setPick(i)}
            onClick={() => setPick(i)}
            className={`relative flex h-full flex-1 items-end rounded-sm ${pick === i ? "bg-white/10" : ""}`}
          >
            <span className="relative w-full rounded-sm bg-sky-400/60" style={{ height: `${Math.max(2, (d.visit / max) * 100)}%` }}>
              {d.reach > 0 && <span className="absolute inset-x-0 bottom-0 rounded-sm bg-emerald-400" style={{ height: `${Math.min(100, (d.reach / Math.max(1, d.visit)) * 100)}%`, minHeight: 3 }} />}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/35">
        <span>{label(series[0].day)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
