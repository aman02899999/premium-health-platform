import "server-only";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { speakable, type VoiceLang } from "./lexicon";
import { speechMatch } from "./asr";
import { activeProviders, PROVIDERS, runCommand, type Gender, type SpeechProvider } from "./providers";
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

/** Characters reserved for synthesis attempts today, per cache directory and UTC day.
 * This local counter is not a distributed Cloud Run billing limit. */
let budgetQueue: Promise<unknown> = Promise.resolve();
function reserveUsage(env: Env, chars: number, limit: number): Promise<void> {
  const next = budgetQueue.then(async () => {
    if ((await usage(env)) + chars > limit) throw new Error(`Daily speech budget reached (${limit} characters)`);
    await usage(env, chars);
  });
  budgetQueue = next.catch(() => {});
  return next;
}

/** Characters reserved today, kept in the cache folder (one small file per UTC day). */
async function usage(env: Env, add = 0): Promise<number> {
  const dir = cacheDir(env);
  await mkdir(dir, { recursive: true });
  const file = join(dir, `usage-${new Date().toISOString().slice(0, 10)}.txt`);
  const used = Number((await readFile(file, "utf8").catch(() => "0")).trim()) || 0;
  if (add) await writeFile(file, String(used + add));
  return used + add;
}

/**
 * One line, checked by speech recognition when TTS_ASR_COMMAND is set (owner rule, 19 Nov 2026).
 * Up to TTS_ASR_TAKES takes at slightly different speeds; the best take must reach TTS_ASR_MIN
 * word accuracy (default 0.9) or the whole narration fails and the video goes out music-only.
 */
async function speakChecked(provider: SpeechProvider, text: string, o: Required<VoiceOptions>, env: Env, reserve: () => Promise<void>): Promise<Buffer> {
  const asr = env.TTS_ASR_COMMAND;
  const synth = async (speed: number) => {
    await reserve();
    return normalise(await provider.synth({ text, ...o, speed }, env), env);
  };
  if (!asr) return synth(o.speed);
  const min = Number(env.TTS_ASR_MIN ?? 0.9);
  const speeds = [o.speed, o.speed * 0.95, o.speed * 1.05].slice(0, Math.max(1, Number(env.TTS_ASR_TAKES ?? 3)));
  let best: { wav: Buffer; score: number; heard: string } | null = null;
  for (const speed of speeds) {
    const wav = await synth(speed);
    const heard = (await runCommand(`${asr} ${o.lang}`, wav, 300_000)).toString("utf8").trim();
    const score = speechMatch(text, heard, o.lang);
    if (!best || score > best.score) best = { wav, score, heard };
    if (score >= min) break;
  }
  if (!best || best.score < min) throw new Error(`Speech check failed (${best?.score.toFixed(2)} < ${min}): asked "${text}", heard "${best?.heard}"`);
  return best.wav;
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
  if (!Number.isSafeInteger(limit) || limit < 0) return { error: "Invalid TTS_DAILY_CHAR_LIMIT" };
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
          const fresh = await speakChecked(provider, text, o, env, async () => {
            // Reserve before each attempt, even if the provider or ASR fails.
            await reserveUsage(env, text.length, limit);
            chars += text.length;
          });
          wav = fresh;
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
