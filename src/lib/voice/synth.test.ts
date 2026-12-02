import { mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { SpeechProvider, SpeechRequest } from "./providers";
import { narrate } from "./synth";
import { readWav, wavSeconds, writeWav } from "./wav";

// Real ffmpeg (ffmpeg-static ships with the app), fake speech engines.
const tone = (seconds: number, rate = 22_050) => {
  const s = new Int16Array(Math.round(seconds * rate));
  for (let i = 0; i < s.length; i++) s[i] = Math.round(Math.sin((i / rate) * 2 * Math.PI * 300) * 0.3 * 32767);
  return writeWav({ rate, channels: 1, samples: s });
};

const engine = (id: string, behaviour: "ok" | "fail" = "ok") => {
  const seen: SpeechRequest[] = [];
  const p: SpeechProvider = {
    id,
    ready: () => true,
    synth: async (req) => {
      seen.push(req);
      if (behaviour === "fail") throw new Error("quota exceeded");
      return tone(0.4 + req.text.length / 40);
    },
  };
  return { p, seen };
};

const env = async (extra: Record<string, string> = {}) => ({ TTS_CACHE_DIR: await mkdtemp(join(tmpdir(), "tts-test-")), ...extra });

describe("narrate", () => {
  it("speaks each line once, normalised to 48 kHz mono, and leaves silent scenes silent", async () => {
    const e = await env();
    const { p, seen } = engine("a");
    const r = await narrate(["Do 3x12 squats.", null, "Drink water."], { lang: "en-IN" }, e, [p]);
    if ("error" in r) throw new Error(r.error);
    expect(r.lines[1]).toBeNull();
    expect(seen.map((s) => s.text)).toEqual(["Do 3 sets of 12 squats.", "Drink water."]);
    const first = readWav(r.lines[0]!.wav);
    expect([first.rate, first.channels]).toEqual([48_000, 1]);
    expect(r.lines[0]!.seconds).toBeCloseTo(wavSeconds(r.lines[0]!.wav), 5);
  }, 30_000);

  it("serves repeated lines from the cache without calling (or billing) the engine again", async () => {
    const e = await env();
    const { p, seen } = engine("a");
    await narrate(["Same line."], { lang: "en-IN" }, e, [p]);
    const again = await narrate(["Same line."], { lang: "en-IN" }, e, [p]);
    if ("error" in again) throw new Error(again.error);
    expect(seen).toHaveLength(1);
    expect(again.lines[0]!.cached).toBe(true);
    expect(again.chars).toBe(0);
  }, 30_000);

  it("falls back to the next provider, and never mixes two voices in one video", async () => {
    const e = await env();
    const bad = engine("cloud", "fail");
    const good = engine("local");
    const r = await narrate(["One.", "Two."], { lang: "en-IN" }, e, [bad.p, good.p]);
    if ("error" in r) throw new Error(r.error);
    expect(r.provider).toBe("local");
    expect(r.lines.every((l) => l?.provider === "local")).toBe(true);
  }, 30_000);

  it("stops at the daily character budget and records usage", async () => {
    const e = await env({ TTS_DAILY_CHAR_LIMIT: "10" });
    const { p } = engine("a");
    const r = await narrate(["This line is far longer than ten characters."], { lang: "en-IN" }, e, [p]);
    expect(r).toEqual({ error: expect.stringContaining("Daily speech budget reached") });
    const ok = await narrate(["Short."], { lang: "en-IN" }, e, [p]);
    expect("error" in ok).toBe(false);
    const files = await readdir(e.TTS_CACHE_DIR);
    const usage = files.find((f) => f.startsWith("usage-"))!;
    expect(await readFile(join(e.TTS_CACHE_DIR, usage), "utf8")).toBe("6");
  }, 30_000);

  it("counts failed provider attempts before falling back and cannot exceed the local budget", async () => {
    const e = await env({ TTS_DAILY_CHAR_LIMIT: "5" });
    const bad = engine("bad", "fail");
    const good = engine("good");
    const r = await narrate(["Hello"], { lang: "en-IN" }, e, [bad.p, good.p]);
    expect(r).toEqual({ error: expect.stringContaining("Daily speech budget reached") });
    expect(bad.seen).toHaveLength(1);
    expect(good.seen).toHaveLength(0);
  });

  it("serializes concurrent budget reservations within a process", async () => {
    const e = await env({ TTS_DAILY_CHAR_LIMIT: "5" });
    const { p, seen } = engine("a", "fail");
    await Promise.all([
      narrate(["Hello"], { lang: "en-IN" }, e, [p]),
      narrate(["World"], { lang: "en-IN" }, e, [p]),
    ]);
    expect(seen).toHaveLength(1);
  });

  it("fails closed for invalid budget configuration", async () => {
    const { p, seen } = engine("a");
    for (const limit of ["NaN", "Infinity", "-1", "1.5"]) {
      expect(await narrate(["Hello"], { lang: "en-IN" }, await env({ TTS_DAILY_CHAR_LIMIT: limit }), [p])).toEqual({ error: "Invalid TTS_DAILY_CHAR_LIMIT" });
    }
    expect(seen).toHaveLength(0);
  });

  it("reports an error instead of throwing when nothing is switched on", async () => {
    expect(await narrate(["Hi."], { lang: "en-IN" }, await env())).toEqual({ error: expect.stringContaining("TTS_PROVIDERS") });
  });

  it("rejects a voiceover that speech recognition does not hear word for word", async () => {
    const e = await env();
    const fake = join(e.TTS_CACHE_DIR, "asr.cjs");
    // Stands in for faster-whisper: drains the WAV, prints a garbled transcript.
    await writeFile(fake, 'process.stdin.resume();process.stdin.on("end",()=>console.log("and you need hee paa good days"));');
    const { p, seen } = engine("a");
    const r = await narrate(["You need five good days."], { lang: "en-IN" }, { ...e, TTS_ASR_COMMAND: `${process.execPath} ${fake}` }, [p]);
    expect(r).toEqual({ error: expect.stringContaining("Speech check failed") });
    expect(seen.map((s) => s.speed)).toEqual([1, 0.95, 1.05]);
  }, 30_000);

  it("accepts the first take that speech recognition confirms", async () => {
    const e = await env();
    const fake = join(e.TTS_CACHE_DIR, "asr.cjs");
    await writeFile(fake, 'process.stdin.resume();process.stdin.on("end",()=>console.log("You need 5 good days"));');
    const { p, seen } = engine("a");
    const r = await narrate(["You need five good days."], { lang: "en-IN" }, { ...e, TTS_ASR_COMMAND: `${process.execPath} ${fake}` }, [p]);
    expect("error" in r).toBe(false);
    expect(seen).toHaveLength(1);
  }, 30_000);
});
