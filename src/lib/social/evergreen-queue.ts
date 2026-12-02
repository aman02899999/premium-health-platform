import "server-only";
import { pool } from "@/health/db";
import { addDays, isIsoDate, todayIST } from "@/lib/growth/dates";
import { finalPosterDraft, sha256, type MetaPlatform, type Language } from "./evergreen-final";
import { platformPublishingAllowed } from "./publishing-policy";
import { facebookConfigured, instagramConfigured, publishFacebookPhoto, publishInstagramPhoto } from "./meta";
import { mediaStorageConfigured, putPublicMedia } from "./media-storage";

type Draft = ReturnType<typeof finalPosterDraft>;
type Job = {version:string; campaign:string; platform:MetaPlatform; language:Language; copy_version:string; image_bytes:Buffer; scheduled_date:string};
export const evergreenQueueEnabled = () => process.env.EVERGREEN_PUBLISH_ENABLED === "true";
export const evergreenWindow = (now:Date) => now.getUTCHours()===5 && now.getUTCMinutes()>=40 && now.getUTCMinutes()<45;
const copyKey = (d:Draft) => "evergreen-review:"+d.campaign;
const finalKey = (d:Draft) => "evergreen-final:"+d.campaign+":"+d.platform+":"+d.language;
// Check both exact approvals and the order of their timestamps.
const approvedSql = `select 1 from public.system_status c join public.system_status f on f.key=$2
 where c.key=$1 and c.value->>'version'=$3 and c.value->'approved'='true'::jsonb
 and f.value->>'version'=$4 and f.value->'approved'='true'::jsonb and f.updated_at>=c.updated_at`;
const approvalArgs=(d:Draft)=>[copyKey(d),finalKey(d),d.copyVersion,d.version];

export async function queuePoster(draft:Draft,bytes:Buffer,date:unknown,now=new Date()) {
  if(!evergreenQueueEnabled()) throw new Error("Evergreen publishing is disabled");
  const today=todayIST(now);
  if(!isIsoDate(date)||date<addDays(today,1)||date>addDays(today,7)) throw new Error("Choose a date in the next seven days");
  const checked=finalPosterDraft({id:draft.campaign,copyVersion:draft.copyVersion,platform:draft.platform,language:draft.language,bytes});
  if(checked.version!==draft.version) throw new Error("Poster changed");
  const result=await pool.query(
    `insert into public.evergreen_publish_queue(version,campaign,platform,language,scheduled_date,copy_version,image_bytes)
      select $4,$5,$6,$7,$8::date,$3,$9 where exists (${approvedSql})
      on conflict do nothing`,
    [...approvalArgs(checked),checked.campaign,checked.platform,checked.language,date,bytes]
  );
  if(result.rowCount!==1) throw new Error("Current exact approvals and an unused campaign and daily platform slot are required");
}

async function finish(version:string,status:"published"|"blocked"|"needs_reconciliation",reason:string,providerId:string|null=null) {
  await pool.query(
    "update public.evergreen_publish_queue set status=$2,reason=$3,provider_id=$4,image_bytes=null,updated_at=now() where version=$1 and status='dispatching'",
    [version,status,reason,providerId]
  );
}

export async function runQueuedPosters(now=new Date()) {
  if(!evergreenQueueEnabled()||!evergreenWindow(now)) return {status:"off",attempted:0,published:0,attention:0};
  const date=todayIST(now);
  await pool.query("update public.evergreen_publish_queue set status='expired',reason='Scheduled day missed',image_bytes=null,updated_at=now() where status='queued' and scheduled_date<$1::date",[date]);
  await pool.query("update public.evergreen_publish_queue set status='needs_reconciliation',reason='Interrupted dispatch; inspect platform before any replay',image_bytes=null,updated_at=now() where status='dispatching' and updated_at<now()-interval '30 minutes'");
  const {rows}=await pool.query<Job>("select version,campaign,platform,language,copy_version,image_bytes,scheduled_date::text from public.evergreen_publish_queue where scheduled_date=$1::date and status='queued' order by platform limit 2",[date]);
  let attempted=0,published=0,attention=0;
  for(const job of rows) {
    // Atomic claim. Never steal or replay a dispatching or terminal job.
    const claim=await pool.query("update public.evergreen_publish_queue set status='dispatching',updated_at=now() where version=$1 and status='queued' returning version",[job.version]);
    if(claim.rowCount!==1) continue;
    attempted++;
    let providerStarted=false;
    try {
      const draft=finalPosterDraft({id:job.campaign,copyVersion:job.copy_version,platform:job.platform,language:job.language,bytes:job.image_bytes});
      if(draft.version!==job.version) throw new Error("changed");
      const allowed=async()=>evergreenQueueEnabled()&&platformPublishingAllowed(job.platform)&&
        (job.platform==="instagram"?instagramConfigured():facebookConfigured())&&
        (await pool.query(approvedSql,approvalArgs(draft))).rowCount===1;
      if(!mediaStorageConfigured()||!(await allowed())) throw new Error("blocked");
      // Public delivery only after approval and an explicit scheduling request. Each version
      // gets one non-overwriting path; no shared mutable date-based URL.
      const url=await putPublicMedia("evergreen/"+draft.version+".jpg",job.image_bytes,"image/jpeg",{immutable:true});
      const res=await fetch(url,{signal:AbortSignal.timeout(15_000),redirect:"error",cache:"no-store"});
      if(!res.ok) throw new Error("delivery");
      const delivered=Buffer.from(await res.arrayBuffer());
      if(delivered.length!==job.image_bytes.length||sha256(delivered)!==draft.imageHash) throw new Error("changed");
      // Re-check approval as close to the external request as practical. Revocation cannot
      // undo a provider request that has already started.
      if(!(await allowed())) throw new Error("revoked");
      providerStarted=true;
      const result=await (job.platform==="instagram"?publishInstagramPhoto:publishFacebookPhoto)(url,draft.caption);
      if(result.ok) { await finish(job.version,"published","Provider returned success",result.id); published++; }
      else { await finish(job.version,"needs_reconciliation","Provider did not confirm success; inspect platform"); attention++; }
    } catch {
      await finish(job.version,providerStarted?"needs_reconciliation":"blocked",providerStarted?"Uncertain provider outcome; inspect platform":"Preflight or media delivery failed");
      attention++;
    }
  }
  return {status:"checked",attempted,published,attention};
}
