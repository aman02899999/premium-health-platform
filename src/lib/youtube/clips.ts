import { socialPublishingPaused, platformPublishingAllowed } from "@/lib/social/publishing-policy";
import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { boundedVideo } from "./bounded-video";
import { createClient } from "@supabase/supabase-js";
import { pool } from "@/health/db";
import { facebookConfigured, instagramConfigured, publishFacebookReel, publishInstagramReel } from "@/lib/social/meta";
import { SITE_URL } from "@/lib/site";
import type { UploadResult, VideoMeta } from "./client";
import { CLIP_INDEX_BASE, CLIP_TAGS, checkClipInput, clipDescription, clipPath, clipReelCaption, clipTitle, finalPath, type ClipInput } from "./clips-core";

// The owner's phone clips (clips-core.ts). The browser uploads the raw file straight to Supabase
// Storage with a one-time signed URL (no size limit from the website's host), the GitHub runner
// renders and posts it, and the daily job shares the finished video as an Instagram / Facebook
// Reel once those are connected.

const BUCKET = "social-media";
const base = () => (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "";
const PRIVATE_BUCKET = "phone-clips-private";
const MAX_SOURCE_BYTES = 50 * 1024 * 1024;
const SOURCE_MIME = ["video/mp4","video/quicktime","video/x-m4v","video/webm"];
export const clipsConfigured = () => Boolean(base() && key()) && process.env.PRIVATE_PHONE_CLIPS_ENABLED === "true";
const storage = () => createClient(base(), key(), {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}).storage;
async function privateBucket() {
  const client=storage();
  const {data,error}=await client.getBucket(PRIVATE_BUCKET);
  if(error||!data||data.public!==false) throw new Error("Private clip bucket unavailable");
  const limit=Number(data.file_size_limit);
  if(!Number.isFinite(limit)||limit<=0||limit>MAX_SOURCE_BYTES||!data.allowed_mime_types?.length||data.allowed_mime_types.some(m=>!SOURCE_MIME.includes(m))) throw new Error("Private clip bucket limits are not configured");
  return client.from(PRIVATE_BUCKET);
}
async function privateUpload(path:string) {
  const bucket=await privateBucket();
  const {data,error}=await bucket.createSignedUploadUrl(path,{upsert:false});
  if(error||!data?.signedUrl) throw new Error("Private upload authorization failed");
  return data.signedUrl;
}
async function privateDownload(path:string) {
  const bucket=await privateBucket();
  const {data,error}=await bucket.createSignedUrl(path,600);
  if(error||!data?.signedUrl) throw new Error("Private download authorization failed");
  return data.signedUrl;
}
const publicUrl = (path: string) => `${base()}/storage/v1/object/public/${BUCKET}/${path}`;

/** A one-time URL the browser (or the runner) can PUT one file to. */
async function signedUpload(path: string): Promise<string> {
  const res = await fetch(`${base()}/storage/v1/object/upload/sign/${BUCKET}/${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${key()}`, apikey: key(), "content-type": "application/json", "x-upsert": "true" },
    body: "{}",
    signal: AbortSignal.timeout(15_000),
  });
  const j = (await res.json().catch(() => ({}))) as { url?: string; signedURL?: string };
  const u = j.url ?? j.signedURL;
  if (!res.ok || !u) throw new Error(`Storage sign failed: HTTP ${res.status}`);
  return `${base()}/storage/v1${u}`;
}

/** Step 1 in Admin: a row and a signed URL for the raw file. */
export async function startClip(ext: string, by: string, consent: unknown): Promise<{ id: string; uploadUrl: string }> {
  if (!clipsConfigured()) throw new Error("Supabase Storage is not configured");
  if (consent !== true) throw new Error("Explicit recording consent required");
  const id = randomUUID();
  const path = "private/" + clipPath(id, ext);
  const uploadUrl = await privateUpload(path);
  await pool.query(`insert into public.phone_clips (id, source_path, hook, consent, created_by) values ($1, $2, '', true, $3)`, [id, path, by.slice(0, 200)]);
  return { id, uploadUrl };
}

/** Step 2 in Admin, after the upload finished: the hook, captions and consent. Then it's ready to post. */
export async function finishClip(id: string, raw: unknown): Promise<{ ok: true } | { ok: false; errors: string[] }> {
  const c = checkClipInput(raw);
  if (!c.ok) return c;
  if (!clipsConfigured()) return {ok:false,errors:["Private video uploads are disabled"]};
  const {rows}=await pool.query<{source_path:string}>("select source_path from public.phone_clips where id=$1 and status=\x27uploading\x27 and source_path like \x27private/clips/%\x27",[id]);
  const path=rows[0]?.source_path;
  if(!path) return {ok:false,errors:["No pending private upload"]};
  const bucket=await privateBucket();
  const slash=path.lastIndexOf("/");
  const {data:objects,error}=await bucket.list(path.slice(0,slash),{search:path.slice(slash+1),limit:10});
  const object=objects?.find(o=>o.name===path.slice(slash+1));
  const size=Number(object?.metadata?.size);
  const mime=object?.metadata?.mimetype;
  if(error||!object||!Number.isSafeInteger(size)||size<=0||size>MAX_SOURCE_BYTES||typeof mime!=="string"||!SOURCE_MIME.includes(mime)) return {ok:false,errors:["Upload a complete supported video within 50 MB before confirming consent"]};
  const { rowCount } = await pool.query(`update public.phone_clips set hook = $2, captions = $3, medical = $4, consent = true, status = 'ready' where id = $1 and status = 'uploading' and source_path like 'private/clips/%'`, [
    id,
    c.value.hook,
    JSON.stringify(c.value.captions),
    c.value.medical,
  ]);
  return rowCount ? { ok: true } : { ok: false, errors: ["This clip was already saved"] };
}

export async function cancelClip(id: string): Promise<boolean> {
  const {rowCount} = await pool.query(`update public.phone_clips set status = 'cancelled', cancelled_at=now() where id = $1 and (status in ('uploading', 'ready', 'failed') or (status='pending' and error='Private draft awaiting final approval'))`, [id]);
  return rowCount === 1;
}

export type ClipRow = { id: string; status: string; hook: string; captions: string[]; youtubeUrl: string | null; reelStatus: string | null; reelPermalink: string | null; error: string | null; createdAt: string };

export async function listClips(limit = 10): Promise<ClipRow[]> {
  const { rows } = await pool.query<{ id: string; status: string; hook: string; captions: string[]; youtube_url: string | null; reel_status: string | null; reel_permalink: string | null; error: string | null; created_at: Date }>(
    `select id, status, hook, captions, youtube_url, reel_status, reel_permalink, error, created_at from public.phone_clips where status <> 'uploading' or created_at > now() - interval '1 day' order by created_at desc limit $1`,
    [limit],
  );
  return rows.map((r) => ({ id: r.id, status: r.status, hook: r.hook, captions: r.captions, youtubeUrl: r.youtube_url, reelStatus: r.reel_status, reelPermalink: r.reel_permalink, error: r.error, createdAt: new Date(r.created_at).toISOString() }));
}

// ---------- the runner ----------

export type RunnerClipJob = { id: string; rawUrl: string; finalUpload: string; input: ClipInput; index: number; token: string; meta: VideoMeta };

/** Claim only explicitly consented ready clips; never reclaim an uncertain pending upload. */
export async function claimClip(token: string, phone: string, privacy: VideoMeta["privacy"]): Promise<RunnerClipJob | null> {
  // The legacy runner renders and uploads in one call, without final-file approval.
  // Keep it blocked for private clips until the separate review/publish protocol is ready.
  if (!clipsConfigured() || process.env.PRIVATE_CLIP_RENDER_ENABLED === "true" || process.env.ALLOW_UNREVIEWED_CLIP_PUBLISH !== "true") return null;
  const { rows } = await pool.query<{ id: string; seq: string; source_path: string; hook: string; captions: string[]; medical: boolean }>(
    `update public.phone_clips set status = 'pending', claimed_at = now(), error = null
      where id = (select id from public.phone_clips
                   where status = 'ready' and consent = true and source_path like 'private/clips/%'
                   order by created_at limit 1 for update skip locked)
      returning id, seq, source_path, hook, captions, medical`,
  );
  const r = rows[0];
  if (!r) return null;
  const input: ClipInput = { hook: r.hook, captions: r.captions, consent: true, medical: r.medical };
  const finalUpload = await signedUpload(finalPath(r.id));
  return {
    id: r.id,
    rawUrl: await privateDownload(r.source_path),
    finalUpload,
    input,
    index: CLIP_INDEX_BASE + Number(r.seq),
    token,
    meta: { title: clipTitle(r.hook), description: clipDescription(input, SITE_URL, phone, r.id), tags: CLIP_TAGS, privacy },
  };
}

/** The runner's report. A failed clip can be posted again from Admin (it goes back to ready). */
export async function recordClip(id: string, result: UploadResult, uploadedFinal: boolean): Promise<boolean> {
  const { rowCount } = await pool.query(
    `update public.phone_clips set status = $2, youtube_id = $3, youtube_url = $4, error = $5, final_path = $6 where id = $1 and status = 'pending' and coalesce(error,'') not in ('Private render in progress','Private draft awaiting final approval','Approved YouTube dispatch in progress','Approved YouTube dispatch uncertain')`,
    [id, result.ok ? "published" : "failed", result.ok ? result.id : null, result.ok ? result.url : null, result.ok ? null : result.error.slice(0, 300), result.ok && uploadedFinal ? finalPath(id) : null],
  );
  return (rowCount ?? 0) > 0;
}

export async function retryClip(id: string): Promise<void> {
  void id;
  throw new Error("Verify the previous upload on YouTube before resubmitting a clip");
}

// ---------- Instagram / Facebook ----------

/**
 * Daily: the oldest posted clip not yet on Instagram goes up as a Reel (and to Facebook). Waits
 * quietly while the Meta tokens are missing or broken, so clips catch up once they are fixed.
 */
export async function shareClipsAsReels(phone: string): Promise<string> {
  if (socialPublishingPaused() || process.env.ALLOW_UNREVIEWED_CLIP_PUBLISH !== "true") return "paused: final clip approval required";
  const igEnabled = instagramConfigured() && platformPublishingAllowed("instagram");
  const fbEnabled = facebookConfigured() && platformPublishingAllowed("facebook");
  if (!igEnabled && !fbEnabled) return "instagram/facebook not connected or publishing paused";
  const { rows } = await pool.query<{ id: string; hook: string; captions: string[]; medical: boolean; final_path: string; reel_status: string | null }>(
    `select id, hook, captions, medical, final_path, reel_status from public.phone_clips
      where status = 'published' and final_path is not null and final_path not like 'private/%' and (reel_status is null or reel_status like 'retry%') order by created_at limit 1`,
  );
  const r = rows[0];
  if (!r) return "nothing to share";
  const caption = clipReelCaption({ hook: r.hook, captions: r.captions, consent: true, medical: r.medical }, phone);
  const url = publicUrl(r.final_path);
  const ig = igEnabled ? await publishInstagramReel(url, caption) : null;
  const fb = fbEnabled ? await publishFacebookReel(url, caption) : null;
  const ok = (ig?.ok ?? false) || (fb?.ok ?? false);
  const errors = [ig && !ig.ok ? `IG: ${ig.error}` : "", fb && !fb.ok ? `FB: ${fb.error}` : ""].filter(Boolean).join("; ");
  // An expired or rejected token isn't the clip's fault: it waits, untouched, until the token is fixed.
  if (!ok && /token|oauth|session|permission|expired/i.test(errors)) return `waiting for a working Meta token: ${errors.slice(0, 160)}`;
  // Otherwise one retry the next day, then it stays failed (shown in Admin) instead of trying forever.
  const status = ok ? "posted" : r.reel_status?.startsWith("retry") ? "failed" : "retry";
  await pool.query(`update public.phone_clips set reel_status = $2, reel_permalink = $3 where id = $1`, [
    r.id,
    ok ? "posted" : `${status}: ${errors}`.slice(0, 300),
    ig?.ok ? ig.permalink ?? null : fb?.ok ? fb.permalink ?? null : null,
  ]);
  return ok ? `reel posted for ${r.id.slice(0, 8)}` : `reel ${status}: ${errors}`;
}


// Private render-only protocol: separate from the legacy publishing worker.
// A pending render is never automatically reclaimed. Draft files are never public.
export type ClipRenderJob = {id:string;rawUrl:string;draftUpload:string;input:ClipInput;index:number};
const draftPath=(id:string)=>"private/clips/"+id+"/draft.mp4";

export async function claimClipRender():Promise<ClipRenderJob|null> {
  if(!clipsConfigured()||process.env.PRIVATE_CLIP_RENDER_ENABLED!=="true") return null;
  await privateBucket();
  const {rows}=await pool.query<{id:string;seq:string;source_path:string;hook:string;captions:string[];medical:boolean}>(
    `update public.phone_clips set status='pending',claimed_at=now(),error='Private render in progress'
      where id=(select id from public.phone_clips where status='ready' and consent=true
      and source_path like 'private/clips/%' and final_path is null
      order by created_at limit 1 for update skip locked)
      returning id,seq,source_path,hook,captions,medical`
  );
  const r=rows[0];
  if(!r) return null;
  return {id:r.id,rawUrl:await privateDownload(r.source_path),draftUpload:await privateUpload(draftPath(r.id)),
    input:{hook:r.hook,captions:r.captions,medical:r.medical,consent:true},index:CLIP_INDEX_BASE+Number(r.seq)};
}

export async function recordClipRender(id:string,ok:boolean):Promise<boolean> {
  if(!clipsConfigured()||process.env.PRIVATE_CLIP_RENDER_ENABLED!=="true") return false;
  if(ok){
    const bucket=await privateBucket();
    const {data,error}=await bucket.list("private/clips/"+id,{search:"draft.mp4",limit:10});
    const file=data?.find(f=>f.name==="draft.mp4");
    const size=Number(file?.metadata?.size);
    if(error||!file||!Number.isSafeInteger(size)||size<=0||size>MAX_SOURCE_BYTES||file.metadata?.mimetype!=="video/mp4") return false;
  }
  // Keep rendered drafts pending, but distinguish them from an uncertain publishing attempt.
  // The next review stage will use this private path; legacy share only sees published rows.
  const {rowCount}=await pool.query(
    `update public.phone_clips set final_path=$2,error=$3,status=$4 where id=$1
      and status='pending' and error='Private render in progress' and consent=true
      and source_path like 'private/clips/%'`,
    [id,ok?draftPath(id):null,ok?"Private draft awaiting final approval":"Private render failed",ok?"pending":"failed"]
  );
  return rowCount===1;
}


// Review is bound to the private object bytes and the exact saved copy. No publishing here.
export async function clipDraftReview(id:string,staged=false) {
  if(!clipsConfigured()) return null;
  const {rows}=await pool.query<{hook:string;captions:string[];medical:boolean;final_path:string}>(
    "select hook,captions,medical,final_path from public.phone_clips where id=$1 and status=$3 and consent=true and error=$4 and final_path=$2",[id,draftPath(id),staged?"published":"pending",staged?"Staged privately on YouTube":"Private draft awaiting final approval"]);
  const row=rows[0];
  if(!row) return null;
  const preview=await privateDownload(row.final_path);
  const response=await fetch(preview,{signal:AbortSignal.timeout(60_000),redirect:"error",cache:"no-store"});
  const bytes=await boundedVideo(response,MAX_SOURCE_BYTES);
  const hash=createHash("sha256").update(bytes).digest("hex");
  const version=createHash("sha256").update(JSON.stringify({id,hash,hook:row.hook,captions:row.captions,medical:row.medical})).digest("hex");
  return {version,hash,hook:row.hook,captions:row.captions,medical:row.medical,preview};
}

export async function saveClipDraftReview(id:string,version:string,by:string,approved:boolean) {
  const review=await clipDraftReview(id);
  if(!review||review.version!==version) return false;
  const {rowCount}=await pool.query(
    `insert into public.system_status(key,value,updated_at)
      select $1,$2::jsonb,now() from public.phone_clips where id=$3 and status='pending'
      and consent=true and error='Private draft awaiting final approval' and final_path=$4
      and hook=$5 and captions=$6::jsonb and medical=$7
      on conflict(key) do update set value=excluded.value,updated_at=excluded.updated_at`,
    ["clip-review:"+id,JSON.stringify({version,hash:review.hash,approved,by:by.slice(0,200)}),id,draftPath(id),review.hook,JSON.stringify(review.captions),review.medical]);
  return rowCount===1;
}


// Reserve a reviewed draft for one YouTube dispatch. Disabled until the dedicated runner
// is enabled. Never reclaim uncertain dispatches and never expose the source recording.
export async function claimApprovedClip():Promise<{id:string;preview:string;hash:string;version:string;input:ClipInput}|null>{
  if(!clipsConfigured()||socialPublishingPaused()||process.env.APPROVED_CLIP_PUBLISH_ENABLED!=="true")return null;
  // An interrupted runner is never automatically restarted. Retain its reservation for manual review.
  await pool.query(`update public.phone_clips set error='Approved YouTube dispatch uncertain'
    where status='pending' and error='Approved YouTube dispatch in progress'
    and claimed_at < now() - interval '45 minutes'`);
  const {rows}=await pool.query<{id:string;approval:unknown}>(
    `select c.id,s.value as approval from public.phone_clips c join public.system_status s on s.key='clip-review:'||c.id::text
      where c.status='pending' and c.consent=true and c.error='Private draft awaiting final approval'
      and s.value->'approved'='true'::jsonb order by c.created_at limit 1`);
  const candidate=rows[0];
  if(!candidate)return null;
  const review=await clipDraftReview(candidate.id);
  if(!review)return null;
  const approval=candidate.approval as {approved?:unknown;version?:unknown;hash?:unknown}|null;
  if(approval?.approved!==true||approval.version!==review.version||approval.hash!==review.hash)return null;
  // Lock both records; concurrent revoke and dispatch must serialize. No network within transaction.
  const client=await pool.connect();
  try{
    await client.query("begin");
    const {rows:locked}=await client.query(
      `select c.id from public.phone_clips c join public.system_status s on s.key='clip-review:'||c.id::text
        where c.id=$1 and c.status='pending' and c.consent=true and c.error='Private draft awaiting final approval'
        and c.final_path=$2 and c.hook=$3 and c.captions=$4::jsonb and c.medical=$5
        and s.value=$6::jsonb for update of c,s`,
      [candidate.id,draftPath(candidate.id),review.hook,JSON.stringify(review.captions),review.medical,JSON.stringify(approval)]);
    if(!locked.length){await client.query("rollback");return null;}
    await client.query("update public.phone_clips set error='Approved YouTube dispatch in progress',claimed_at=now() where id=$1",[candidate.id]);
    await client.query("commit");
  }catch(err){await client.query("rollback").catch(()=>{});throw err;}finally{client.release();}
  return {id:candidate.id,preview:review.preview,hash:review.hash,version:review.version,
    input:{hook:review.hook,captions:review.captions,medical:review.medical,consent:true}};
}


// Only the dedicated dispatch can settle this reservation. Uncertain uploads are never retried.
export async function recordApprovedClip(id:string,result:UploadResult):Promise<boolean>{
 const valid=result.ok&&/^[A-Za-z0-9_-]{11}$/.test(result.id)&&result.url===`https://youtube.com/shorts/${result.id}`&&result.privacy==="private";
 const {rowCount}=await pool.query(
  `update public.phone_clips set status=$2,error=$3,youtube_id=$4,youtube_url=$5
    where id=$1 and status='pending' and error='Approved YouTube dispatch in progress'`,
  [id,valid?"published":"pending",valid?"Staged privately on YouTube":"Approved YouTube dispatch uncertain",valid&&result.ok?result.id:null,valid&&result.ok?result.url:null]);
 return rowCount===1;
}


// Internal cleanup only; exact object names under the clip's own private directory.
export async function purgeCancelledPrivateMedia(){
 if(!clipsConfigured()||process.env.PRIVATE_CLIP_CLEANUP_ENABLED!=="true")return {mode:"disabled",purged:0};
 const bucket=await privateBucket();
 const {rows}=await pool.query<{id:string;source_path:string}>(
  `select c.id,c.source_path from public.phone_clips c
   where c.status='cancelled' and c.cancelled_at<now()-interval '30 days'
   and c.private_media_purged_at is null and c.source_path like 'private/clips/%'
   and not exists(select 1 from public.clip_distribution d where d.clip_id=c.id and d.status<>'cancelled')
   order by c.cancelled_at limit 3`);
 let purged=0;
 for(const row of rows){
  const prefix="private/clips/"+row.id+"/";
  if(!["mp4","mov","m4v","webm"].some(ext=>row.source_path===prefix+"raw."+ext))continue;
  const {rows:current}=await pool.query(
   `select id from public.phone_clips c where id=$1 and status='cancelled'
    and cancelled_at<now()-interval '30 days' and private_media_purged_at is null
    and source_path=$2 and not exists(select 1 from public.clip_distribution d where d.clip_id=c.id and d.status<>'cancelled')`,[row.id,row.source_path]);
  if(!current.length)continue;
  const {error}=await bucket.remove([row.source_path,prefix+"draft.mp4"]);
  if(error)continue;
  const {rowCount}=await pool.query("update public.phone_clips set private_media_purged_at=now() where id=$1 and status='cancelled' and private_media_purged_at is null",[row.id]);
  if(rowCount===1)purged++;
 }
 return {mode:"enabled",purged};
}
