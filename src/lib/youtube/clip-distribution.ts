import "server-only";
import {pool} from "@/health/db";
import {clipDraftReview} from "./clips";
export type ClipPlatform="youtube"|"instagram"|"facebook";

// No network publishing is performed by this module. A slot can only be claimed once.
export async function reserveDistribution(clipId:string,platform:ClipPlatform,version:string){
 const {rows}=await pool.query<{media_hash:string}>(
  `update public.clip_distribution d set status='dispatching',claimed_at=now(),updated_at=now()
    from public.phone_clips c where d.clip_id=c.id and d.clip_id=$1 and d.platform=$2
    and d.version=$3 and d.status='queued' and c.consent=true
    and c.status='published' and c.error='Staged privately on YouTube'
    returning d.media_hash`,[clipId,platform,version]);
 return rows[0]?.media_hash??null;
}
export async function settleDistribution(clipId:string,platform:ClipPlatform,version:string,providerId:string|null,confirmed=providerId!==null){
 if(providerId!==null&&(!providerId.trim()||providerId.length>200))return false;
 const {rowCount}=await pool.query(
  `update public.clip_distribution set status=$4,provider_id=$5,updated_at=now()
    where clip_id=$1 and platform=$2 and version=$3 and status='dispatching'`,
  [clipId,platform,version,providerId&&confirmed?"published":"needs_reconciliation",providerId]);
 return rowCount===1;
}
export async function cancelDistribution(clipId:string,platform:ClipPlatform){
 const {rowCount}=await pool.query(
  `update public.clip_distribution set status='cancelled',updated_at=now()
    where clip_id=$1 and platform=$2 and status='queued'`,[clipId,platform]);
 return rowCount===1;
}


export function isClipPlatform(value:unknown):value is ClipPlatform{
 return value==="youtube"||value==="instagram"||value==="facebook";
}

// Queue a destination only after explicit review of its exact private video version.
export async function approveDistribution(clipId:string,platform:ClipPlatform,version:string,by:string){
 if(!by.trim()||!isClipPlatform(platform)||!/^[a-f0-9]{64}$/.test(version))return false;
 const review=await clipDraftReview(clipId,true);
 if(!review||review.version!==version)return false;
 const {rowCount}=await pool.query(
  `insert into public.clip_distribution(clip_id,platform,version,media_hash,approved_by)
    select id,$2,$3,$4,$5 from public.phone_clips
    where id=$1 and status='published' and consent=true and error='Staged privately on YouTube'
    and final_path=$6 and hook=$7 and captions=$8::jsonb and medical=$9
    on conflict(clip_id,platform) do nothing`,
  [clipId,platform,version,review.hash,by.slice(0,200),"private/clips/"+clipId+"/draft.mp4",review.hook,JSON.stringify(review.captions),review.medical]);
 return rowCount===1;
}
export async function listDistribution(clipId:string){
 const {rows}=await pool.query<{platform:ClipPlatform;status:string;version:string;provider_id:string|null}>(
  "select platform,status,version,provider_id from public.clip_distribution where clip_id=$1 order by platform",[clipId]);
 return rows;
}
