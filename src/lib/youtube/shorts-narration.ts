// Voiceover lines and timing for a YouTube Short. Pure.
import type { Timed } from "./shorts-core";

/** Scenes that are never voiced: the like/subscribe ask and the ending (owner rule, 18 Nov 2026). */
const SILENT = new Set(["subscribe", "end"]);

export const sceneSecondsOf = (t: Timed) => Math.round(t.steps.reduce((a, b) => a + b, 0) * 100) / 100;

/** One line per scene from the Short's script; null when there's no script or the scene is silent. */
export function shortLines(timed: Timed[], script: (string | null)[] | undefined): (string | null)[] | null {
  if (!script?.length) return null;
  if (script.length !== timed.length) throw new Error(`Narration has ${script.length} lines for ${timed.length} scenes`);
  return timed.map((t, i) => (SILENT.has(t.scene.kind) ? null : script[i]?.trim() || null));
}

/** Lengthens each scene to `seconds[i]` by extending its final hold (the word pops keep their pace). */
export function stretchTimed(timed: Timed[], seconds: number[]): Timed[] {
  return timed.map((t, i) => {
    const extra = Math.round((seconds[i] - sceneSecondsOf(t)) * 100) / 100;
    if (extra <= 0) return t;
    const steps = [...t.steps];
    steps[steps.length - 1] = Math.round((steps[steps.length - 1] + extra) * 100) / 100;
    return { ...t, steps };
  });
}
