import { describe, expect, it } from "vitest";
import { reviewableCampaigns, reviewMatches } from "./evergreen-review";
import { allowed } from "@/lib/admin/team-core";

describe("versioned campaign review",()=>{
  it("produces six stable, distinct versions with three language drafts each",()=>{
    const campaigns=reviewableCampaigns();
    expect(campaigns).toHaveLength(6);
    expect(new Set(campaigns.map(c=>c.version)).size).toBe(6);
    expect(reviewableCampaigns().map(c=>c.version)).toEqual(campaigns.map(c=>c.version));
    for(const c of campaigns) {
      expect(c.version).toMatch(/^[a-f0-9]{64}$/);
      expect(c.captions.map(x=>x.language)).toEqual(["English","Hindi","Hinglish"]);
    }
  });
  it("requires explicit approval of the current version",()=>{
    const [a,b]=reviewableCampaigns();
    expect(reviewMatches({approved:true,version:a.version},a.version)).toBe(true);
    expect(reviewMatches({approved:true,version:a.version},b.version)).toBe(false);
    expect(reviewMatches({approved:false,version:a.version},a.version)).toBe(false);
    expect(reviewMatches({approved:"true",version:a.version},a.version)).toBe(false);
    expect(reviewMatches(null,a.version)).toBe(false);
  });
  it.each(["owner","manager","agent","reviewer"] as const)("protects review navigation for %s",role=>{
    expect(allowed(role,"/admin/campaign-review")).toBe(role==="owner"||role==="manager");
  });
});
