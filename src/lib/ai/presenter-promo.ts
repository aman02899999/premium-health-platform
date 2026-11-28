// Talking-presenter promo clips (GitHub Action "Gemini visuals", kind = presenter), paid from the Google Cloud
// credit. One AI-generated presenter (not the owner, not any real person) says one scripted line per
// 8-second Veo clip, with Veo's own audio so the lips match. Every clip is ASR-checked against the
// line before use, and the end card is added later with music only (house rule: no voice in the CTA).
// Plain module so the Action script and the tests can both use it.

export type PresenterScene = { id: string; shot: string; line: string };
export type PresenterPromo = { id: string; presenter: string; setting: string; scenes: PresenterScene[] };

const CHALLENGE: PresenterPromo = {
  id: "challenge",
  presenter:
    "A fictional, AI-generated Indian man about 35 years old, fit and friendly, short neat black hair, trimmed beard, warm brown eyes, wearing a plain black crew-neck t-shirt with no text or logo. He is not a celebrity and does not resemble any real person.",
  setting: "A clean, modern Indian gym in the evening, dumbbell racks and machines softly blurred behind him, warm gold practical lights.",
  scenes: [
    { id: "c1-hook", shot: "Close-up, he looks straight into the camera and smiles.", line: "नमस्ते! क्या आप जानते हो, आपका फिटनेस ज्ञान आपको फ्री जिम मेंबरशिप दिला सकता है?" },
    { id: "c2-what", shot: "Medium shot, he walks slowly past the dumbbell rack while talking to the camera.", line: "रॉयल फिटनेस क्लब लाया है रॉयल नॉलेज चैलेंज. तीन लेवल: बिगिनर, इंटरमीडिएट और एडवांस." },
    { id: "c3-how", shot: "Medium close-up, he holds a smartphone up near his chest, screen facing the camera and blank, and talks to the camera.", line: "हर लेवल में बीस सवाल, हर बार अलग. पास करो, सर्टिफिकेट और बैज पाओ." },
    { id: "c4-prize", shot: "Close-up, he leans in slightly, serious at first, then smiles.", line: "हर महीने के टॉपर को तीन महीने की फ्री मेंबरशिप, जिसकी कीमत पाँच हज़ार रुपये है." },
    { id: "c5-extra", shot: "Medium shot, he gives a thumbs up at the end of the line.", line: "रोज़ का सवाल, स्ट्रीक और दोस्तों को बुलाकर एक्स्ट्रा मौका. खेलना बिल्कुल फ्री है." },
  ],
};

const PROMOS: Record<string, PresenterPromo> = { challenge: CHALLENGE };

export const presenterPromo = (id: string | undefined): PresenterPromo => PROMOS[id ?? ""] ?? CHALLENGE;

const LOOK = "Photorealistic, natural skin texture, shallow depth of field, vertical 9:16 framing. No text, captions, subtitles, logos or watermarks anywhere in the frame.";

/** The still that every clip starts from, so the same face appears in every scene. */
export const presenterStillPrompt = (p: PresenterPromo, s: PresenterScene) => `${p.presenter} ${p.setting} ${s.shot} His mouth is closed, relaxed expression. ${LOOK}`;

/** Veo prompt: the exact Hindi line in quotes, spoken once, nothing else said, no music. */
export const presenterClipPrompt = (p: PresenterPromo, s: PresenterScene) =>
  `${p.presenter} ${p.setting} ${s.shot} He speaks clearly in Hindi, in a warm, confident, natural voice, at a relaxed pace, with accurate lip movement, and says exactly: "${s.line}" He says nothing else. Audio: only his voice and quiet gym room tone, no music, no other voices. ${LOOK}`;

/** Lines must fit an 8-second clip with a short pause at each end (about 7 s of speech). */
export const MAX_LINE_CHARS = 95;
const FORBIDDEN = /(\d|आखिरी मौका|जल्दी करो|सिर्फ आज|गारंटी|last chance|hurry|guarantee)/i;
export function sceneProblems(s: PresenterScene): string[] {
  const out: string[] = [];
  if (s.line.length > MAX_LINE_CHARS) out.push(`${s.id}: line is ${s.line.length} chars (max ${MAX_LINE_CHARS})`);
  const bad = s.line.match(FORBIDDEN);
  if (bad) out.push(`${s.id}: "${bad[0]}" (write numbers as words; no urgency or guarantees)`);
  return out;
}
