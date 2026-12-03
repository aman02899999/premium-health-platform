"use client";

/* eslint-disable @next/next/no-img-element -- small animated WebP demo thumbnails */
import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { moveImage } from "@/lib/fitness/moves";
import { CATEGORY_LABEL, KIT_LABEL, ROUTINES, moveName, routineMinutes, uniqueMoves, type RoutineCategory, type RoutineLevel } from "@/lib/fitness/routines";

const LEVELS: RoutineLevel[] = ["beginner", "intermediate", "advanced"];
const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-sm font-semibold transition ${on ? "bg-brand-strong text-white" : "bg-white/10 text-white/75 hover:bg-white/20"}`;

export function RoutineBrowser() {
  const [cat, setCat] = useState<RoutineCategory | "all">("all");
  const [level, setLevel] = useState<RoutineLevel | "all">("all");
  const [noKit, setNoKit] = useState(false);
  const [short, setShort] = useState(false);

  const list = useMemo(
    () =>
      ROUTINES.filter(
        (r) =>
          (cat === "all" || r.category === cat) &&
          (level === "all" || r.level === level) &&
          (!noKit || r.kit.every((k) => k === "none")) &&
          (!short || routineMinutes(r) <= 15),
      ),
    [cat, level, noKit, short],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={chip(cat === "all")} onClick={() => setCat("all")}>All</button>
        {(Object.keys(CATEGORY_LABEL) as RoutineCategory[]).map((c) => (
          <button key={c} type="button" className={chip(cat === c)} onClick={() => setCat(c)}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={chip(level === "all")} onClick={() => setLevel("all")}>Any level</button>
        {LEVELS.map((l) => (
          <button key={l} type="button" className={`${chip(level === l)} capitalize`} onClick={() => setLevel(l)}>
            {l}
          </button>
        ))}
        <button type="button" className={chip(noKit)} onClick={() => setNoKit((v) => !v)} aria-pressed={noKit}>No equipment</button>
        <button type="button" className={chip(short)} onClick={() => setShort((v) => !v)} aria-pressed={short}>15 min or less</button>
      </div>
      <p className="mt-4 text-sm text-white/55">{list.length} workout{list.length === 1 ? "" : "s"}</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => {
          const thumbs = uniqueMoves(r).map((id) => moveImage(id)?.src).filter((x): x is string => Boolean(x)).slice(0, 3);
          return (
            <Link key={r.slug} href={`/workouts/${r.slug}`} className="glass group flex flex-col overflow-hidden rounded-3xl hover:ring-1 hover:ring-brand/60">
              <div className="grid h-28 grid-cols-3 gap-0.5 bg-black/40">
                {thumbs.length ? (
                  thumbs.map((src) => <img key={src} src={src} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 group-hover:opacity-100" />)
                ) : (
                  <span className="col-span-3 flex items-center justify-center bg-gradient-to-br from-navy to-black/60 px-4 text-center text-sm text-white/70">{uniqueMoves(r).slice(0, 4).map(moveName).join(" · ")}</span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand">{CATEGORY_LABEL[r.category]}</p>
                <p className="mt-1 font-display text-xl text-white">{r.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-white/60">{r.summary}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-xs text-white/70">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5"><Clock className="h-3 w-3" /> ~{routineMinutes(r)} min</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 capitalize">{r.level}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5">{r.kit.map((k) => KIT_LABEL[k]).join(", ")}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
