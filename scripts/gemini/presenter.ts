// One-time job (GitHub Action "Gemini visuals", kind = presenter): talking-presenter clips for a promo, paid from the
// Google Cloud credit. For each scene: a still of the same AI presenter (Gemini image, using the base
// still as a face reference), then an 8 s Veo clip from that still WITH audio, so he speaks the line
// with matching lips. Files go to the workflow download only; nothing stays in Google Cloud.
//
//   GCP_ACCESS_TOKEN=... GCP_PROJECT_ID=... PROMO=challenge START=0 COUNT=1 [STILLS_ONLY=true] npx tsx scripts/gemini/presenter.ts
//
// Face consistency: if scripts/gemini/presenter/<promo>-base.png exists (the approved face), every
// still is made from it. Otherwise scene 1's still becomes the base for the run.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { presenterClipPrompt, presenterPromo, presenterStillPrompt, sceneProblems } from "@/lib/ai/presenter-promo";
import { IMAGE_MODELS, modelOrder, VIDEO_MODELS, withModelFallback } from "@/lib/ai/vertex-schema";

const token = process.env.GCP_ACCESS_TOKEN;
const project = process.env.GCP_PROJECT_ID;
if (!token || !project) throw new Error("GCP_ACCESS_TOKEN and GCP_PROJECT_ID are required");
const promo = presenterPromo(process.env.PROMO);
const start = Math.max(0, Number(process.env.START) || 0);
const count = Math.max(1, Math.min(6, Number(process.env.COUNT) || 1));
const stillsOnly = process.env.STILLS_ONLY === "true";
// Full Veo 3.1 for speech (better lips than fast); fast is the fallback.
let videoModels = modelOrder(process.env.VIDEO_MODEL, ["veo-3.1-generate-001", ...VIDEO_MODELS]);
let imageModels = modelOrder(process.env.IMAGE_MODEL, IMAGE_MODELS);
const OUT = path.join(process.cwd(), "out/presenter");
const BASE = `https://us-central1-aiplatform.googleapis.com/v1/projects/${project}/locations/us-central1/publishers/google/models`;
const GLOBAL = `https://aiplatform.googleapis.com/v1/projects/${project}/locations/global/publishers/google/models`;
const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Res = { ok: boolean; status: number; json: Record<string, unknown> };
async function post(url: string, body: unknown): Promise<Res> {
  for (const wait of [0, 20_000, 40_000, 60_000, 90_000]) {
    if (wait) { console.log(`  rate limited, waiting ${wait / 1000}s`); await sleep(wait); }
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(180_000) });
    const r = { ok: res.ok, status: res.status, json: (await res.json().catch(() => ({}))) as Record<string, unknown> };
    if (r.status !== 429) return r;
  }
  return { ok: false, status: 429, json: {} };
}
const errorOf = (r: Res) => `HTTP ${r.status}: ${(r.json.error as { message?: string } | undefined)?.message ?? ""}`.slice(0, 300);

async function still(prompt: string, ref: Buffer | null): Promise<Buffer | string> {
  const parts: unknown[] = [];
  if (ref) parts.push({ inlineData: { mimeType: "image/png", data: ref.toString("base64") } }, { text: "Use the man in this image: keep exactly the same face, hair, beard, build and t-shirt. New shot:" });
  parts.push({ text: prompt });
  const { model, result: r } = await withModelFallback(imageModels, (m) =>
    post(`${GLOBAL}/${m}:generateContent`, { contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "9:16" } } }),
  );
  imageModels = [model];
  if (!r.ok) return errorOf(r);
  const out = ((r.json.candidates as { content?: { parts?: { inlineData?: { data?: string } }[] } }[] | undefined)?.[0]?.content?.parts ?? []).find((x) => x.inlineData?.data)?.inlineData?.data;
  return out ? Buffer.from(out, "base64") : "no image returned (safety filter?)";
}

async function clip(prompt: string, first: Buffer): Promise<Buffer | string> {
  const { model, result: r } = await withModelFallback(videoModels, (m) =>
    post(`${BASE}/${m}:predictLongRunning`, {
      instances: [{ prompt, image: { bytesBase64Encoded: first.toString("base64"), mimeType: "image/png" } }],
      parameters: { aspectRatio: "9:16", durationSeconds: 8, sampleCount: 1, generateAudio: true, personGeneration: "allow_adult", resolution: "1080p" },
    }),
  );
  videoModels = [model];
  if (!r.ok) return errorOf(r);
  for (let i = 0; i < 40; i++) {
    await sleep(15_000);
    const op = await post(`${BASE}/${model}:fetchPredictOperation`, { operationName: r.json.name });
    if (!op.ok) return errorOf(op);
    if (!op.json.done) continue;
    if (op.json.error) return `failed: ${JSON.stringify(op.json.error).slice(0, 200)}`;
    const resp = op.json.response as { videos?: { bytesBase64Encoded?: string }[]; raiMediaFilteredReasons?: string[] } | undefined;
    const v = (resp?.videos ?? [])[0];
    return v?.bytesBase64Encoded ? Buffer.from(v.bytesBase64Encoded, "base64") : `no video returned (filtered: ${(resp?.raiMediaFilteredReasons ?? []).join("; ").slice(0, 200) || "no reason given"})`;
  }
  return "timed out after 10 minutes";
}

/** Safety filters are not deterministic: try the scene's still twice, then a still that already passed. */
async function clipWithRetry(prompt: string, first: Buffer, safe: Buffer | null): Promise<{ out: Buffer | string; tries: string[] }> {
  const tries: string[] = [];
  const frames = [first, first, ...(safe ? [safe] : [])];
  for (const [i, frame] of frames.entries()) {
    if (i) await sleep(10_000);
    const out = await clip(prompt, frame);
    if (typeof out !== "string") return { out, tries: [...tries, i === 2 ? "passed on the safe still" : `passed on try ${i + 1}`] };
    tries.push(out);
    if (!/filter|guidelines/i.test(out)) break;
  }
  return { out: tries[tries.length - 1] ?? "no attempt", tries };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  if (stillsOnly && promo.looks?.length && !existsSync(path.join(process.cwd(), `scripts/gemini/presenter/${promo.id}-base.png`))) {
    // Options for the owner to pick a face: scene 1 in every look, no video.
    const looks = [promo.presenter, ...promo.looks];
    const lines = [`Presenter options, ${new Date().toISOString().slice(0, 10)}`, ""];
    for (const [i, look] of looks.entries()) {
      if (i) await sleep(6_000);
      const img = await still(presenterStillPrompt({ ...promo, presenter: look }, promo.scenes[0]), null);
      const name = `${promo.id}-option-${i + 1}.png`;
      if (typeof img === "string") { lines.push(`- ${name}: FAILED (${img})`); continue; }
      writeFileSync(path.join(OUT, name), img);
      lines.push(`- ${name}: saved`);
    }
    writeFileSync(path.join(OUT, "README.txt"), `${lines.join("\n")}\n`);
    console.log(lines.join("\n"));
    if (!lines.some((l) => l.includes("saved"))) process.exitCode = 1;
    return;
  }
  const ids = (process.env.IDS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const scenes = ids.length ? promo.scenes.filter((s) => ids.includes(s.id)) : promo.scenes.slice(start, start + count);
  const safePath = path.join(process.cwd(), `scripts/gemini/presenter/${promo.id}-safe.png`);
  const safe = existsSync(safePath) ? readFileSync(safePath) : null;
  const problems = scenes.flatMap(sceneProblems);
  if (problems.length) throw new Error(`script breaks the house rules: ${problems.join(", ")}`);
  const basePath = path.join(process.cwd(), `scripts/gemini/presenter/${promo.id}-base.png`);
  let base: Buffer | null = existsSync(basePath) ? readFileSync(basePath) : null;
  const lines = [`Presenter clips, ${new Date().toISOString().slice(0, 10)}, base face: ${base ? "approved file" : "made in this run"}`, ""];
  for (const s of scenes) {
    const img = await still(presenterStillPrompt(promo, s), base);
    if (typeof img === "string") { lines.push(`- ${s.id}: still FAILED (${img})`); continue; }
    writeFileSync(path.join(OUT, `${promo.id}-${s.id}.png`), img);
    if (!base) { base = img; writeFileSync(path.join(OUT, `${promo.id}-base.png`), img); }
    if (stillsOnly) { lines.push(`- ${s.id}: still saved`); continue; }
    await sleep(10_000);
    const { out: vid, tries } = await clipWithRetry(presenterClipPrompt(promo, s), img, safe);
    if (typeof vid === "string") { lines.push(`- ${s.id}: clip FAILED (${tries.join(" | ")})`); continue; }
    writeFileSync(path.join(OUT, `${promo.id}-${s.id}.mp4`), vid);
    lines.push(`- ${s.id}: still + clip saved (${Math.round(vid.length / 1024)} KB, ${videoModels[0]}, ${tries.join(", ")}). Line: ${s.line}`);
  }
  lines.push("", "Before use: ASR-check every clip against its line; label as AI-generated when posting; end card has music only.");
  const readme = lines.join("\n");
  writeFileSync(path.join(OUT, "README.txt"), `${readme}\n`);
  console.log(readme);
  if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `${readme}\n`, { flag: "a" });
  if (!lines.some((l) => l.includes("saved"))) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
