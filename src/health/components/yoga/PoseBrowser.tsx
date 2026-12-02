"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { POSE_CATEGORY_LABEL, POSE_LEVEL_LABEL, type PoseCategory, type PoseLevel, type YogaPose } from "@/health/data/yoga-poses";
import { POSE_MEDIA } from "@/health/data/yoga-pose-media";
import { PosePicture } from "./PosePicture";

type Card = Pick<YogaPose, "slug" | "name" | "english" | "category" | "level" | "hold">;

const levelClass: Record<PoseLevel, string> = {
  beginner: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  intermediate: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  advanced: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200",
};

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${on ? "bg-emerald-700 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200"}`}
    >
      {children}
    </button>
  );
}

export function PoseBrowser({ poses }: { poses: Card[] }) {
  const [cat, setCat] = useState<PoseCategory | "all">("all");
  const [level, setLevel] = useState<PoseLevel | "all">("all");
  const [withPicture, setWithPicture] = useState(false);
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return poses.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (level === "all" || p.level === level) &&
        (!withPicture || p.slug in POSE_MEDIA) &&
        (!needle || p.name.toLowerCase().includes(needle) || p.english.toLowerCase().includes(needle)),
    );
  }, [poses, cat, level, withPicture, q]);

  return (
    <div>
      <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
        <label className="block">
          <span className="sr-only">Search poses</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: tree, bhujangasana, plank…"
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-950"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pose type">
          <Chip on={cat === "all"} onClick={() => setCat("all")}>All types</Chip>
          {(Object.keys(POSE_CATEGORY_LABEL) as PoseCategory[]).map((c) => (
            <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{POSE_CATEGORY_LABEL[c]}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Level">
          <Chip on={level === "all"} onClick={() => setLevel("all")}>All levels</Chip>
          {(Object.keys(POSE_LEVEL_LABEL) as PoseLevel[]).map((l) => (
            <Chip key={l} on={level === l} onClick={() => setLevel(l)}>{POSE_LEVEL_LABEL[l]}</Chip>
          ))}
          <Chip on={withPicture} onClick={() => setWithPicture((v) => !v)}>With photo or demo</Chip>
        </div>
      </div>

      <p className="mt-3 text-sm text-stone-600 dark:text-stone-300" aria-live="polite">
        {shown.length} {shown.length === 1 ? "pose" : "poses"}
      </p>

      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/health/yoga/poses/${p.slug}`}
              className="block h-full rounded-2xl border border-stone-200 bg-white p-2.5 transition hover:border-emerald-500 dark:border-stone-700 dark:bg-stone-900"
            >
              <PosePicture media={POSE_MEDIA[p.slug] ?? null} name={p.english} size="sm" credit={false} />
              <p className="mt-2 font-display text-[15px] font-bold leading-tight">{p.english}</p>
              <p className="text-xs text-stone-500">{p.name}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${levelClass[p.level]}`}>{POSE_LEVEL_LABEL[p.level]}</span>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700 dark:bg-stone-800 dark:text-stone-300">{p.hold}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-4 text-sm">No poses match. Try clearing a filter.</p>}
    </div>
  );
}
