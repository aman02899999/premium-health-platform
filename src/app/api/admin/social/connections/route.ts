import {NextResponse} from "next/server";
import {isManager} from "@/lib/auth";
import {isSameOrigin} from "@/lib/same-origin";
import {checkMetaConnection} from "@/lib/social/meta";
import {youtubeStatus} from "@/lib/youtube/automation";
import {isDbConfigured,pool} from "@/health/db";
import {emailConfigured} from "@/lib/growth/providers";
import {privateClipRetentionAudit} from "@/lib/youtube/clip-retention";
import {clipsConfigured} from "@/lib/youtube/clips";
import {platformPublishingAllowed,socialPublishingPaused} from "@/lib/social/publishing-policy";

export const dynamic="force-dynamic";
const headers={"cache-control":"private, no-store"};
// Explicit admin action only; no keys, identity fields or raw provider replies returned.
export async function POST(req:Request){
 if(!await isManager())return NextResponse.json({error:"Forbidden"},{status:403,headers});
 if(!isSameOrigin(req))return NextResponse.json({error:"Bad origin"},{status:403,headers});
 const [instagram,facebook,whatsapp,youtube,database,retention]=await Promise.all([
  checkMetaConnection("instagram"),checkMetaConnection("facebook"),checkMetaConnection("whatsapp"),
  youtubeStatus().then(s=>!s.configured?"missing":s.connected?"stored authorization":"not connected").catch(()=>"unverified"),
  isDbConfigured?pool.query("select 1").then(()=>"connected").catch(()=>"unverified"):Promise.resolve("missing"),
  isDbConfigured?privateClipRetentionAudit().catch(()=>null):Promise.resolve(null)
 ]);
 return NextResponse.json({checkedAt:new Date().toISOString(),connections:{
  instagram,facebook,whatsapp,youtube,database,email:emailConfigured()?"configured only":"missing",
  privateVideo:clipsConfigured()?"configured only":"disabled or missing"
 },retention,publishing:{
  paused:socialPublishingPaused(),
  youtube:!socialPublishingPaused()&&process.env.YOUTUBE_SHORTS!=="off"&&process.env.APPROVED_YOUTUBE_PUBLIC_ENABLED==="true",
  instagram:platformPublishingAllowed("instagram")&&process.env.APPROVED_INSTAGRAM_PUBLIC_ENABLED==="true",
  facebook:platformPublishingAllowed("facebook")&&process.env.APPROVED_FACEBOOK_PUBLIC_ENABLED==="true"
 }},{headers});
}
