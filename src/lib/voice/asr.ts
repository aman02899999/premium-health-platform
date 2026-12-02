// Compares what the speech engine was asked to say with what speech recognition heard back.
// Pure. Word accuracy = 1 - word edit distance / words expected (so 1 = every word heard).
import { hindiNumber, type VoiceLang } from "./lexicon";

const EN_NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

/**
 * Hindi ASR spells loosely: nukta (ज़/ज), long/short vowel signs (ी/ि, ू/ु) and ॉ/ो come back
 * either way for the same sound, so they are folded before comparing.
 */
const hiFold = (w: string) => w.replace(/़/g, "").replace(/ी/g, "ि").replace(/ू/g, "ु").replace(/ॉ/g, "ो");

export function words(text: string, lang: VoiceLang): string[] {
  return text
    .toLowerCase()
    .replace(/[।॥.,!?;:"'“”‘’()\-–—…]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => {
      if (!/^\d+$/.test(w)) return [hiFold(w)];
      const n = Number(w);
      if (lang === "hi-IN" && n < 1_000_000_000) return hindiNumber(n).split(" ").map(hiFold);
      return lang === "en-IN" && n <= 20 ? [EN_NUM[n]] : [w];
    });
}

export function wordAccuracy(expected: string, heard: string, lang: VoiceLang): number {
  const a = words(expected, lang);
  const b = words(heard, lang);
  if (!a.length) return b.length ? 0 : 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return Math.max(0, 1 - prev[b.length] / a.length);
}

/** Extra Hindi folds for letter-level comparison: ढ़/ड़, ई/इ and ऊ/उ come back either way. */
const letters = (text: string, lang: VoiceLang) =>
  [...words(text, lang).join("").replace(/ढ़|ढ/g, "ड").replace(/ई/g, "इ").replace(/ऊ/g, "उ")];

/**
 * The score the speech gate uses: letter-level similarity of what was asked and what was heard,
 * after the word folds above. Hindi ASR joins, splits and re-spells words freely (यह/ये,
 * ग्लाइकोजन/ग्लाईकोजन), which a word count would punish; a dropped word, an extra word or a
 * garbled phrase still costs many letters. One accent slip in a long line (फ़ैट heard as फेट)
 * costs one letter, so it passes, as the owner's 19 Nov rule allows.
 */
export function speechMatch(expected: string, heard: string, lang: VoiceLang): number {
  const a = letters(expected, lang);
  const b = letters(heard, lang);
  if (!a.length) return b.length ? 0 : 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return Math.max(0, 1 - prev[b.length] / a.length);
}
