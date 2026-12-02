// Private preview: renders one narrated daily Reel locally and runs the video QC on it.
// Nothing is uploaded or posted. Usage (needs a speech provider switched on, e.g. Kokoro):
//   TTS_PROVIDERS=command TTS_COMMAND="python -I scripts/tts/kokoro_tts.py" KOKORO_DIR=... \
//   npx tsx --conditions=react-server scripts/voice/render-sample.ts 2026-12-03 en-IN out/dir
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { dailyPost, type PostBiz } from "@/lib/growth/daily-posts";
import { reelFrames } from "@/lib/social/reel-frames";
import { reelLines } from "@/lib/social/reel-narration";
import { FADE, reelScenes } from "@/lib/social/reel-scenes";
import { encodeReel, ffmpegPath } from "@/lib/social/reel-video";
import { inspectVideo } from "@/lib/video/qc-run";
import { windowPeakDb } from "@/lib/video/qc";
import type { VoiceLang } from "@/lib/voice/lexicon";
import { narrationTrack } from "@/lib/voice/track";
import { readWav } from "@/lib/voice/wav";

async function main() {
  const [date = "2026-12-03", lang = "en-IN", out = "voice-sample"] = process.argv.slice(2);
  const biz: PostBiz = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://www.royalfitnesclub.in", coach: "Aman Sharma", area: "Sector 93, Noida" };
  const post = dailyPost(date, biz);
  const scenes = reelScenes(post);
  const lines = reelLines(scenes);
  const track = await narrationTrack(scenes.map((s) => s.seconds), lines, FADE, { lang: lang as VoiceLang });
  if ("error" in track) throw new Error(track.error);
  const frames = await reelFrames(scenes, biz, null);
  const mp4 = await encodeReel(frames, track.seconds, Date.parse(date) / 86_400_000, track.wav);
  await mkdir(out, { recursive: true });
  const file = join(out, `reel-${date}-${lang}.mp4`);
  await writeFile(file, mp4);
  await writeFile(join(out, `reel-${date}-${lang}.srt`), track.srt);
  await writeFile(join(out, `reel-${date}-${lang}-voice.wav`), track.wav);
  const total = track.seconds.reduce((t, s) => t + s, 0) - FADE * (track.seconds.length - 1);
  const qc = await inspectVideo(ffmpegPath() ?? "ffmpeg", file, { width: 1080, height: 1920, fps: 30, minSeconds: 8, maxSeconds: 90, narrationSeconds: track.voiceEnd });
  const voice = readWav(track.wav);
  const ctaPeak = windowPeakDb(voice.samples, voice.rate, track.silentFrom);
  const report = { file, post: post.title, lines, provider: track.provider, chars: track.chars, seconds: track.seconds, total, voiceEnd: track.voiceEnd, silentFrom: track.silentFrom, ctaVoicePeakDb: ctaPeak, qc: { ok: qc.ok, checks: qc.checks } };
  await writeFile(join(out, `reel-${date}-${lang}-qc.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
