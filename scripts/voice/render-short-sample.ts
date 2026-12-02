// Private preview: renders one voiced YouTube Short locally from a Devanagari script file and runs
// the video QC. Nothing is uploaded. Usage (with a speech provider switched on):
//   npx tsx --conditions=react-server scripts/voice/render-short-sample.ts <short-id> <script.json> <out-dir>
// script.json: one string (or null) per scene of shortScenes(), as the Short's `narration` field.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { PostBiz } from "@/lib/growth/daily-posts";
import { ffmpegPath } from "@/lib/social/reel-video";
import { inspectVideo } from "@/lib/video/qc-run";
import { shortById, shortScenes, shortSeconds, FADE } from "@/lib/youtube/shorts-core";
import { renderShort } from "@/lib/youtube/shorts";
import { sceneSecondsOf, shortLines, stretchTimed } from "@/lib/youtube/shorts-narration";
import { narrationTrack } from "@/lib/voice/track";

async function main() {
  const [id, scriptFile, out = "voice-sample"] = process.argv.slice(2);
  const base = shortById(id);
  if (!base) throw new Error(`No Short ${id}`);
  const narration = JSON.parse(await readFile(scriptFile, "utf8")) as (string | null)[];
  const short = { ...base, narration };
  const biz: PostBiz = { name: "Royal Fitness Club", phone: "+91 88518 30081", siteUrl: "https://www.royalfitnesclub.in", coach: "Aman Sharma", area: "Sector 93, Noida" };
  // Same track the renderer will build (lines are cached, so this costs nothing extra).
  const timed = shortScenes(short);
  const lines = shortLines(timed, narration)!;
  const track = await narrationTrack(timed.map(sceneSecondsOf), lines, FADE, { lang: "hi-IN" });
  if ("error" in track) throw new Error(track.error);
  const mp4 = await renderShort(short, 0, biz, true);
  await mkdir(out, { recursive: true });
  const file = join(out, `short-${id}-hi-IN.mp4`);
  await writeFile(file, mp4);
  await writeFile(join(out, `short-${id}-hi-IN.srt`), track.srt);
  const total = shortSeconds(stretchTimed(timed, track.seconds));
  const qc = await inspectVideo(ffmpegPath() ?? "ffmpeg", file, { width: 1080, height: 1920, fps: 30, minSeconds: 30, maxSeconds: 90, narrationSeconds: track.voiceEnd });
  const report = { file, total, voiceEnd: track.voiceEnd, silentFrom: track.silentFrom, provider: track.provider, qc: { ok: qc.ok, checks: qc.checks } };
  await writeFile(join(out, `short-${id}-hi-IN-qc.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
