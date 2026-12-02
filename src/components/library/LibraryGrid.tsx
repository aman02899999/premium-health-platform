"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { coverSrc, type Book } from "@/lib/library/catalog";
import { LEVELS, levelOf, type Level } from "@/lib/library/levels";
import type { RatingSummary } from "@/lib/library/reviews-types";
import { Book3D } from "./Book3D";
import { Stars } from "./Stars";

/** Book grid with section filter chips. */
export function LibraryGrid({ books, categories, ratings }: { books: Book[]; categories: readonly string[]; ratings: Record<string, RatingSummary> }) {
  const [cat, setCat] = useState<string>("All");
  const [level, setLevel] = useState<Level | "all">("all");
  const levels = useMemo(() => (Object.keys(LEVELS) as Level[]).filter((l) => books.some((b) => levelOf(b.tier) === l)), [books]);
  const shown = useMemo(
    () => books.filter((b) => (cat === "All" || b.category === cat) && (level === "all" || levelOf(b.tier) === level)),
    [books, cat, level],
  );
  const chip = (c: string) =>
    `rounded-full border px-4 py-2 text-sm transition ${cat === c ? "border-brand bg-brand-strong text-white" : "border-white/15 text-white/70 hover:border-white/40"}`;
  const lchip = (l: Level | "all") =>
    `rounded-full border px-4 py-2 text-sm font-semibold transition ${level === l ? "border-white bg-white text-black" : "border-white/15 text-white/70 hover:border-white/40"}`;
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Filter by level">
        {(["all", ...levels] as const).map((l) => (
          <button key={l} type="button" role="tab" aria-selected={level === l} onClick={() => setLevel(l)} className={lchip(l)}>
            {l === "all" ? "All levels" : `${LEVELS[l].label} · ${LEVELS[l].tagline}`}
          </button>
        ))}
      </div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter by section">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={chip(c)}>
            {c}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((b) => (
          <li key={b.slug}>
            <Link href={`/library/${b.slug}`} className="group block">
              <div className="px-[5%] pt-2">
                <Book3D src={coverSrc(b.volume)} alt={`${b.title} — cover`} sizes="(min-width:1024px) 22vw, (min-width:640px) 30vw, 45vw" />
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${LEVELS[levelOf(b.tier)].badge}`}>{LEVELS[levelOf(b.tier)].label}</span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-brand">{b.label}</span>
              </p>
              <h3 className="font-display text-base leading-snug text-white">{b.title}</h3>
              {ratings[b.slug] && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-white/55">
                  <Stars value={ratings[b.slug].average} className="h-3.5 w-3.5" /> {ratings[b.slug].average.toFixed(1)} ({ratings[b.slug].count})
                </p>
              )}
              <p className="mt-1 text-sm text-white/55">
                Vol. {b.volume} · {b.pages} pages · <span className="font-semibold text-white">₹{b.price}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-10 text-center text-white/55">No books match these filters yet.</p>}
    </div>
  );
}
