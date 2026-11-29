import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminRole, adminIdentity } from "@/lib/auth";
import { isDbConfigured, pool } from "@/health/db";
import { reviewableCampaigns, reviewMatches } from "@/lib/social/evergreen-review";
import { finalCaptionOptions, finalPosterDraft, MAX_POSTER_BYTES, type MetaPlatform, type Language } from "@/lib/social/evergreen-final";
import { PosterReviewForm } from "@/components/admin/hub/PosterReviewForm";
import sharp from "sharp";
import { queuePoster, evergreenQueueEnabled } from "@/lib/social/evergreen-queue";
import { todayIST, addDays } from "@/lib/growth/dates";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title:"Campaign review · Admin", robots:{index:false,follow:false} };
const prefix = "evergreen-review:";

async function changeReview(form: FormData) {
  "use server";
  const role = await adminRole();
  if (role !== "owner" && role !== "manager") throw new Error("Forbidden");
  if (!isDbConfigured) throw new Error("Review storage unavailable");
  const campaign = reviewableCampaigns().find(c=>c.concept.id===form.get("id"));
  const action = form.get("action");
  if (!campaign || campaign.version !== form.get("version") || (action!=="approve" && action!=="revoke")) throw new Error("Invalid or outdated review");
  const value = {version:campaign.version,approved:action==="approve",by:(await adminIdentity()).slice(0,200)};
  await pool.query(
    `insert into public.system_status(key,value,updated_at) values($1,$2,now())
      on conflict(key) do update set value=excluded.value,updated_at=excluded.updated_at`,
    [prefix+campaign.concept.id,JSON.stringify(value)]
  );
  revalidatePath("/admin/campaign-review");
}

async function approvePoster(form: FormData) {
  "use server";
  const role=await adminRole();
  if(role!=="owner"&&role!=="manager") throw new Error("Forbidden");
  if(!isDbConfigured) throw new Error("Review storage unavailable");
  const campaign=reviewableCampaigns().find(c=>c.concept.id===form.get("id"));
  const option=campaign && finalCaptionOptions(campaign.concept.id).find(c=>c.platform===form.get("platform")&&c.language===form.get("language"));
  const file=form.get("poster");
  if(!campaign||campaign.version!==form.get("version")||!option||form.get("confirmed")!=="yes"||!(file instanceof File)||file.size===0||file.size>MAX_POSTER_BYTES||file.type!=="image/jpeg") throw new Error("Invalid or outdated poster review");
  const bytes=Buffer.from(await file.arrayBuffer());
  const image=sharp(bytes,{limitInputPixels:1080*1350});
  const meta=await image.metadata();
  if(meta.format!=="jpeg"||meta.width!==1080||meta.height!==1350) throw new Error("Expected a 1080×1350 JPEG");
  await image.stats(); // Decode to reject corrupt image content before recording approval.
  const draft=finalPosterDraft({id:campaign.concept.id,copyVersion:campaign.version,platform:option.platform as MetaPlatform,language:option.language as Language,bytes});
  if(form.get("intent")==="queue"){
    await queuePoster(draft,bytes,form.get("scheduledDate"));
    revalidatePath("/admin/campaign-review");
    return;
  }
  if(form.get("intent")!=="approve") throw new Error("Unknown review action");
  const key="evergreen-final:"+campaign.concept.id+":"+draft.platform+":"+draft.language;
  const value={...draft,approved:true,by:(await adminIdentity()).slice(0,200)};
  // Record only the exact version and metadata. No image bytes, public upload or publisher call.
  // Copy approval must still be current when the final record is written.
  const result=await pool.query(
    `insert into public.system_status(key,value,updated_at)
      select $1,$2::jsonb,now() from public.system_status
      where key=$3 and value->>'version'=$4 and value->'approved'='true'::jsonb
      on conflict(key) do update set value=excluded.value,updated_at=excluded.updated_at`,
    [key,JSON.stringify(value),prefix+campaign.concept.id,campaign.version]
  );
  if(result.rowCount!==1) throw new Error("Current copy approval required");
  revalidatePath("/admin/campaign-review");
}

async function revokePoster(form: FormData) {
  "use server";
  const role=await adminRole();
  if(role!=="owner"&&role!=="manager") throw new Error("Forbidden");
  if(!isDbConfigured) throw new Error("Review storage unavailable");
  const campaign=reviewableCampaigns().find(c=>c.concept.id===form.get("id"));
  const option=campaign&&finalCaptionOptions(campaign.concept.id).find(o=>o.platform===form.get("platform")&&o.language===form.get("language"));
  const version=form.get("finalVersion");
  if(!campaign||!option||typeof version!=="string"||!/^[a-f0-9]{64}$/.test(version)) throw new Error("Invalid poster review");
  const key="evergreen-final:"+campaign.concept.id+":"+option.platform+":"+option.language;
  await pool.query(
    "update public.system_status set value=value || jsonb_build_object('approved',false,'revokedBy',$3::text),updated_at=now() where key=$1 and value->>'version'=$2",
    [key,version,(await adminIdentity()).slice(0,200)]
  );
  revalidatePath("/admin/campaign-review");
}

async function cancelQueuedPoster(form: FormData) {
  "use server";
  const role=await adminRole();
  if(role!=="owner"&&role!=="manager") throw new Error("Forbidden");
  if(!isDbConfigured) throw new Error("Queue storage unavailable");
  const version=form.get("queueVersion");
  if(typeof version!=="string"||!/^[a-f0-9]{64}$/.test(version)) throw new Error("Invalid job");
  await pool.query("update public.evergreen_publish_queue set status='blocked',reason='Cancelled by reviewer',image_bytes=null,updated_at=now() where version=$1 and status='queued'",[version]);
  revalidatePath("/admin/campaign-review");
}

export default async function CampaignReviewPage(){
  const role = await adminRole();
  if (!role) redirect("/admin/login");
  if (role !== "owner" && role !== "manager") redirect("/admin?denied=1");
  const campaigns = reviewableCampaigns();
  const reviews = isDbConfigured ? await pool.query<{key:string;value:unknown;updated_at:Date}>(
    "select key,value,updated_at from public.system_status where key = any($1::text[])",
    [campaigns.flatMap(c=>[prefix+c.concept.id,...finalCaptionOptions(c.concept.id).map(o=>"evergreen-final:"+c.concept.id+":"+o.platform+":"+o.language)])]
  ).then(r=>r.rows).catch(()=>null) : null;
  const queue = isDbConfigured ? await pool.query<{version:string;campaign:string;platform:string;language:string;scheduled_date:string;status:string;reason:string|null}>("select version,campaign,platform,language,scheduled_date::text,status,reason from public.evergreen_publish_queue order by scheduled_date desc,platform limit 36").then(r=>r.rows).catch(()=>null) : null;
  const scheduling = evergreenQueueEnabled()&&queue!==null ? {min:addDays(todayIST(),1),max:addDays(todayIST(),7)} : undefined;
  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <Link href="/admin" className="text-sm font-semibold text-sky hover:underline">← Command Center</Link>
    <header><p className="text-xs font-bold uppercase tracking-widest text-sky">Marketing library</p><h1 className="font-display mt-2 text-4xl text-white">Campaign copy review</h1><p className="mt-2 text-sm text-white/70">Approve the exact campaign wording and destination. After copy approval, review an exported JPEG and its exact platform caption. Video, audio and live publishing remain separate. The optional publishing queue is disabled by default; scheduling is a separate explicit action.</p></header>
    {!reviews && <p className="rounded-xl border border-amber-400/30 p-4 text-amber-100">Review storage unavailable. Approvals cannot be verified or changed.</p>}
    <section className="rounded-2xl border border-white/10 p-5">
      <h2 className="font-display text-xl text-white">Scheduled poster jobs</h2>
      <p className="mt-2 text-xs text-white/70">{scheduling?"Enabled · 11:10 AM IST · one additional poster per platform per day":"Scheduling disabled or queue unavailable."} Interrupted or uncertain jobs are never automatically replayed.</p>
      {queue?.map(j=><div key={j.version} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-sm"><span>{j.scheduled_date} · {j.campaign} · {j.platform} · {j.language}</span><span>{j.status}{j.reason?" · "+j.reason:""}</span>{j.status==="queued"&&<form action={cancelQueuedPoster}><input type="hidden" name="queueVersion" value={j.version}/><button className="text-amber-200 underline">Cancel queued job</button></form>}</div>)}
      {queue?.length===0&&<p className="mt-3 text-sm text-white/65">No queued jobs.</p>}
    </section>
    {campaigns.map(({concept,captions,version})=>{
      const row=reviews?.find(r=>r.key===prefix+concept.id);
      const approved=reviewMatches(row?.value,version);
      return <section key={concept.id} className="rounded-2xl border border-white/10 bg-white/[.035] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-xl text-white">{concept.title.join(" ")}</h2><p className="mt-1 text-sm text-white/65">{concept.subtitle}</p></div><span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">{!reviews?"Unknown":approved?"Copy approved":"Needs review"}</span></div>
        <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-white/80">{concept.points.map(([n,p])=><li key={n}>{p}</li>)}</ul>
        <p className="mt-2 text-sm text-white/80">{concept.footer}</p>
        <Link href={concept.path} className="mt-3 inline-block text-sm font-semibold text-sky hover:underline">{concept.cta} → {concept.path}</Link>
        <div className="mt-5 grid gap-3 md:grid-cols-3">{captions.map(c=><article key={c.id} className="rounded-xl bg-black/20 p-4"><h3 className="text-xs font-bold uppercase text-sky">{c.language}</h3><p lang={c.language==="Hindi"?"hi":c.language==="Hinglish"?"hi-Latn":"en"} className="mt-2 break-words text-sm leading-relaxed text-white/85">{c.caption}</p></article>)}</div>
        <form action={changeReview} className="mt-5 flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={concept.id}/><input type="hidden" name="version" value={version}/>
          <button name="action" value={approved?"revoke":"approve"} disabled={!reviews} className="rounded-xl border border-sky/50 px-4 py-2 text-sm font-semibold text-sky disabled:opacity-40">{approved?"Revoke copy approval":"Approve exact copy"}</button>
          <span className="text-xs text-white/60">Version {version.slice(0,12)}{approved&&row?" · "+new Date(row.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST":""}</span>
        </form>
        {approved&&reviews&&<>
          <PosterReviewForm id={concept.id} version={version} options={finalCaptionOptions(concept.id)} maxBytes={MAX_POSTER_BYTES} approve={approvePoster} scheduling={scheduling}/>
          <dl className="mt-3 space-y-1 text-xs text-white/65">{finalCaptionOptions(concept.id).map(o=>{
            const final=reviews.find(r=>r.key==="evergreen-final:"+concept.id+":"+o.platform+":"+o.language);
            const v=final?.value as {approved?:boolean;copyVersion?:string;version?:string}|undefined;
            const current=v?.approved===true&&v.copyVersion===version&&typeof v.version==="string"&&final&&row&&new Date(final.updated_at).getTime()>=new Date(row.updated_at).getTime();
            return <div key={o.platform+o.language} className="flex flex-wrap justify-between gap-2"><dt>{o.platform} · {o.language}</dt><dd className="flex flex-wrap items-center gap-2">{current?"Fingerprint recorded · "+v.version!.slice(0,12):"No current final review"}{current&&<form action={revokePoster}><input type="hidden" name="id" value={concept.id}/><input type="hidden" name="platform" value={o.platform}/><input type="hidden" name="language" value={o.language}/><input type="hidden" name="finalVersion" value={v.version}/><button className="text-amber-200 underline">Revoke</button></form>}</dd></div>;
          })}</dl>
        </>}
      </section>;
    })}
  </main>;
}
