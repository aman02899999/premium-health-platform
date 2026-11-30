import "server-only";
import {pool} from "@/health/db";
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
export async function settleDistribution(clipId:string,platform:ClipPlatform,version:string,providerId:string|null){
 if(providerId!==null&&(!providerId.trim()||providerId.length>200))return false;
 const {rowCount}=await pool.query(
  `update public.clip_distribution set status=$4,provider_id=$5,updated_at=now()
    where clip_id=$1 and platform=$2 and version=$3 and status='dispatching'`,
  [clipId,platform,version,providerId?"published":"needs_reconciliation",providerId]);
 return rowCount===1;
}
export async function cancelDistribution(clipId:string,platform:ClipPlatform){
 const {rowCount}=await pool.query(
  `update public.clip_distribution set status='cancelled',updated_at=now()
    where clip_id=$1 and platform=$2 and status='queued'`,[clipId,platform]);
 return rowCount===1;
}
