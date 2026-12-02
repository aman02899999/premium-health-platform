import "server-only";
import {pool} from "@/health/db";

// Audit only. Cancelled footage is the initial cleanup candidate; failed and
// published clips may still be needed for reconciliation or future approvals.
export async function privateClipRetentionAudit(){
 const {rows}=await pool.query<{total:string;cancelled_candidates:string;protected:string;abandoned_uploads:string}>(
  `with inventory as (
    select c.id,c.status,c.created_at,
     (c.status='cancelled' and coalesce(c.cancelled_at < now()-interval '30 days',false) and c.private_media_purged_at is null
      and not exists(select 1 from public.clip_distribution d where d.clip_id=c.id
       and d.status in ('queued','dispatching','needs_reconciliation','published'))) as candidate
    from public.phone_clips c
    where c.source_path like 'private/clips/%'
   ) select count(*)::text as total,
    count(*) filter(where candidate)::text as cancelled_candidates,
    count(*) filter(where not candidate)::text as protected,
    count(*) filter(where status='uploading' and created_at<now()-interval '7 days')::text as abandoned_uploads
   from inventory`);
 const r=rows[0];
 return {total:Number(r.total),cancelledCandidates:Number(r.cancelled_candidates),protected:Number(r.protected),abandonedUploads:Number(r.abandoned_uploads),mode:"audit-only" as const};
}
