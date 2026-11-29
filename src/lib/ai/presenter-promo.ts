// Talking-presenter promo clips (GitHub Action "Gemini visuals", kind = presenter), paid from the Google Cloud
// credit. One AI-generated presenter (not the owner, not any real person) says one scripted line per
// 8-second Veo clip, with Veo's own audio so the lips match. Every clip is ASR-checked against the
// line before use, and the end card is added later with music only (house rule: no voice in the CTA).
// Plain module so the Action script and the tests can both use it.

export type PresenterScene = { id: string; shot: string; line: string };
/** `looks`: other presenter descriptions to offer as options (stills only, scene 1). */
export type PresenterPromo = { id: string; presenter: string; setting: string; scenes: PresenterScene[]; looks?: string[] };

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

// Owner, 29 Nov: a woman of about 25 instead, standing in the left corner over a screen recording
// of the real /challenge page. She is shot on chroma-key green so the page can go behind her.
const WOMAN = "a fictional, AI-generated Indian woman about 25 years old, a friendly professional fitness coach, beautiful natural face with a defined jawline, warm Indian skin tone, long straight black hair, natural light makeup, confident warm smile. She is not a celebrity and does not resemble any real person.";
const CHALLENGE_F: PresenterPromo = {
  id: "challenge-f",
  // Owner picked option 3 (29 Nov): ponytail, white t-shirt. Face: scripts/gemini/presenter/challenge-f-base.png
  presenter: `Waist-up shot of ${WOMAN} Hair in a high sleek ponytail. She wears a fitted white athletic t-shirt with no text or logo.`,
  setting: "Plain flat solid chroma-key green background (#00B140), evenly lit, no shadows, nothing else in the background. She stands turned slightly toward the right side of the frame, as if presenting a screen beside her.",
  looks: [
    `Waist-up shot of ${WOMAN} Hair open and falling over one shoulder. She wears a fitted maroon athletic zip jacket over a black top, no text or logo.`,
    `Waist-up shot of ${WOMAN} She wears a fitted black full-sleeve athletic top with no text or logo.`,
  ],
  scenes: [
    { id: "f1-hook", shot: "She smiles at the camera and waves once.", line: "नमस्ते! फिटनेस का ज्ञान है? तो रॉयल नॉलेज चैलेंज खेलिए और इनाम जीतिए." },
    { id: "f2-prize", shot: "She points to the right side of the frame, then looks back at the camera.", line: "पास करने पर सर्टिफिकेट और बैज. महीने के टॉपर को तीन महीने की फ्री मेंबरशिप." },
    { id: "f3-more", shot: "She counts on her fingers while talking.", line: "और भी इनाम: एक महीने की मेंबरशिप, ऑनलाइन डाइट प्लान और फ्री जिम पास." },
    { id: "f4-join", shot: "She points to the right side of the frame.", line: "हिस्सा लेना आसान है. वेबसाइट पर चैलेंज खोलिए और साइन इन कीजिए." },
    { id: "f5-play", shot: "She gestures to the right side of the frame with an open hand.", line: "अपना लेवल चुनिए, बीस सवालों के जवाब दीजिए, और अपना रिज़ल्ट तुरंत देखिए." },
    { id: "f6-extra", shot: "She smiles and gives a thumbs up at the end of the line.", line: "रोज़ का सवाल और दोस्तों को बुलाकर एक्स्ट्रा मौका भी. खेलना बिल्कुल फ्री है." },
  ],
};

const PROMOS: Record<string, PresenterPromo> = { challenge: CHALLENGE, "challenge-f": CHALLENGE_F };

export const presenterPromo = (id: string | undefined): PresenterPromo => PROMOS[id ?? ""] ?? CHALLENGE;

const LOOK = "Photorealistic, natural skin texture, shallow depth of field, vertical 9:16 framing. No text, captions, subtitles, logos or watermarks anywhere in the frame.";

/** The still that every clip starts from, so the same face appears in every scene. */
export const presenterStillPrompt = (p: PresenterPromo, s: PresenterScene) => `${p.presenter} ${p.setting} ${s.shot} Mouth closed, relaxed expression. ${LOOK}`;

/** Veo prompt: the exact Hindi line in quotes, spoken once, nothing else said, no music. */
export const presenterClipPrompt = (p: PresenterPromo, s: PresenterScene) =>
  `${p.presenter} ${p.setting} ${s.shot} The presenter speaks clearly in Hindi, in a warm, confident, natural voice, at a relaxed pace, with accurate lip movement, and says exactly: "${s.line}" Nothing else is said. Audio: only the presenter's voice and quiet room tone, no music, no other voices. ${LOOK}`;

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
