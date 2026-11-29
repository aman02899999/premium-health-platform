import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminRole, adminIdentity } from "@/lib/auth";
import { isDbConfigured, pool } from "@/health/db";
import { reviewableCampaigns, reviewMatches } from "@/lib/social/evergreen-review";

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

export default async function CampaignReviewPage(){
  const role = await adminRole();
  if (!role) redirect("/admin/login");
  if (role !== "owner" && role !== "manager") redirect("/admin?denied=1");
  const campaigns = reviewableCampaigns();
  const reviews = isDbConfigured ? await pool.query<{key:string;value:unknown;updated_at:Date}>(
    "select key,value,updated_at from public.system_status where key = any($1::text[])",
    [campaigns.map(c=>prefix+c.concept.id)]
  ).then(r=>r.rows).catch(()=>null) : null;
  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-4 py-8 sm:px-6">
    <Link href="/admin" className="text-sm font-semibold text-sky hover:underline">← Command Center</Link>
    <header><p className="text-xs font-bold uppercase tracking-widest text-sky">Marketing library</p><h1 className="font-display mt-2 text-4xl text-white">Campaign copy review</h1><p className="mt-2 text-sm text-white/70">Approve the exact campaign wording and destination. Artwork, translated text layout, audio and platform publishing require separate review. Nothing is posted from this screen.</p></header>
    {!reviews && <p className="rounded-xl border border-amber-400/30 p-4 text-amber-100">Review storage unavailable. Approvals cannot be verified or changed.</p>}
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
      </section>;
    })}
  </main>;
}
