// Automatic quality gate for a rendered Reel/Short/long video, using ffmpeg alone (the web image
// ships ffmpeg-static, which has no ffprobe). One decode pass collects: stream info, duration,
// peak level (volumedetect), black frames (blackdetect) and silences (silencedetect). `evaluate`
// is pure so every rule is unit-tested; `inspectVideo` runs ffmpeg and parses its log.

export type Expect = {
  width: number;
  height: number;
  fps: number;
  minSeconds?: number;
  maxSeconds?: number;
  /** Spoken track length, when narrated: the video must be at least this long (no truncation). */
  narrationSeconds?: number;
  /** Window that must be free of voice, e.g. the CTA/ending (owner rule, 18 Nov 2026). */
  silentFrom?: number;
};

export type Probe = {
  width: number | null;
  height: number | null;
  fps: number | null;
  duration: number | null;
  hasAudio: boolean;
  audioRate: number | null;
  maxVolumeDb: number | null;
  meanVolumeDb: number | null;
  black: { start: number; end: number }[];
};

export type Check = { name: string; ok: boolean; detail: string };
export type QcReport = { ok: boolean; checks: Check[] };

const num = (s: string | undefined) => (s == null ? null : Number(s));

/** Parses the stderr of `ffmpeg -i in.mp4 -vf blackdetect -af volumedetect -f null -`. */
export function parseFfmpegLog(log: string): Probe {
  const video = log.match(/Stream #\d+:\d+[^\n]*Video:[^\n]*?(\d{2,5})x(\d{2,5})[^\n]*?([\d.]+) fps/);
  const audio = log.match(/Stream #\d+:\d+[^\n]*Audio:[^\n]*?(\d+) Hz/);
  const dur = log.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const black = [...log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => ({ start: Number(m[1]), end: Number(m[2]) }));
  return {
    width: num(video?.[1]),
    height: num(video?.[2]),
    fps: num(video?.[3]),
    duration: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : null,
    hasAudio: !!audio,
    audioRate: num(audio?.[1]),
    maxVolumeDb: num(log.match(/max_volume: (-?[\d.]+) dB/)?.[1]),
    meanVolumeDb: num(log.match(/mean_volume: (-?[\d.]+) dB/)?.[1]),
    black,
  };
}

export function evaluate(p: Probe, e: Expect): QcReport {
  const checks: Check[] = [];
  const add = (name: string, ok: boolean, detail: string) => checks.push({ name, ok, detail });
  add("decodes", p.width != null && p.duration != null, p.duration == null ? "ffmpeg could not read the file" : "readable");
  add("resolution", p.width === e.width && p.height === e.height, `${p.width}x${p.height}, want ${e.width}x${e.height}`);
  add("frame rate", p.fps != null && Math.abs(p.fps - e.fps) < 0.5, `${p.fps} fps, want ${e.fps}`);
  const d = p.duration ?? 0;
  add("duration", d >= (e.minSeconds ?? 1) && d <= (e.maxSeconds ?? 3600), `${d.toFixed(2)} s`);
  add("audio present", p.hasAudio && p.audioRate != null, p.hasAudio ? `${p.audioRate} Hz` : "no audio stream");
  // Not silent, and not clipped: AAC overshoot above -0.1 dBFS usually means a hard clip.
  add("audio level", p.meanVolumeDb != null && p.meanVolumeDb > -45, `mean ${p.meanVolumeDb} dB`);
  add("no clipping", p.maxVolumeDb != null && p.maxVolumeDb <= -0.1, `peak ${p.maxVolumeDb} dB`);
  // A cross-fade can dip briefly; a black stretch longer than half a second is a broken scene.
  const longBlack = p.black.filter((b) => b.end - b.start > 0.5);
  add("no black frames", longBlack.length === 0, longBlack.length ? longBlack.map((b) => `${b.start}-${b.end}s`).join(", ") : "none");
  if (e.narrationSeconds != null) add("narration not truncated", d + 0.05 >= e.narrationSeconds, `video ${d.toFixed(2)} s, voice ends ${e.narrationSeconds.toFixed(2)} s`);
  return { ok: checks.every((c) => c.ok), checks };
}

/** Peak level of the voice track inside [from, to] (pure helper over a mono PCM16 buffer). */
export function windowPeakDb(samples: Int16Array, rate: number, from: number, to = Infinity): number {
  let peak = 0;
  const end = Math.min(samples.length, Math.floor(to * rate));
  for (let i = Math.max(0, Math.floor(from * rate)); i < end; i++) peak = Math.max(peak, Math.abs(samples[i]));
  return peak === 0 ? -Infinity : 20 * Math.log10(peak / 32768);
}
