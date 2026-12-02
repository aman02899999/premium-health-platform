import type { Card } from "@/lib/growth/month-plan-cards";
import type { CardPost } from "@/lib/growth/month-plan";
import type { DailyPost, PostBiz, Channel } from "@/lib/growth/daily-posts";

type Concept = {
  id: string; title: [string,string]; subtitle: string; points: [string,string][];
  footer: string; path: string; cta: string; captions: [number,number,number];
};

export const CONCEPTS: Concept[] = [
  { id:"trial", title:["YOUR FIRST","GYM VISIT"], subtitle:"Start with a conversation", points:[["01","Explore the club"],["02","Discuss your goals"],["03","Ask about a trial"]], footer:"Choose a routine that works for you.", path:"/contact#trial", cta:"Enquire about a trial", captions:[4,8,11] },
  { id:"planner", title:["PLAN YOUR","WORKOUT"], subtitle:"Make time for your next session", points:[["01","Choose a day"],["02","Explore the workout planner"],["03","Discuss your routine"]], footer:"Start with a plan you can follow.", path:"/workout-planner", cta:"Explore the planner", captions:[2,7,12] },
  { id:"coach", title:["MEET YOUR","NEXT GOAL"], subtitle:"Talk with the team", points:[["01","Share your experience"],["02","Ask about trainer support"],["03","Discuss your goals"]], footer:"Ask questions before starting.", path:"/contact", cta:"Talk to the team", captions:[13,19,25] },
  { id:"membership", title:["FIND YOUR","MEMBERSHIP"], subtitle:"Explore your current options", points:[["01","Check your schedule"],["02","Compare available plans"],["03","Ask the team"]], footer:"Choose the option that fits your routine.", path:"/membership", cta:"Explore memberships", captions:[15,21,27] },
  { id:"gym-bag", title:["READY FOR","GYM DAY"], subtitle:"Pack before your next visit", points:[["01","Comfortable clothing"],["02","Appropriate shoes"],["03","Water bottle"]], footer:"Keep your preparation simple.", path:"/contact", cta:"Plan your visit", captions:[16,22,28] },
  { id:"journal", title:["KEEP A","TRAINING LOG"], subtitle:"Make your next session easier to plan", points:[["01","Note your exercises"],["02","Write down questions"],["03","Discuss with your trainer"]], footer:"Your notes are for your own routine.", path:"/workout-planner", cta:"Explore workout tools", captions:[18,24,30] },
];

export type DraftCaption = {id:string; language:string; topic:string; caption:string; status:string};

export function campaignLink(site: string, path: string, channel: Channel, id: string): string {
  const url = new URL(path, site);
  if (url.origin !== new URL(site).origin) throw new Error("External campaign target");
  url.searchParams.set("utm_source",channel);
  url.searchParams.set("utm_medium","social");
  url.searchParams.set("utm_campaign","evergreen");
  url.searchParams.set("utm_content",id);
  return url.toString();
}

export function buildEvergreen(concept: Concept, bank: DraftCaption[], biz: PostBiz, date: string) {
  const captions = concept.captions.map(n => {
    const id = `rfc-evergreen-${String(n).padStart(2,"0")}`;
    const row = bank.find(c=>c.id===id && c.status==="draft");
    if (!row) throw new Error("Missing draft: "+id);
    return row;
  });
  if (captions.map(c=>c.language).join(",")!=="English,Hindi,Hinglish") throw new Error("Unexpected caption languages");
  const channels: Channel[] = ["instagram","facebook","whatsapp","google"];
  const links = Object.fromEntries(channels.map(ch=>[ch,campaignLink(biz.siteUrl,concept.path,ch,concept.id)])) as Record<Channel,string>;
  const captionFor = (ch: Channel) => captions[0].caption.replace("https://www.royalfitnesclub.in/", links[ch]);
  const card: Card = {id:concept.id,series:"ROYAL FITNESS",title:concept.title,subtitle:concept.subtitle,sections:[{rows:concept.points}],footer:concept.footer,caption:captions[0].caption,goal:"join",tags:["RoyalFitnessClub","Noida"]};
  const poster: CardPost = {date,slot:"am",card,photo:"aman-sharma-royal-fitness-gym.webp",cta:{headline:concept.cta,sub:"Sector 93, Noida"},path:concept.path,links,instagram:captionFor("instagram"),facebook:captionFor("facebook"),theme:concept.id};
  const reel: DailyPost = {date,theme:concept.id,title:concept.title.join(" "),whatsapp:captionFor("whatsapp"),instagram:captionFor("instagram"),facebook:captionFor("facebook"),google:captionFor("google"),path:concept.path,links,visual:"Existing club photography",points:concept.points.map(p=>p[1]),takeaway:concept.footer,category:"Recovery",cover:null,cta:concept.cta,medical:false};
  return {poster,reel,captions,links,status:"draft" as const};
}
