import { describe, expect, it } from "vitest";
import { CONCEPTS, buildEvergreen, campaignLink } from "./evergreen-pack";
import bank from "../../../docs/marketing/evergreen-captions.json";

const biz = {name:"Royal Fitness Club",phone:"",coach:"Coach",siteUrl:"https://www.royalfitnesclub.in"};
describe("evergreen media packs",()=>{
  it.each(CONCEPTS)("builds $id with three draft captions and channel-specific links",concept=>{
    const pack=buildEvergreen(concept,bank.items,biz,"2026-11-29");
    expect(pack.status).toBe("draft");
    expect(pack.captions.map(c=>c.language)).toEqual(["English","Hindi","Hinglish"]);
    expect(pack.poster.card.title).toEqual(concept.title);
    expect(pack.reel.points).toHaveLength(3);
    for(const [channel,link] of Object.entries(pack.links)){
      const url=new URL(link);
      expect(url.origin).toBe(biz.siteUrl);
      expect(url.searchParams.get("utm_source")).toBe(channel);
      expect(url.searchParams.get("utm_content")).toBe(concept.id);
    }
    expect(pack.poster.instagram).toContain(pack.links.instagram);
    expect(pack.poster.facebook).toContain(pack.links.facebook);
  });
  it("rejects missing or nondraft captions",()=>{
    expect(()=>buildEvergreen(CONCEPTS[0],[],biz,"2026-11-29")).toThrow();
    expect(()=>buildEvergreen(CONCEPTS[0],bank.items.map(c=>({...c,status:"published"})),biz,"2026-11-29")).toThrow();
  });
  it("preserves trial anchor and rejects external campaign destinations",()=>{
    const url=new URL(campaignLink(biz.siteUrl,"/contact#trial","facebook","trial"));
    expect(url.hash).toBe("#trial");
    expect(()=>campaignLink(biz.siteUrl,"https://example.com","facebook","trial")).toThrow();
  });
});
