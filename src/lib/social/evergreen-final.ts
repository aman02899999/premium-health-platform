import { createHash } from "node:crypto";
import { campaignLink } from "./evergreen-pack";
import { reviewableCampaigns } from "./evergreen-review";

export type MetaPlatform = "instagram" | "facebook";
export type Language = "English" | "Hindi" | "Hinglish";
export const MAX_POSTER_BYTES = 750_000;
export const sha256 = (bytes: Buffer | string) => createHash("sha256").update(bytes).digest("hex");

export function finalCaptionOptions(id: string) {
  const campaign = reviewableCampaigns().find(c=>c.concept.id===id);
  if (!campaign) throw new Error("Unknown campaign");
  const site = "https://www.royalfitnesclub.in/";
  return (["instagram","facebook"] as const).flatMap(platform =>
    campaign.captions.map(c => {
      // Instagram caption URLs are not normally clickable; do not promise a specific bio link.
      const link = campaignLink(site,campaign.concept.path,platform,id);
      return { platform, language:c.language, caption:c.caption.replace(site,link), link };
    })
  );
}

export function finalPosterDraft(input: {id:string;copyVersion:string;platform:MetaPlatform;language:Language;bytes:Buffer}) {
  const campaign = reviewableCampaigns().find(c=>c.concept.id===input.id);
  if (!campaign || campaign.version!==input.copyVersion) throw new Error("Outdated campaign copy");
  if (!input.bytes.length || input.bytes.length>MAX_POSTER_BYTES) throw new Error("Invalid poster size");
  const option=finalCaptionOptions(input.id).find(c=>c.platform===input.platform&&c.language===input.language);
  if(!option) throw new Error("Invalid platform or language");
  const imageHash=sha256(input.bytes);
  const payload={schema:1,campaign:input.id,copyVersion:input.copyVersion,platform:input.platform,language:input.language,imageHash,caption:option.caption,link:option.link};
  const version=sha256(JSON.stringify(payload));
  return {...payload,version,path:`evergreen/${imageHash}.jpg`};
}

export function finalReviewMatches(value:unknown, version:string):boolean {
  return !!value && typeof value==="object" && "version" in value && value.version===version &&
    "approved" in value && value.approved===true;
}
