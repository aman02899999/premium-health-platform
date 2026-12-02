import "server-only";
import {pool} from "@/health/db";
import {platformPublishingAllowed} from "@/lib/social/publishing-policy";
import {facebookConfigured,facebookReelConfirmed,instagramConfigured,publishFacebookReel,publishInstagramReel} from "@/lib/social/meta";
import {clipDraftReview} from "./clips";
import {clipReelCaption} from "./clips-core";
import {reserveDistribution,settleDistribution} from "./clip-distribution";

type Platform="instagram"|"facebook";
function enabled(platform:Platform){
 return platformPublishingAllowed(platform)&&(platform==="instagram"?process.env.APPROVED_INSTAGRAM_PUBLIC_ENABLED==="true"&&instagramConfigured():process.env.APPROVED_FACEBOOK_PUBLIC_ENABLED==="true"&&facebookConfigured());
}
/** At most one approved destination per invocation. Signed draft URLs expire; original files never leave storage. */
export async function runApprovedMetaRelease(platform:Platform,phone:string){
 if(!enabled(platform))return "off";
 if(platform==="facebook")await reconcileFacebookDistribution();
 await pool.query("update public.clip_distribution set status='needs_reconciliation',updated_at=now() where platform=$1 and status='dispatching' and claimed_at<now()-interval '45 minutes'",[platform]);
 const {rows}=await pool.query<{clip_id:string;version:string;media_hash:string}>(
  `select d.clip_id,d.version,d.media_hash from public.clip_distribution d join public.phone_clips c on c.id=d.clip_id
   where d.platform=$1 and d.status='queued' and c.status='published' and c.error='Staged privately on YouTube' and c.consent=true
   order by d.approved_at limit 1`,[platform]);
 const job=rows[0];
 if(!job)return "none";
 const review=await clipDraftReview(job.clip_id,true);
 if(!review||review.version!==job.version||review.hash!==job.media_hash)return "review mismatch";
 if(!enabled(platform))return "off";
 const hash=await reserveDistribution(job.clip_id,platform,job.version);
 if(!hash)return "not claimed";
 let providerId:string|null=null;
 try{
  const {rows:current}=await pool.query("select id from public.phone_clips where id=$1 and consent=true and error='Staged privately on YouTube' and hook=$2 and captions=$3::jsonb and medical=$4",[job.clip_id,review.hook,JSON.stringify(review.captions),review.medical]);
  if(hash===review.hash&&current.length&&enabled(platform)){
   const caption=clipReelCaption({hook:review.hook,captions:review.captions,medical:review.medical,consent:true},phone)+(review.medical?"\nGeneral education, not medical advice. Consult your clinician.":"");
   const result=platform==="instagram"?await publishInstagramReel(review.preview,caption,{strict:true}):await publishFacebookReel(review.preview,caption,true);
   // Facebook accepts the publishing request asynchronously; do not claim it is live.
   if(result.ok&&/^\d{1,40}$/.test(result.id))providerId=result.id;
  }
 }catch{
  // Never log a provider error containing the temporary media URL.
 }finally{
  if(!await settleDistribution(job.clip_id,platform,job.version,providerId,platform==="instagram"&&providerId!==null))throw new Error("Meta distribution settlement failed");
 }
 return providerId&&platform==="instagram"?"published":"needs reconciliation";
}


// Reconcile at most three previously accepted Facebook videos per invocation.
// Unknown provider states remain visible for manual review; no mutation on Meta.
export async function reconcileFacebookDistribution(){
 if(!facebookConfigured())return 0;
 const {rows}=await pool.query<{clip_id:string;version:string;provider_id:string}>(
  `select clip_id,version,provider_id from public.clip_distribution
   where platform='facebook' and status='needs_reconciliation' and provider_id is not null
   and updated_at<now()-interval '15 minutes' order by updated_at limit 3`);
 let confirmed=0;
 for(const row of rows){
  const live=await facebookReelConfirmed(row.provider_id).catch(()=>false);
  const {rowCount}=await pool.query(
   `update public.clip_distribution set status=$4,updated_at=now()
    where clip_id=$1 and platform='facebook' and version=$2 and provider_id=$3 and status='needs_reconciliation'`,
   [row.clip_id,row.version,row.provider_id,live?"published":"needs_reconciliation"]);
  if(live&&rowCount===1)confirmed++;
 }
 return confirmed;
}
