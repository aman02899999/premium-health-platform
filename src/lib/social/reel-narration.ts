// What each Reel scene says out loud. Pure. The CTA scene is never voiced (owner rule,
// 18 Nov 2026: the ending carries only visuals and music).
import type { Scene } from "./reel-scenes";

export function sceneLine(s: Scene): string | null {
  switch (s.kind) {
    case "cta":
      return null;
    case "hook":
    case "point":
    case "body":
      return s.text;
    case "takeaway":
    case "price":
      return s.note ? `${s.text} ${s.note}` : s.text;
    case "product":
      return s.title;
    case "bullets":
      return s.items.map((i) => (/[.!?]$/.test(i.trim()) ? i.trim() : `${i.trim()}.`)).join(" ");
  }
}

export const reelLines = (scenes: Scene[]) => scenes.map(sceneLine);
