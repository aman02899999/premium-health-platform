import type {Fetch} from "./client";

const ENDPOINT="https://www.googleapis.com/youtube/v3/videos";
const validId=(id:string)=>/^[A-Za-z0-9_-]{11}$/.test(id);
type Status={privacyStatus?:string;license?:string;embeddable?:boolean;publicStatsViewable?:boolean;selfDeclaredMadeForKids?:boolean;containsSyntheticMedia?:boolean;publishAt?:string;uploadStatus?:string};

/** Make an existing processed private video public. Never upload another copy.
 * An ambiguous response is not retried automatically.
 */
export async function releaseExistingVideo(token:string,id:string,f:Fetch=fetch):Promise<boolean>{
 if(!validId(id)||!token)return false;
 const headers={authorization:"Bearer "+token};
 try{
  const get=await f(ENDPOINT+"?part=status&id="+encodeURIComponent(id),{headers,redirect:"error",signal:AbortSignal.timeout(15000),cache:"no-store"});
  if(!get.ok)return false;
  const body=await get.json() as {items?:{id:string;status?:Status}[]};
  const item=body.items?.length===1?body.items[0]:null;
  const status=item?.status;
  if(item?.id!==id||status?.privacyStatus!=="private"||status.uploadStatus!=="processed"||status.publishAt)return false;
  // Preserve writable status fields; do not echo read-only API metadata.
  const next:Status={privacyStatus:"public"};
  if(typeof status.license==="string")next.license=status.license;
  for(const key of ["embeddable","publicStatsViewable","selfDeclaredMadeForKids","containsSyntheticMedia"] as const){
    if(typeof status[key]==="boolean")next[key]=status[key];
  }
  const put=await f(ENDPOINT+"?part=status",{method:"PUT",headers:{...headers,"content-type":"application/json"},body:JSON.stringify({id,status:next}),redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!put.ok)return false;
  const result=await put.json() as {id?:string;status?:Status};
  return result.id===id&&result.status?.privacyStatus==="public";
 }catch{return false;}
}
