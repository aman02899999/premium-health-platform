// AI-content disclosure, in one place (owner, 3 Dec 2026, after Google's India IT Rules reminder:
// AI-made or synthetic media must be labelled). Used by the YouTube uploads (the "altered or
// synthetic content" setting), the Instagram/Facebook posts (a caption line plus Instagram's own
// "AI info" label) and the site's picture badges.
//
// What counts: AI-made pictures or video (Gemini/Veo/Higgsfield stills and clips, AI presenters)
// and AI voices (Chatterbox/Kokoro/Polly narration). Not counted: our own code-drawn cards and
// charts, real photos and phone clips, and scripts written with AI help (YouTube and Meta don't ask
// for those to be disclosed).

/** A caption or description that already says AI made the visuals, voice or presenter. */
export const AI_DISCLOSURE_RE = /\bAI se ban|\bAI[- ]generated\b|\bAI voice\b|\bAI images?\b|\bAI animation\b|\bAI presenter\b/i;

/** The line added to a caption that doesn't carry its own disclosure yet. */
export const AI_CAPTION_LINE = "🤖 AI-generated: is post ke visuals ya voice AI se banaye gaye hain.";

/** True when the text already discloses AI-made media. */
export const disclosesAi = (text: string): boolean => AI_DISCLOSURE_RE.test(text);

/**
 * The caption to publish: unchanged when the media isn't AI-made or the caption already says so,
 * otherwise with the disclosure line added before the hashtags (or at the end if there are none).
 */
export function withAiCaption(caption: string, aiMade: boolean): string {
  if (!aiMade || disclosesAi(caption)) return caption;
  const lines = caption.trimEnd().split("\n");
  const last = lines[lines.length - 1] ?? "";
  // Keep the hashtags last, the way every post is written.
  if (lines.length > 1 && /^#\S/.test(last.trim())) {
    const body = lines.slice(0, -1).join("\n").trimEnd();
    return `${body}\n\n${AI_CAPTION_LINE}\n\n${last}`;
  }
  return `${caption.trimEnd()}\n\n${AI_CAPTION_LINE}`;
}

/** The visible badge on a picture that AI made (site). */
export const AI_PICTURE_BADGE = "AI illustration";
