// Turns on-screen text into something a speech engine reads naturally. Pure.
// - Drops what should never be spoken: emoji, hashtags, URLs, @handles, bullet marks.
// - Expands gym and nutrition shorthand (HIIT, BMI, kg, 3x12, ₹) the way a coach would say it.
// - Hindi (Devanagari) lines get numbers as Hindi words (owner rule, 19 Nov 2026: numbers and
//   abbreviations are spelled out before synthesis, because engines misread digits).

export type VoiceLang = "en-IN" | "hi-IN";

const EN_TERMS: [RegExp, string][] = [
  [/\bHIIT\b/g, "hit"],
  [/\bBMI\b/g, "B M I"],
  [/\bBMR\b/g, "B M R"],
  [/\bTDEE\b/g, "T D E E"],
  [/\bDOMS\b/g, "doms"],
  [/\bPCOS\b/g, "P C O S"],
  [/\bPCOD\b/g, "P C O D"],
  [/\bAMRAP\b/gi, "am-rap"],
  [/\bRPE\b/g, "R P E"],
  [/\b1\s?RM\b/gi, "one rep max"],
  [/\bPR\b/g, "P R"],
  [/\bFSSAI\b/g, "F S S A I"],
  [/\bWHO\b/g, "World Health Organization"],
  [/\bICMR\b/g, "I C M R"],
  [/\bB12\b/g, "B twelve"],
  [/\bD3\b/g, "D three"],
  [/\bkcal\b/gi, "kilocalories"],
  [/(\d)\s?kgs?\b/gi, "$1 kilos"],
  [/(\d)\s?g\b/g, "$1 grams"],
  [/(\d)\s?mins?\b/gi, "$1 minutes"],
  [/(\d)\s?hrs?\b/gi, "$1 hours"],
  [/(\d)\s?ml\b/gi, "$1 millilitres"],
  [/(\d+)\s?[x×]\s?(\d+)\b/g, "$1 sets of $2"],
  [/(\d)\s?%/g, "$1 percent"],
  [/\bvs\.?\b/gi, "versus"],
  [/&/g, " and "],
  [/\be\.g\.\s?/gi, "for example, "],
  [/\bi\.e\.\s?/gi, "that is, "],
];

const HI_LOANWORDS: [RegExp, string][] = [
  [/फैट/g, "फ़ैट"],
  [/फिटनेस/g, "फ़िटनेस"],
  [/फिट(?!नेस)/g, "फ़िट"],
  [/फूड/g, "फ़ूड"],
  [/फाइबर/g, "फ़ाइबर"],
  [/फ्री/g, "फ़्री"],
];

const HI_ONES = [
  "शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ",
  "दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस",
  "बीस", "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "छब्बीस", "सत्ताईस", "अट्ठाईस", "उनतीस",
  "तीस", "इकतीस", "बत्तीस", "तैंतीस", "चौंतीस", "पैंतीस", "छत्तीस", "सैंतीस", "अड़तीस", "उनतालीस",
  "चालीस", "इकतालीस", "बयालीस", "तैंतालीस", "चवालीस", "पैंतालीस", "छियालीस", "सैंतालीस", "अड़तालीस", "उनचास",
  "पचास", "इक्यावन", "बावन", "तिरेपन", "चौवन", "पचपन", "छप्पन", "सत्तावन", "अट्ठावन", "उनसठ",
  "साठ", "इकसठ", "बासठ", "तिरेसठ", "चौंसठ", "पैंसठ", "छियासठ", "सड़सठ", "अड़सठ", "उनहत्तर",
  "सत्तर", "इकहत्तर", "बहत्तर", "तिहत्तर", "चौहत्तर", "पचहत्तर", "छिहत्तर", "सतहत्तर", "अठहत्तर", "उन्यासी",
  "अस्सी", "इक्यासी", "बयासी", "तिरासी", "चौरासी", "पचासी", "छियासी", "सत्तासी", "अट्ठासी", "नवासी",
  "नब्बे", "इक्यानबे", "बानबे", "तिरानबे", "चौरानबे", "पचानबे", "छियानबे", "सत्तानबे", "अट्ठानबे", "निन्यानबे",
];

/** Whole numbers as Hindi words, Indian grouping (हज़ार, लाख, करोड़). */
export function hindiNumber(n: number): string {
  if (!Number.isInteger(n) || n < 0) throw new Error(`Unsupported number ${n}`);
  if (n < 100) return HI_ONES[n];
  const parts: string[] = [];
  const unit = (value: number, word: string) => {
    if (value > 0) parts.push(`${hindiNumber(value)} ${word}`);
  };
  unit(Math.floor(n / 10_000_000), "करोड़");
  unit(Math.floor(n / 100_000) % 100, "लाख");
  unit(Math.floor(n / 1000) % 100, "हज़ार");
  unit(Math.floor(n / 100) % 10, "सौ");
  if (n % 100) parts.push(HI_ONES[n % 100]);
  return parts.join(" ");
}

const strip = (text: string) =>
  text
    .replace(/https?:\/\/\S+|www\.\S+/gi, " ")
    .replace(/[#@][\p{L}\p{N}_]+/gu, " ")
    .replace(/\p{Extended_Pictographic}|️|‍/gu, " ")
    .replace(/^[\s•·\-–—*]+/gm, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");

/** Text as it should be sent to the speech engine. */
export function speakable(text: string, lang: VoiceLang): string {
  let out = strip(text);
  // Rupees: "₹1,500" → "1500 rupees" / "पंद्रह सौ रुपये".
  out = out.replace(/₹\s?([\d,]+)/g, (_, n: string) => (lang === "hi-IN" ? `${n.replace(/,/g, "")} रुपये` : `${n.replace(/,/g, "")} rupees`));
  if (lang === "en-IN") {
    for (const [re, to] of EN_TERMS) out = out.replace(re, to);
  } else {
    out = out.replace(/(\d)\s?(kg|किलो)\b/gi, "$1 किलो").replace(/(\d)\s?%/g, "$1 प्रतिशत");
    // English loanwords with an f sound need फ़ (nukta); plain फ is read as an aspirated p
    // ("फैट" came out as "पैट" in the 2 Dec speech check).
    for (const [from, to] of HI_LOANWORDS) out = out.replace(from, to);
    out = out.replace(/\d[\d,]*/g, (m) => {
      const n = Number(m.replace(/,/g, ""));
      return Number.isSafeInteger(n) && n < 1_000_000_000 ? hindiNumber(n) : m;
    });
  }
  return out.replace(/\s+([,.!?।])/g, "$1").replace(/\s{2,}/g, " ").trim();
}
