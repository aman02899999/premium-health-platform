"use client";
import {useState} from "react";
import {TOOL_CAMPAIGNS,CAMPAIGN_LANGUAGES,CAMPAIGN_CHANNELS,toolCampaignDraft,type ToolCampaignId,type CampaignLanguage,type CampaignChannel} from "@/lib/social/tool-campaigns";
export function ToolCampaignStudio(){
 const [id,setId]=useState<ToolCampaignId>("fitness-start");
 const [language,setLanguage]=useState<CampaignLanguage>("en");
 const [channel,setChannel]=useState<CampaignChannel>("instagram");
 const [copied,setCopied]=useState("");
 const draft=toolCampaignDraft(id,language,channel);
 return <section className="rounded-2xl border border-white/10 bg-white/[.035] p-5">
 <h2 className="font-display text-xl text-white">Website tool promotion studio</h2>
 <p className="mt-2 text-sm text-white/70">Prepared campaign drafts for the upgraded website. Review before use; publish only after the destination feature is live. Nothing is sent automatically.</p>
 <div className="mt-4 grid gap-3 sm:grid-cols-3">
 <label className="text-sm">Campaign<select className="field mt-1" value={id} onChange={e=>{setId(e.target.value as ToolCampaignId);setCopied("");}}>{TOOL_CAMPAIGNS.map(c=><option key={c.id} value={c.id}>{c.hook}</option>)}</select></label>
 <label className="text-sm">Language<select className="field mt-1" value={language} onChange={e=>{setLanguage(e.target.value as CampaignLanguage);setCopied("");}}>{CAMPAIGN_LANGUAGES.map(l=><option key={l} value={l}>{l==="en"?"English":l==="hi"?"Hindi":"Hinglish"}</option>)}</select></label>
 <label className="text-sm">Channel<select className="field mt-1" value={channel} onChange={e=>{setChannel(e.target.value as CampaignChannel);setCopied("");}}>{CAMPAIGN_CHANNELS.map(c=><option key={c} value={c}>{c}</option>)}</select></label></div>
 <pre className="mt-4 whitespace-pre-wrap break-all rounded-xl bg-black/30 p-4 text-sm text-white/90">{draft.caption}</pre>
 <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(draft.caption);setCopied("Draft copied");}catch{setCopied("Copy unavailable; select the text manually.");}}} className="mt-3 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold">Copy draft</button>
 <p role="status" className="mt-2 text-xs text-white/70">{copied}</p>
 <p className="mt-2 text-xs text-white/60">Email and WhatsApp marketing require appropriate consent and channel rules. Tracking links identify campaign traffic, not guaranteed attribution or sales.</p>
 </section>;
}
