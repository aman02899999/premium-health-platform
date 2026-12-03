"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { todayIST } from "@/lib/growth/dates";
import { addCheckIn, mergeCheckIns, shortDate, type CheckIn as Entry } from "@/lib/member-data";
import { progressWindow, progressSummary, validCheckIn, elapsedFraction, type ProgressRange } from "@/lib/fitness/progress-insights";
import { useStored } from "./useStored";

function Chart({ entries, field, color, unit }: { entries: Entry[]; field: "weight" | "waist"; color: string; unit: string }) {
  const pts = entries.filter((e) => Number.isFinite(e[field]) && e[field] > 0);
  if (pts.length < 2) return <p className="py-10 text-center text-sm text-white/45">Add at least two entries to see your {field} trend.</p>;
  const vals = pts.map((p) => p[field]);
  const min = Math.min(...vals) - 1;
  const max = Math.max(...vals) + 1;
  const W = 600;
  const H = 200;
  const x = (i: number) => 30 + elapsedFraction(pts[i].date, pts[0].date, pts[pts.length - 1].date) * (W - 50);
  const y = (v: number) => 15 + (1 - (v - min) / (max - min)) * (H - 40);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p[field])}`).join(" ");
  const change = vals[vals.length - 1] - vals[0];
  return (
    <figure>
      <figcaption className="mb-2 flex items-baseline justify-between">
        <span className="font-semibold capitalize text-white">{field}</span>
        <span className="text-sm font-bold text-sky-200">
          {change > 0 ? "+" : ""}
          {change.toFixed(1)} {unit} since {shortDate(pts[0].date)}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${field} trend from ${vals[0]} to ${vals[vals.length - 1]} ${unit}`}>
        <defs>
          <linearGradient id={`g-${field}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity=".35" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1="30" x2={W - 20} y1={15 + t * (H - 40)} y2={15 + t * (H - 40)} stroke="#1d3a57" />
            <text x="0" y={19 + t * (H - 40)} fill="#7f97ad" fontSize="11">
              {(max - t * (max - min)).toFixed(0)}
            </text>
          </g>
        ))}
        <path d={`${d} L${x(pts.length - 1)},${H - 25} L${x(0)},${H - 25}Z`} fill={`url(#g-${field})`} />
        <path d={d} stroke={color} strokeWidth="3" fill="none" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={p.date} cx={x(i)} cy={y(p[field])} r="4" fill={color}>
            <title>{`${shortDate(p.date)}: ${p[field]} ${unit}`}</title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}

export function ProgressTracker() {
  const [entries, setEntries] = useStored<Entry[]>("rfc-progress", [], mergeCheckIns);
  const [form, setForm] = useState({ date: todayIST(), weight: "", waist: "" });
  const [range,setRange]=useState<ProgressRange>(90);
  const [error,setError]=useState("");
  const visible=progressWindow(entries,todayIST(),range);
  const weight=progressSummary(visible,"weight"),waist=progressSummary(visible,"waist");
  const [justSaved, setJustSaved] = useState<string | null>(null);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = { date: form.date, weight: Number(form.weight), waist: Number(form.waist) };
    if (!validCheckIn(entry,todayIST())) {setError("Enter a valid date and at least one positive measurement.");return;}
    setError("");
    setEntries((list) => addCheckIn(list, entry));
    setForm({ ...form, weight: "", waist: "" });
    setJustSaved(entry.date);
    setTimeout(() => setJustSaved((d) => (d === entry.date ? null : d)), 1500);
  };

  const csv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([["date,weight_kg,waist_cm", ...entries.map((e) => `${e.date},${e.weight},${e.waist}`)].join("\n")], { type: "text/csv" }));
    a.download = "my-progress.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <form onSubmit={add} className="glass brand-border h-fit space-y-4 rounded-3xl p-6">
        <h2 className="font-display text-2xl text-white">Log a check-in</h2>
        <label className="block text-sm">
          <span className="text-white/65">Date</span>
          <input type="date" max={todayIST()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="field mt-1" required />
        </label>
        <label className="block text-sm">
          <span className="text-white/65">Weight (kg)</span>
          <input type="number" min="0" max="1000" step="0.1" inputMode="decimal" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="field mt-1" placeholder="e.g. 78.4" />
        </label>
        <label className="block text-sm">
          <span className="text-white/65">Waist (cm)</span>
          <input type="number" min="0" max="1000" step="0.1" inputMode="decimal" value={form.waist} onChange={(e) => setForm({ ...form, waist: e.target.value })} className="field mt-1" placeholder="e.g. 88" />
        </label>
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <button type="submit" className="btn-brand w-full rounded-full py-3 font-bold">
          {justSaved ? "Saved" : "Save check-in"}
        </button>
        <p className="text-xs text-white/45">Weigh in the morning after the washroom, before eating. Saved on this device, and to your account when you&apos;re signed in.</p>
      </form>
      <div className="space-y-6">
        <section className="glass rounded-3xl p-5"><h2 className="text-xl font-bold text-white">Your progress overview</h2><fieldset className="mt-3"><legend className="mb-2 text-xs text-white/70">Date range</legend><div className="flex flex-wrap gap-2">{([30,90,365,"all"] as const).map(r=><button key={r} type="button" aria-pressed={range===r} onClick={()=>setRange(r)} className={range===r?"rounded-full bg-sky-300 px-3 py-2 text-sm text-slate-950":"rounded-full border border-white/20 px-3 py-2 text-sm text-white"}>{r==="all"?"All time":r+" days"}</button>)}</div></fieldset><div aria-live="polite" className="mt-4 grid grid-cols-2 gap-3">{([{label:"Weight",unit:"kg",data:weight},{label:"Waist",unit:"cm",data:waist}]).map(m=><div key={m.label} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-white/70">{m.label} · latest</p><p className="text-xl font-bold text-white">{m.data.latest===null?"—":m.data.latest+" "+m.unit}</p><p className="text-xs text-sky-200">{m.data.change===null?"Not enough entries":(m.data.change>0?"+":"")+m.data.change.toFixed(1)+" "+m.unit+" change"}</p></div>)}</div><p className="mt-3 text-xs text-white/60">{visible.length} check-in dates in this period. Changes can reflect many factors; neither direction is automatically better.</p></section>
        <div className="glass rounded-3xl p-6">
          <Chart entries={visible} field="weight" color="#e8394b" unit="kg" />
        </div>
        <div className="glass rounded-3xl p-6">
          <Chart entries={visible} field="waist" color="#7cc0ee" unit="cm" />
        </div>
        {entries.length > 0 && (
          <div className="glass rounded-3xl p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-white">History</h3>
              <button type="button" onClick={csv} className="inline-flex items-center gap-1.5 text-sm text-brand">
                <Download className="h-4 w-4" /> CSV
              </button>
            </div>
            <ul className="divide-y divide-white/5 text-sm">
              {[...entries].reverse().map((e) => (
                <li key={e.date} className={`flex items-center justify-between rounded-lg py-2 ${justSaved === e.date ? "log-pop" : ""}`}>
                  <span className="text-white/70">{shortDate(e.date)}</span>
                  <span className="text-white">
                    {e.weight ? `${e.weight} kg` : "—"} · {e.waist ? `${e.waist} cm` : "—"}
                  </span>
                  <button type="button" onClick={() => setEntries((l) => l.filter((x) => x.date !== e.date))} className="text-red-300/70" aria-label={`Delete ${shortDate(e.date)} check-in`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
