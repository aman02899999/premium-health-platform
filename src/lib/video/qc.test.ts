import { describe, expect, it } from "vitest";
import { evaluate, parseFfmpegLog, windowPeakDb } from "./qc";

const LOG = `Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'reel.mp4':
  Duration: 00:00:21.40, start: 0.000000, bitrate: 2400 kb/s
  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1080x1920 [SAR 1:1 DAR 9:16], 2200 kb/s, 30 fps, 30 tbr, 15360 tbn (default)
  Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, stereo, fltp, 128 kb/s (default)
[blackdetect @ 0x1] black_start:0 black_end:0.2 black_duration:0.2
[Parsed_volumedetect_0 @ 0x2] mean_volume: -19.4 dB
[Parsed_volumedetect_0 @ 0x2] max_volume: -1.2 dB`;

const expectReel = { width: 1080, height: 1920, fps: 30, minSeconds: 8, maxSeconds: 90 };

describe("video QC", () => {
  it("parses ffmpeg's log", () => {
    expect(parseFfmpegLog(LOG)).toEqual({
      width: 1080, height: 1920, fps: 30, duration: 21.4, hasAudio: true, audioRate: 48000,
      maxVolumeDb: -1.2, meanVolumeDb: -19.4, black: [{ start: 0, end: 0.2 }],
    });
  });

  it("passes a good Reel (a short fade-in from black is allowed)", () => {
    const r = evaluate(parseFfmpegLog(LOG), { ...expectReel, narrationSeconds: 20.9 });
    expect(r.checks.filter((c) => !c.ok)).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("fails clipping, silence, missing audio, wrong size, long black and truncated narration", () => {
    const bad = parseFfmpegLog(
      LOG.replace("1080x1920", "720x1280").replace("max_volume: -1.2", "max_volume: 0.0").replace(/\n.*Audio:.*\n/, "\n")
        .replace("mean_volume: -19.4", "mean_volume: -91.0").replace("black_end:0.2", "black_end:3.0"),
    );
    const r = evaluate(bad, { ...expectReel, narrationSeconds: 25 });
    expect(r.ok).toBe(false);
    expect(r.checks.filter((c) => !c.ok).map((c) => c.name).sort()).toEqual(
      ["audio level", "audio present", "narration not truncated", "no black frames", "no clipping", "resolution"].sort(),
    );
  });

  it("measures the voice level inside a window (silent CTA check)", () => {
    const s = new Int16Array(48_000 * 2);
    s.fill(8000, 0, 48_000);
    expect(windowPeakDb(s, 48_000, 1)).toBe(-Infinity);
    expect(windowPeakDb(s, 48_000, 0, 1)).toBeGreaterThan(-13);
  });
});
