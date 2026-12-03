"use client";

import Image from "next/image";
import { useState } from "react";
import type { Muscle } from "@/lib/fitness/exercises";
import { MAP_PATHS, MAP_SIZE } from "./body-map-paths";

// Real human anatomy, front and back: renders of the Z-Anatomy model with every muscle shown.
// The tap areas are traced from the same renders, so they sit exactly on the muscles.

const LABEL: Partial<Record<Muscle, string>> = { quads: "Quads", hamstrings: "Hamstrings", core: "Core / abs" };

export function BodyMap({ selected, onSelect }: { selected: Muscle | "all"; onSelect: (m: Muscle | "all") => void }) {
  const [side, setSide] = useState<"front" | "back">("front");
  const paths = MAP_PATHS[side] as Partial<Record<Muscle, string>>;
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex rounded-full border border-line p-1 text-xs">
        {(["front", "back"] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s} aria-label={`${s} view`} className={`rounded-full px-4 py-1.5 font-semibold capitalize ${side === s ? "bg-brand-strong text-white" : "text-white/70"}`}>
            {s}
          </button>
        ))}
      </div>
      <div className="relative h-[360px] sm:h-[420px]" style={{ aspectRatio: `${MAP_SIZE.w} / ${MAP_SIZE.h}` }}>
        <Image
          src={`/anatomy/map-${side}.webp`}
          alt={`Human muscle anatomy, ${side} view`}
          width={MAP_SIZE.w}
          height={MAP_SIZE.h}
          priority
          className="pointer-events-none h-full w-full select-none object-contain"
        />
        <svg viewBox={`0 0 ${MAP_SIZE.w} ${MAP_SIZE.h}`} className="absolute inset-0 h-full w-full" role="group" aria-label={`Body map, ${side} view`}>
          {(Object.entries(paths) as [Muscle, string][]).map(([m, d]) => {
            const on = selected === m;
            return (
              <path
                key={m}
                d={d}
                role="button"
                tabIndex={0}
                aria-label={`Show ${LABEL[m] ?? m} exercises`}
                aria-pressed={on}
                onClick={() => onSelect(on ? "all" : m)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(on ? "all" : m);
                  }
                }}
                className={`cursor-pointer outline-none transition-[fill-opacity,stroke-opacity] duration-200 ${on ? "" : "hover:[fill-opacity:0.28] focus-visible:[stroke-opacity:1]"}`}
                fill={on ? "#ffd166" : "#ffffff"}
                fillOpacity={on ? 0.55 : 0}
                stroke={on ? "#ffd166" : "#ffffff"}
                strokeOpacity={on ? 1 : 0.18}
                strokeWidth={on ? 2 : 1}
                strokeLinejoin="round"
                style={on ? { filter: "drop-shadow(0 0 6px rgba(255,209,102,.8))" } : undefined}
              />
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-xs text-white/45">Tap a muscle to filter</p>
      <p className="mt-1 text-[10px] text-white/35">
        Anatomy:{" "}
        <a href="https://github.com/LluisV/Z-Anatomy" target="_blank" rel="noopener noreferrer" className="underline">Z-Anatomy</a>, CC BY-SA 4.0
      </p>
    </div>
  );
}
