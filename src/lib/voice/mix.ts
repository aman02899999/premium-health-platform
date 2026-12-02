// The ffmpeg audio graph that lays narration over a video's music. Pure and shared by the Reel and
// Shorts encoders. The music really ducks: a sidechain compressor keyed by the voice pulls it down
// while someone is speaking and lets it back up in pauses and in the silent CTA/ending, instead of
// holding it at one low level for the whole video.

export const DUCK = { bed: 0.6, threshold: 0.02, ratio: 12, attack: 15, release: 400 } as const;

/** `[aout]` (music or silence) + input `voiceInput` → `[mixed]`. */
export function narrationMix(voiceInput: number): string[] {
  const fmt = "aformat=sample_rates=48000:channel_layouts=stereo";
  return [
    `[${voiceInput}:a]aresample=48000,${fmt},apad,asplit=2[voice][key]`,
    `[aout]${fmt},volume=${DUCK.bed}[music]`,
    `[music][key]sidechaincompress=threshold=${DUCK.threshold}:ratio=${DUCK.ratio}:attack=${DUCK.attack}:release=${DUCK.release}[bed]`,
    "[bed][voice]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89[mixed]",
  ];
}
