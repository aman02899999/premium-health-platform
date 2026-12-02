// Fits scene lengths to the narration and places each spoken line at its scene's start. Pure.
//
// Rules (owner, 18 Nov 2026): the call-to-action/ending scene is never voiced, only visuals and
// music. A scene that carries a line is stretched so the whole line plays inside it, with a short
// lead-in after the cross-fade and a breath at the end, so narration is never cut off.

export type FitOptions = {
  /** Seconds two neighbouring scenes overlap in the cross-fade. */
  fade: number;
  /** Silence before the line starts, counted from the end of the incoming cross-fade. */
  lead?: number;
  /** Silence after the line, before the outgoing cross-fade begins. */
  tail?: number;
  /** Longest a single scene may become; a longer line is reported, not silently cut. */
  maxScene?: number;
};

export type Placement = { scene: number; at: number; seconds: number };
export type FitResult = { seconds: number[]; placements: Placement[]; total: number; tooLong: number[] };

/** Start time of each scene once cross-fades overlap neighbours. */
export function sceneStarts(seconds: number[], fade: number): number[] {
  const starts: number[] = [];
  let t = 0;
  seconds.forEach((s, i) => {
    starts.push(t);
    t += s - (i < seconds.length - 1 ? fade : 0);
  });
  return starts;
}

export const totalSeconds = (seconds: number[], fade: number) => seconds.reduce((t, s) => t + s, 0) - fade * Math.max(0, seconds.length - 1);

/**
 * `voice[i]` is the spoken length of scene i's line, or null for a silent scene. Returns the new
 * scene lengths (never shorter than the originals) and where each line starts on the timeline.
 */
export function fitScenes(base: number[], voice: (number | null)[], opts: FitOptions): FitResult {
  if (base.length !== voice.length) throw new Error("One narration slot per scene");
  const lead = opts.lead ?? 0.25;
  const tail = opts.tail ?? 0.35;
  const max = opts.maxScene ?? 12;
  const tooLong: number[] = [];
  const seconds = base.map((s, i) => {
    const v = voice[i];
    if (v == null || v <= 0) return s;
    // The line must sit between the incoming fade (except on the first scene) and the outgoing one.
    const fadeIn = i === 0 ? 0 : opts.fade;
    const fadeOut = i === base.length - 1 ? 0 : opts.fade;
    const need = Math.round((fadeIn + lead + v + tail + fadeOut) * 100) / 100;
    if (need > max) tooLong.push(i);
    return Math.max(s, Math.min(need, max));
  });
  const starts = sceneStarts(seconds, opts.fade);
  const placements: Placement[] = [];
  voice.forEach((v, i) => {
    if (v == null || v <= 0) return;
    placements.push({ scene: i, at: Math.round((starts[i] + (i === 0 ? 0 : opts.fade) + lead) * 1000) / 1000, seconds: v });
  });
  return { seconds, placements, total: totalSeconds(seconds, opts.fade), tooLong };
}

/** Subtitle cues (SRT) for the spoken lines, timed to their placements. */
export function toSrt(cues: { at: number; seconds: number; text: string }[]): string {
  const stamp = (t: number) => {
    const ms = Math.max(0, Math.round(t * 1000));
    const p = (n: number, w = 2) => String(n).padStart(w, "0");
    return `${p(Math.floor(ms / 3_600_000))}:${p(Math.floor(ms / 60_000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
  };
  return cues.map((c, i) => `${i + 1}\n${stamp(c.at)} --> ${stamp(c.at + c.seconds)}\n${c.text.trim()}\n`).join("\n");
}
