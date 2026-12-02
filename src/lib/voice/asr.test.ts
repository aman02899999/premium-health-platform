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

describe("speech gate score (letter level)", async () => {
  const { speechMatch } = await import("./asr");

  it("passes Hindi re-spellings and joins that are the same speech", () => {
    expect(speechMatch("सच ये है कि बड़ा ड्रॉप ग्लाइकोजन है", "सच यह है कि बढ़ा, ड्रॉप ग्लाईकोजन है", "hi-IN")).toBeGreaterThan(0.9);
  });

  it("passes one accent slip in a long line (2 Dec: फ़ैट heard as फेट)", () => {
    const asked = "सच ये है कि शुरू के दिनों का बड़ा ड्रॉप ज़्यादातर पानी और ग्लाइकोजन होता है, फ़ैट नहीं।";
    const heard = "सच यह है कि शुरू के दिनों का बढ़ा, ड्रॉप ज्यादातर पानी और ग्लाईकोजन होता है, फेट नहीं।";
    expect(speechMatch(asked, heard, "hi-IN")).toBeGreaterThan(0.9);
  });

  it("still fails garbled English and a dropped word", () => {
    expect(speechMatch("You need five good days out of seven.", "And you need hee paa and good days out of hee saad.", "en-IN")).toBeLessThan(0.7);
    expect(speechMatch("myth number two is false", "myth number is false", "en-IN")).toBeLessThan(0.9);
  });
});
