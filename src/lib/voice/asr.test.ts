import { describe, expect, it } from "vitest";
import { wordAccuracy, words } from "./asr";

describe("speech check scoring", () => {
  it("scores a word-for-word transcript as 1 regardless of punctuation and case", () => {
    expect(wordAccuracy("You need five good days out of seven.", "you need 5 good days, out of 7", "en-IN")).toBe(1);
  });

  it("catches the failure seen on 2 Dec: Hindi digits and filler sounds in English", () => {
    const score = wordAccuracy("You need five good days out of seven.", "And you need hee paa and good days out of hee saad.", "en-IN");
    expect(score).toBeLessThan(0.5);
  });

  it("treats Hindi digits, number words and nukta spellings alike", () => {
    expect(words("रोज़ 30 मिनट", "hi-IN")).toEqual(["रोज", "तिस", "मिनट"]);
    expect(wordAccuracy("रोज़ तीस मिनट चलो।", "रोज 30 मिनट चलो", "hi-IN")).toBe(1);
  });

  it("counts a dropped word", () => {
    expect(wordAccuracy("myth number two is false", "myth number is false", "en-IN")).toBeCloseTo(0.8);
  });
});

describe("Hindi spelling noise", () => {
  it("folds vowel-length and nukta differences that Whisper returns either way", () => {
    expect(wordAccuracy("भूखे रहने की ज़रूरत नहीं", "भुखे रहने कि जरूरत नहीं", "hi-IN")).toBe(1);
  });
});
