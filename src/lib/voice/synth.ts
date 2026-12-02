import "server-only";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { speakable, type VoiceLang } from "./lexicon";
import { activeProviders, PROVIDERS, type Gender, type SpeechProvider } from "./providers";
import { wavSeconds } from "./wav";

// Narration for a video, one line per scene: pronunciation clean-up → cache → provider chain →
// loudness normalisation (EBU R128, -16 LUFS, 48 kHz mono) → measured length.
// Any failure returns null so the caller renders the music-only version instead of a broken one.
// A per-day character budget (TTS_DAILY_CHAR_LIMIT, default 20,000) caps paid usage; cached lines
// cost nothing and don't count.

type Env = Record<string, string | undefined>;
export type VoiceOptions = { lang: VoiceLang; gender?: Gender; speed?: number };
export type Line = { wav: Buffer; seconds: number; text: string; provider: string; cached: boolean };
export type NarrationResult = { lines: (Line | null)[]; provider: string; chars: number } | { error: string };

const cacheDir = (env: Env) => env.TTS_CACHE_DIR || join(tmpdir(), "rfc-tts-cache");
export const cacheKey = (text: string, o: Required<VoiceOptions>, provider: string) =>
  createHash("sha256").update(JSON.stringify([provider, o.lang, o.gender, o.speed, text])).digest("hex").slice(0, 32);

function ffmpegBin(env: Env): string | null {
  const c = [env.FFMPEG_PATH, join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "/usr/bin/ffmpeg"];
  return c.find((p): p is string => !!p && existsSync(p)) ?? null;
}

function ffmpeg(bin: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, ["-y", "-loglevel", "error", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => (err = (err + d).slice(-1000)));
    const timer = setTimeout(() => child.kill("SIGKILL"), 60_000);
    child.on("error", (e) => (clearTimeout(timer), reject(e)));
    child.on("close", (code) => (clearTimeout(timer), code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}: ${err.trim()}`))));
  });
}

/** Loudness-normalised 48 kHz mono, with leading/trailing silence trimmed so timing is exact. */
export async function normalise(wav: Buffer, env: Env = process.env): Promise<Buffer> {
  const bin = ffmpegBin(env);
  if (!bin) throw new Error("ffmpeg is not available");
  const dir = await mkdtemp(join(tmpdir(), "tts-"));
  try {
    await writeFile(join(dir, "in.wav"), wav);
    const trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05";
    await ffmpeg(bin, [
      "-i", join(dir, "in.wav"),
      "-af", `${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000`,
      "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", join(dir, "out.wav"),
    ]);
    return await readFile(join(dir, "out.wav"));
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

/** Characters billed today, kept in the cache folder (one small file per UTC day). */
async function usage(env: Env, add = 0): Promise<number> {
  const dir = cacheDir(env);
  await mkdir(dir, { recursive: true });
  const file = join(dir, `usage-${new Date().toISOString().slice(0, 10)}.txt`);
  const used = Number((await readFile(file, "utf8").catch(() => "0")).trim()) || 0;
  if (add) await writeFile(file, String(used + add));
  return used + add;
}

/**
 * Speaks each non-null line. Lines are synthesised one at a time (two engines at once ran a
 * runner out of memory, 19 Nov). Tries providers in order per run; the first provider that
 * succeeds on the first line is used for every line, so one video never mixes voices.
 */
export async function narrate(lines: (string | null)[], opts: VoiceOptions, env: Env = process.env, providers?: SpeechProvider[]): Promise<NarrationResult> {
  const o: Required<VoiceOptions> = { lang: opts.lang, gender: opts.gender ?? "female", speed: opts.speed ?? 1 };
  const chain = providers ?? activeProviders(env, PROVIDERS);
  if (!chain.length) return { error: "No speech provider is switched on (TTS_PROVIDERS)" };
  const texts = lines.map((l) => (l ? speakable(l, o.lang) : null));
  const limit = Number(env.TTS_DAILY_CHAR_LIMIT ?? 20_000);
  const errors: string[] = [];
  for (const provider of chain) {
    try {
      const out: (Line | null)[] = [];
      let chars = 0;
      for (const text of texts) {
        if (!text) {
          out.push(null);
          continue;
        }
        const file = join(cacheDir(env), `${cacheKey(text, o, provider.id)}.wav`);
        let wav: Buffer | null = await readFile(file).catch(() => null);
        const cached = !!wav;
        if (!wav) {
          if ((await usage(env)) + text.length > limit) throw new Error(`Daily speech budget reached (${limit} characters)`);
          const fresh = await normalise(await provider.synth({ text, ...o }, env), env);
          wav = fresh;
          await usage(env, text.length);
          chars += text.length;
          await mkdir(cacheDir(env), { recursive: true });
          await writeFile(file, fresh);
        }
        out.push({ wav, seconds: wavSeconds(wav), text, provider: provider.id, cached });
      }
      return { lines: out, provider: provider.id, chars };
    } catch (e) {
      errors.push(`${provider.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { error: errors.join("; ") };
}
