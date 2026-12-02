import "server-only";
import { spawn } from "node:child_process";
import { credentials as gcpCredentials } from "@/lib/ai/vertex";
import type { VoiceLang } from "./lexicon";
import { signV4 } from "./sigv4";
import { pcmToWav, readWav } from "./wav";

// Speech providers behind one interface. Every provider returns a 16-bit PCM WAV or throws.
// Nothing here runs unless named in TTS_PROVIDERS, and the two paid clouds each need their own
// explicit switch too, so no billable speech call can happen by accident:
//   command — any local/open-source engine behind a small CLI (scripts/tts/kokoro_tts.py: free,
//             Apache-2.0 Kokoro voices). Runs on a render runner, not the web container.
//   polly   — Amazon Polly neural en-IN/hi-IN (Kajal). Needs TTS_POLLY_ENABLED=on + AWS keys.
//   google  — Google Cloud Text-to-Speech via the Cloud Run service account (trial credit).
//             Needs TTS_GOOGLE_ENABLED=on and the API enabled by the owner.

export type Gender = "female" | "male";
export type SpeechRequest = { text: string; lang: VoiceLang; gender: Gender; speed: number };
export type SpeechProvider = { id: string; ready(env?: Env): boolean; synth(req: SpeechRequest, env?: Env): Promise<Buffer> };
type Env = Record<string, string | undefined>;

const on = (v: string | undefined) => v === "on" || v === "true" || v === "1";

export function runCommand(cmd: string, input: string | Buffer, timeoutMs: number): Promise<Buffer> {
  // Split on spaces only: TTS_COMMAND is set by the owner/runner, never from user input.
  const [bin, ...args] = cmd.trim().split(/\s+/);
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    let err = "";
    child.stdout.on("data", (d: Buffer) => out.push(d));
    child.stderr.on("data", (d) => (err = (err + d).slice(-1000)));
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("error", (e) => (clearTimeout(timer), reject(e)));
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(Buffer.concat(out));
      else reject(new Error(`speech command exited ${code}: ${err.trim().split("\n").pop() ?? ""}`));
    });
    child.stdin.end(input);
  });
}

export const commandProvider: SpeechProvider = {
  id: "command",
  ready: (env = process.env) => Boolean(env.TTS_COMMAND),
  async synth(req, env = process.env) {
    const wav = await runCommand(env.TTS_COMMAND!, JSON.stringify(req), 120_000);
    readWav(wav); // throws if the engine wrote anything but a PCM WAV
    return wav;
  },
};

/** Polly neural voices that speak Indian English and Hindi. */
const POLLY_VOICE: Record<Gender, string> = { female: "Kajal", male: "Kajal" };

export const pollyProvider: SpeechProvider = {
  id: "polly",
  ready: (env = process.env) => on(env.TTS_POLLY_ENABLED) && Boolean(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY),
  async synth(req, env = process.env) {
    const region = env.TTS_POLLY_REGION || "ap-south-1";
    const url = `https://polly.${region}.amazonaws.com/v1/speech`;
    const rate = Math.round(req.speed * 100);
    // SSML so speed can be set; text is XML-escaped first.
    const esc = req.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const body = JSON.stringify({
      Engine: "neural",
      LanguageCode: req.lang,
      OutputFormat: "pcm",
      SampleRate: "16000",
      TextType: "ssml",
      Text: `<speak><prosody rate="${rate}%">${esc}</prosody></speak>`,
      VoiceId: POLLY_VOICE[req.gender],
    });
    const headers = signV4({
      method: "POST",
      url,
      region,
      service: "polly",
      headers: { "content-type": "application/json" },
      body,
      credentials: { accessKeyId: env.AWS_ACCESS_KEY_ID!, secretAccessKey: env.AWS_SECRET_ACCESS_KEY!, sessionToken: env.AWS_SESSION_TOKEN },
    });
    delete headers.host;
    const res = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Polly ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return pcmToWav(Buffer.from(await res.arrayBuffer()), 16_000);
  },
};

const GOOGLE_VOICE: Record<VoiceLang, Record<Gender, string>> = {
  "en-IN": { female: "en-IN-Chirp3-HD-Aoede", male: "en-IN-Chirp3-HD-Charon" },
  "hi-IN": { female: "hi-IN-Chirp3-HD-Aoede", male: "hi-IN-Chirp3-HD-Charon" },
};

export const googleProvider: SpeechProvider = {
  id: "google",
  ready: (env = process.env) => on(env.TTS_GOOGLE_ENABLED) && Boolean(env.K_SERVICE),
  async synth(req) {
    const { token, project } = await gcpCredentials(fetch);
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "x-goog-user-project": project, "content-type": "application/json" },
      body: JSON.stringify({
        input: { text: req.text },
        voice: { languageCode: req.lang, name: GOOGLE_VOICE[req.lang][req.gender] },
        audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: 24_000, speakingRate: req.speed },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`Google TTS ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const { audioContent } = (await res.json()) as { audioContent: string };
    return Buffer.from(audioContent, "base64");
  },
};

export const PROVIDERS: Record<string, SpeechProvider> = { command: commandProvider, polly: pollyProvider, google: googleProvider };

/** Providers to try, in the owner's order, keeping only those switched on and configured. */
export function activeProviders(env: Env = process.env, registry: Record<string, SpeechProvider> = PROVIDERS): SpeechProvider[] {
  return (env.TTS_PROVIDERS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((id) => registry[id])
    .filter((p): p is SpeechProvider => !!p && p.ready(env));
}
