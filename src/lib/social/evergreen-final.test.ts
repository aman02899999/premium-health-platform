import { describe, expect, it } from "vitest";
import { reviewableCampaigns } from "./evergreen-review";
import { finalPosterDraft, finalReviewMatches, MAX_POSTER_BYTES, finalCaptionOptions, sha256 } from "./evergreen-final";

describe("final poster payload",()=>{
  const campaign=reviewableCampaigns()[0];
  const input={id:campaign.concept.id,copyVersion:campaign.version,platform:"facebook" as const,language:"English" as const,bytes:Buffer.from("example bytes")};
  it("binds approval to the exact image, platform, language and copy version",()=>{
    const draft=finalPosterDraft(input);
    expect(draft.imageHash).toBe(sha256(input.bytes));
    expect(draft.path).toBe("evergreen/"+draft.imageHash+".jpg");
    const approval={approved:true,version:draft.version};
    expect(finalReviewMatches(approval,draft.version)).toBe(true);
    for(const edited of [
      finalPosterDraft({...input,bytes:Buffer.from("changed")}),
      finalPosterDraft({...input,platform:"instagram"}),
      finalPosterDraft({...input,language:"Hindi"})
    ]) expect(finalReviewMatches(approval,edited.version)).toBe(false);
    expect(()=>finalPosterDraft({...input,copyVersion:"old"})).toThrow();
    expect(finalReviewMatches({...approval,approved:false},draft.version)).toBe(false);
  });
  it("bounds bytes and exposes final captions with matching attribution",()=>{
    expect(()=>finalPosterDraft({...input,bytes:Buffer.alloc(0)})).toThrow();
    expect(()=>finalPosterDraft({...input,bytes:Buffer.alloc(MAX_POSTER_BYTES+1)})).toThrow();
    const options=finalCaptionOptions(input.id);
    expect(options).toHaveLength(6);
    for(const option of options){
      expect(option.caption).toContain(option.link);
      expect(new URL(option.link).searchParams.get("utm_source")).toBe(option.platform);
    }
  });
});
