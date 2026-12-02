import "server-only";
import { dailyPost, type DailyPost, type PostBiz } from "@/lib/growth/daily-posts";
import { galleryDataUrl } from "./cover";
import { reelFrames } from "./reel-frames";
import { FADE, reelScenes } from "./reel-scenes";
import { reelLines } from "./reel-narration";
import { encodeReel } from "./reel-video";
import type { VoiceLang } from "@/lib/voice/lexicon";
import { narrationTrack } from "@/lib/voice/track";

const dayNumber = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/** The day's Reel as an MP4: the day's post, scene by scene. */
export async function renderReel(date: string, biz: PostBiz): Promise<Buffer> {
  return renderReelPost(dailyPost(date, biz), dayNumber(date), null, biz);
}

/**
 * Any post as a Reel. `seed` picks the music track; `photo` (a public/gallery file) goes behind
 * the opening and closing screens.
 */
export async function renderReelPost(post: DailyPost, seed: number, photo: string | null, biz: PostBiz, voice: VoiceLang | null = reelVoice()): Promise<Buffer> {
  const scenes = reelScenes(post);
  const frames = await reelFrames(scenes, biz, photo ? await galleryDataUrl(photo, 1080, 1920) : null);
  const base = scenes.map((s) => s.seconds);
  if (voice) {
    const track = await narrationTrack(base, reelLines(scenes), FADE, { lang: voice });
    if (!("error" in track)) return encodeReel(frames, track.seconds, seed, track.wav);
    // Never publish a half-voiced Reel: log and fall back to the music-only version.
    console.warn(`[reel] narration skipped: ${track.error}`);
  }
  return encodeReel(frames, base, seed);
}

/** REEL_NARRATION=en-IN or hi-IN switches on voiceover for the daily Reels (off by default). */
export function reelVoice(env: Record<string, string | undefined> = process.env): VoiceLang | null {
  const v = env.REEL_NARRATION;
  return v === "en-IN" || v === "hi-IN" ? v : null;
}
