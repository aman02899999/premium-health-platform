import {describe,it,expect} from "vitest";
import {TOOL_CAMPAIGNS,CAMPAIGN_LANGUAGES,CAMPAIGN_CHANNELS,toolCampaignDraft} from "./tool-campaigns";
describe("website promotion drafts",()=>{
 it("creates 90 unique tracked drafts with same-origin destinations",()=>{
  const urls=new Set<string>();
  for(const c of TOOL_CAMPAIGNS)for(const l of CAMPAIGN_LANGUAGES)for(const ch of CAMPAIGN_CHANNELS){
   const d=toolCampaignDraft(c.id,l,ch),u=new URL(d.url);
   expect(d.status).toBe("draft");expect(u.origin).toBe("https://www.royalfitnesclub.in");
   expect(u.searchParams.get("utm_source")).toBe(ch);expect(u.searchParams.get("utm_content")).toBe(l);
   expect(u.hash).toBe(new URL(c.path,u.origin).hash);expect(d.caption).toContain(d.url);urls.add(d.url);
  }
  expect(urls.size).toBe(90);
 });
});
