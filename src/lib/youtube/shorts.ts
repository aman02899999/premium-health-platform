import "server-only";
import type { PostBiz } from "@/lib/growth/daily-posts";
import { GALLERY } from "@/lib/growth/month-plan";
import { galleryDataUrl } from "@/lib/social/cover";
import type { Short } from "./shorts-bank";
import { FADE, MAX_SECONDS, shortScenes, shortSeconds } from "./shorts-core";
import { sceneSecondsOf, shortLines, stretchTimed } from "./shorts-narration";
import { narrationTrack } from "@/lib/voice/track";
import { musicPlan, renderMusic, wav } from "./music";
import { shortFrames } from "./shorts-frames";
import { encodeShort } from "./shorts-video";

/** The coach's photo behind the opening and closing screens, a different one for each Short. */
export const shortPhoto = (index: number) => GALLERY[index % GALLERY.length];

/**
 * A Short as an MP4. `index` is its place in the bank: it picks the photo and its own music.
 * With SHORTS_NARRATION=on and a Devanagari script on the Short, it is voiced; any voice failure
 * (engine down, speech check failed, budget reached) gives the music-only Short instead.
 */
export async function renderShort(short: Short, index: number, biz: PostBiz, voiced = shortsVoiced()): Promise<Buffer> {
  let timed = shortScenes(short);
  let narration: Buffer | undefined;
  const lines = voiced ? shortLines(timed, short.narration) : null;
  if (lines) {
    const track = await narrationTrack(timed.map(sceneSecondsOf), lines, FADE, { lang: "hi-IN" });
    if ("error" in track) console.warn(`[shorts] narration skipped for ${short.id}: ${track.error}`);
    else if (shortSeconds(stretchTimed(timed, track.seconds)) > MAX_SECONDS) console.warn(`[shorts] narration skipped for ${short.id}: voiced Short would pass ${MAX_SECONDS} s`);
    else {
      timed = stretchTimed(timed, track.seconds);
      narration = track.wav;
    }
  }
  const frames = await shortFrames(timed, biz, await galleryDataUrl(shortPhoto(index), 1080, 1920));
  const music = wav(renderMusic(musicPlan(index), shortSeconds(timed) + 1));
  return encodeShort(frames, music, narration);
}

export const shortsVoiced = (env: Record<string, string | undefined> = process.env) => env.SHORTS_NARRATION === "on";
