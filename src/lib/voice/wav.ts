// Small, dependency-free helpers for 16-bit PCM WAV: read the header, measure duration, build
// silence and lay clips on a timeline. Pure, so the narration timing can be tested without ffmpeg.

export type Pcm = { rate: number; channels: number; samples: Int16Array };

/** Parses a 16-bit PCM WAV. Walks the chunk list, so files with LIST/fact chunks also work. */
export function readWav(buf: Buffer): Pcm {
  if (buf.length < 12 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("Not a WAV file");
  let pos = 12;
  let fmt: { format: number; channels: number; rate: number; bits: number } | null = null;
  while (pos + 8 <= buf.length) {
    const id = buf.toString("ascii", pos, pos + 4);
    // Streams written to a pipe often carry 0xFFFFFFFF as the data size: read to the end then.
    let size = buf.readUInt32LE(pos + 4);
    const body = pos + 8;
    if (id === "fmt ") {
      fmt = { format: buf.readUInt16LE(body), channels: buf.readUInt16LE(body + 2), rate: buf.readUInt32LE(body + 4), bits: buf.readUInt16LE(body + 14) };
    } else if (id === "data") {
      if (!fmt) throw new Error("WAV data before fmt chunk");
      if (fmt.format !== 1 || fmt.bits !== 16) throw new Error(`Only 16-bit PCM WAV is supported (format ${fmt.format}, ${fmt.bits} bit)`);
      if (size === 0xffffffff || body + size > buf.length) size = buf.length - body;
      size -= size % (2 * fmt.channels);
      const copy = Buffer.from(buf.subarray(body, body + size));
      return { rate: fmt.rate, channels: fmt.channels, samples: new Int16Array(copy.buffer, copy.byteOffset, size / 2) };
    }
    pos = body + size + (size % 2);
  }
  throw new Error("WAV has no data chunk");
}

export function writeWav({ rate, channels, samples }: Pcm): Buffer {
  const data = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/** Wraps headerless little-endian PCM (what Amazon Polly returns for OutputFormat=pcm). */
export const pcmToWav = (raw: Buffer, rate: number, channels = 1): Buffer => {
  const even = raw.subarray(0, raw.length - (raw.length % 2));
  const copy = Buffer.from(even);
  return writeWav({ rate, channels, samples: new Int16Array(copy.buffer, copy.byteOffset, copy.length / 2) });
};

export const wavSeconds = (buf: Buffer): number => {
  const p = readWav(buf);
  return p.samples.length / p.channels / p.rate;
};

/** Peak level in dBFS (0 = full scale; -Infinity = digital silence). */
export function peakDb(p: Pcm): number {
  let peak = 0;
  for (let i = 0; i < p.samples.length; i++) peak = Math.max(peak, Math.abs(p.samples[i]));
  return peak === 0 ? -Infinity : 20 * Math.log10(peak / 32768);
}

/**
 * Lays mono clips on one silent track at the given start times (seconds). Clips must share one
 * sample rate (the synthesiser normalises every clip to 48 kHz mono first). Overlaps are summed
 * and clamped, though the timeline planner never produces them.
 */
export function placeClips(clips: { at: number; wav: Buffer }[], totalSeconds: number, rate = 48_000): Buffer {
  const out = new Int16Array(Math.ceil(totalSeconds * rate));
  for (const clip of clips) {
    const p = readWav(clip.wav);
    if (p.rate !== rate || p.channels !== 1) throw new Error(`Clip must be ${rate} Hz mono (got ${p.rate} Hz, ${p.channels} ch)`);
    const start = Math.round(clip.at * rate);
    for (let i = 0; i < p.samples.length && start + i < out.length; i++) {
      out[start + i] = Math.max(-32768, Math.min(32767, out[start + i] + p.samples[i]));
    }
  }
  return writeWav({ rate, channels: 1, samples: out });
}
