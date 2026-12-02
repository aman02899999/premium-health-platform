import "server-only";
import { narrate, type VoiceOptions } from "./synth";
import { fitScenes, toSrt } from "./timeline";
import { placeClips } from "./wav";

export type NarrationTrack = {
  /** Scene lengths stretched to fit the spoken lines. */
  seconds: number[];
  /** One 48 kHz mono WAV, as long as the video, voice placed at each scene. */
  wav: Buffer;
  srt: string;
  /** When the last spoken word ends; QC checks the video is at least this long. */
  voiceEnd: number;
  /** When the silent ending begins (start of the last scene). */
  silentFrom: number;
  provider: string;
  chars: number;
};

/** Narration for scene-based video. Returns `{ error }` instead of throwing, so callers fall back. */
export async function narrationTrack(base: number[], lines: (string | null)[], fade: number, voice: VoiceOptions, env = process.env): Promise<NarrationTrack | { error: string }> {
  const spoken = await narrate(lines, voice, env);
  if ("error" in spoken) return spoken;
  const fit = fitScenes(base, spoken.lines.map((l) => l?.seconds ?? null), { fade });
  if (fit.tooLong.length) return { error: `Line too long for one scene: scene ${fit.tooLong.map((i) => i + 1).join(", ")}` };
  const clips = fit.placements.map((p) => ({ at: p.at, wav: spoken.lines[p.scene]!.wav }));
  const voiceEnd = Math.max(0, ...fit.placements.map((p) => p.at + p.seconds));
  const starts = fit.seconds.slice(0, -1).reduce((t, s) => t + s - fade, 0);
  return {
    seconds: fit.seconds,
    wav: placeClips(clips, fit.total),
    srt: toSrt(fit.placements.map((p) => ({ at: p.at, seconds: p.seconds, text: lines[p.scene] ?? "" }))),
    voiceEnd,
    silentFrom: starts,
    provider: spoken.provider,
    chars: spoken.chars,
  };
}
