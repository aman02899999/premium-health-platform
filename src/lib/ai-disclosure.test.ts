import { describe, expect, it } from "vitest";
import { AI_CAPTION_LINE, disclosesAi, withAiCaption } from "./ai-disclosure";

describe("AI disclosure", () => {
  it("recognises the disclosures already used in captions and descriptions", () => {
    expect(disclosesAi("Visuals aur voice AI se banaye gaye hain.")).toBe(true);
    expect(disclosesAi("Is video ki presenter AI se banayi gayi hai, real person nahi.")).toBe(true);
    expect(disclosesAi("Narration AI voice mein hai.")).toBe(true);
    expect(disclosesAi("Visuals AI images aur AI animation hain")).toBe(true);
    expect(disclosesAi("AI-generated visuals")).toBe(true);
    expect(disclosesAi("Fat loss ke 5 rules. Sources: WHO.")).toBe(false);
    expect(disclosesAi("SAIL ka plan, MAIN road")).toBe(false);
  });

  it("leaves non-AI captions and already-labelled captions alone", () => {
    expect(withAiCaption("Hello #gym", false)).toBe("Hello #gym");
    const labelled = "Body\nVisuals aur voice AI se banaye gaye hain.\n\n#a #b";
    expect(withAiCaption(labelled, true)).toBe(labelled);
  });

  it("adds the line before the hashtags, and only once", () => {
    const out = withAiCaption("Body text\n\n📞 Call 88518 30081\n\n#RoyalFitnessClub #NoidaGym", true);
    expect(out).toBe(`Body text\n\n📞 Call 88518 30081\n\n${AI_CAPTION_LINE}\n\n#RoyalFitnessClub #NoidaGym`);
    expect(withAiCaption(out, true)).toBe(out);
  });

  it("adds the line at the end when there are no hashtags", () => {
    expect(withAiCaption("Just text", true)).toBe(`Just text\n\n${AI_CAPTION_LINE}`);
  });
});
