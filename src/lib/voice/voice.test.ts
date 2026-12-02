import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { hindiNumber, speakable } from "./lexicon";
import { narrationMix } from "./mix";
import { activeProviders, type SpeechProvider } from "./providers";
import { signV4 } from "./sigv4";
import { fitScenes, sceneStarts, toSrt, totalSeconds } from "./timeline";
import { pcmToWav, peakDb, placeClips, readWav, wavSeconds, writeWav } from "./wav";

const tone = (seconds: number, rate = 48_000, amp = 0.5) => {
  const s = new Int16Array(Math.round(seconds * rate));
  for (let i = 0; i < s.length; i++) s[i] = Math.round(Math.sin((i / rate) * 2 * Math.PI * 220) * amp * 32767);
  return writeWav({ rate, channels: 1, samples: s });
};

describe("wav helpers", () => {
  it("round-trips a WAV and measures its length", () => {
    const w = tone(1.5);
    expect(wavSeconds(w)).toBeCloseTo(1.5, 3);
    expect(readWav(w).rate).toBe(48_000);
  });

  it("wraps headerless PCM (Polly) and rejects non-WAV input", () => {
    expect(wavSeconds(pcmToWav(Buffer.alloc(32_000), 16_000))).toBeCloseTo(1, 3);
    expect(() => readWav(Buffer.from("hello world, not audio"))).toThrow(/Not a WAV/);
  });

  it("reads streamed WAVs whose data size is unknown", () => {
    const w = tone(0.5);
    w.writeUInt32LE(0xffffffff, 40);
    expect(wavSeconds(w)).toBeCloseTo(0.5, 3);
  });

  it("places clips at their start times on a silent track", () => {
    const track = readWav(placeClips([{ at: 1, wav: tone(0.5) }], 3));
    expect(track.samples.length).toBe(3 * 48_000);
    expect(peakDb({ ...track, samples: track.samples.subarray(0, 48_000) })).toBe(-Infinity);
    expect(peakDb({ ...track, samples: track.samples.subarray(48_000, 72_000) })).toBeGreaterThan(-7);
  });

  it("refuses clips at another sample rate instead of playing them at the wrong speed", () => {
    expect(() => placeClips([{ at: 0, wav: tone(0.2, 24_000) }], 1)).toThrow(/48000 Hz mono/);
  });
});

describe("timeline fitting", () => {
  const fade = 0.4;

  it("keeps silent scenes and short lines at their original length", () => {
    const r = fitScenes([3, 3, 3.5], [1, null, null], { fade });
    expect(r.seconds).toEqual([3, 3, 3.5]);
    expect(r.total).toBeCloseTo(totalSeconds([3, 3, 3.5], fade));
  });

  it("stretches a scene so the whole line plays between the cross-fades", () => {
    const r = fitScenes([3, 3, 3.5], [null, 4, null], { fade, lead: 0.25, tail: 0.35 });
    expect(r.seconds[1]).toBeCloseTo(0.4 + 0.25 + 4 + 0.35 + 0.4);
    const p = r.placements[0];
    const start = sceneStarts(r.seconds, fade)[1];
    expect(p.at).toBeCloseTo(start + fade + 0.25);
    // The line ends before the next scene's cross-fade begins.
    expect(p.at + p.seconds).toBeLessThanOrEqual(start + r.seconds[1] - fade + 1e-9);
  });

  it("reports a line too long for one scene instead of cutting it", () => {
    expect(fitScenes([3, 3], [20, null], { fade, maxScene: 12 }).tooLong).toEqual([0]);
  });

  it("writes SRT cues with correct timestamps", () => {
    expect(toSrt([{ at: 61.5, seconds: 2.25, text: " Hello " }])).toBe("1\n00:01:01,500 --> 00:01:03,750\nHello\n");
  });
});

describe("pronunciation", () => {
  it("expands gym shorthand for Indian English", () => {
    expect(speakable("Do 3x12 HIIT for 20 min, eat 30g protein & check BMI 🔥 #fitness", "en-IN")).toBe(
      "Do 3 sets of 12 hit for 20 minutes, eat 30 grams protein and check B M I",
    );
  });

  it("speaks rupee prices and drops links and handles", () => {
    expect(speakable("Monthly ₹1,500 at www.royalfitnesclub.in @royalfitness93_", "en-IN")).toBe("Monthly 1500 rupees at");
  });

  it("writes Hindi numbers as words with Indian grouping", () => {
    expect(hindiNumber(0)).toBe("शून्य");
    expect(hindiNumber(45)).toBe("पैंतालीस");
    expect(hindiNumber(99)).toBe("निन्यानबे");
    expect(hindiNumber(1500)).toBe("एक हज़ार पाँच सौ");
    expect(hindiNumber(250000)).toBe("दो लाख पचास हज़ार");
    expect(speakable("रोज़ 30 मिनट चलो, ₹1,500 महीना", "hi-IN")).toBe("रोज़ तीस मिनट चलो, एक हज़ार पाँच सौ रुपये महीना");
  });

  it("writes English f-sound loanwords with a nukta so they are not read as p", () => {
    expect(speakable("फैट लॉस और फिटनेस", "hi-IN")).toBe("फ़ैट लॉस और फ़िटनेस");
  });
});

describe("AWS SigV4", () => {
  const credentials = { accessKeyId: "AKIDEXAMPLE", secretAccessKey: "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY" };

  it("matches the AWS test-suite signature (get-vanilla)", () => {
    const h = signV4({ method: "GET", url: "https://example.amazonaws.com/", region: "us-east-1", service: "service", headers: {}, body: "", credentials, amzDate: "20150830T123600Z" });
    expect(h.authorization).toBe(
      "AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/service/aws4_request, SignedHeaders=host;x-amz-date, Signature=5fa00fa31553b73ebf1942676e86291e8372ff2a2260956d9b8aae1d763fbf31",
    );
  });

  it("matches the AWS documentation example (IAM ListUsers)", () => {
    const h = signV4({
      method: "GET",
      url: "https://iam.amazonaws.com/?Action=ListUsers&Version=2010-05-08",
      region: "us-east-1",
      service: "iam",
      headers: { "content-type": "application/x-www-form-urlencoded; charset=utf-8" },
      body: "",
      credentials,
      amzDate: "20150830T123600Z",
    });
    expect(h.authorization).toContain("Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7");
  });
});

describe("provider gating", () => {
  const fake = (id: string, ready = true): SpeechProvider => ({ id, ready: () => ready, synth: async () => tone(0.1) });
  const registry = { command: fake("command"), polly: fake("polly", false), google: fake("google") };

  it("is off unless the owner names providers", () => {
    expect(activeProviders({}, registry)).toEqual([]);
  });

  it("keeps the owner's order and skips providers that are not switched on", () => {
    expect(activeProviders({ TTS_PROVIDERS: "google, polly,command,unknown" }, registry).map((p) => p.id)).toEqual(["google", "command"]);
  });

  it("needs the explicit paid-service switch and keys for Polly and Google", async () => {
    const { pollyProvider, googleProvider } = await import("./providers");
    expect(pollyProvider.ready({ AWS_ACCESS_KEY_ID: "x", AWS_SECRET_ACCESS_KEY: "y" })).toBe(false);
    expect(pollyProvider.ready({ TTS_POLLY_ENABLED: "on", AWS_ACCESS_KEY_ID: "x", AWS_SECRET_ACCESS_KEY: "y" })).toBe(true);
    expect(googleProvider.ready({ K_SERVICE: "site" })).toBe(false);
    expect(googleProvider.ready({ TTS_GOOGLE_ENABLED: "on", K_SERVICE: "site" })).toBe(true);
  });
});

describe("narration mix", () => {
  it("ducks music with a voice-keyed sidechain compressor", () => {
    const g = narrationMix(5).join(";");
    expect(g).toContain("[5:a]aresample=48000");
    expect(g).toContain("[music][key]sidechaincompress");
    expect(g).toContain("[bed][voice]amix");
  });
});
