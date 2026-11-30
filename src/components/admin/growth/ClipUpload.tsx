"use client";

import { useCallback, useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { SocialConnections } from "./SocialConnections";
import type { ClipRow } from "@/lib/youtube/clips";
import { MAX_CAPTIONS, MAX_CLIP_MB, MAX_CLIP_SECONDS } from "@/lib/youtube/clips-core";

const PLATFORMS = ["youtube","instagram","facebook"] as const;
type Destination = typeof PLATFORMS[number];
type DistributionRow = {platform:Destination;status:string;version:string;provider_id:string|null};
type Loaded = { clips?: ClipRow[]; configured?: boolean; error?: string };
async function fetchClips(): Promise<Loaded> {
  const res = await fetch("/api/admin/youtube/clips", { cache: "no-store" }).catch(() => null);
  const j = (await res?.json().catch(() => null)) as Loaded | null;
  return res?.ok && j ? j : { error: j?.error ?? "Couldn't load clips" };
}
const post = (body: object) => fetch("/api/admin/youtube/clips", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const STATUS: Record<string, string> = { uploading: "Uploading", ready: "Waiting for private rendering", pending: "Making the video…", published: "On YouTube", failed: "Failed", cancelled: "Cancelled" };

/** "Drop your phone clip": the owner's own recording, captioned, with music and the end card, prepared for private review. */
export function ClipUpload() {
  const [data, setData] = useState<Loaded>({});
  const [file, setFile] = useState<File | null>(null);
  const [hook, setHook] = useState("");
  const [captions, setCaptions] = useState("");
  const [consent, setConsent] = useState(false);
  const [medical, setMedical] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [review,setReview]=useState<{id:string;preview:string;version:string;hook:string;captions:string[]}|null>(null);
  const [confirmed,setConfirmed]=useState(false);
  const [distribution,setDistribution]=useState<DistributionRow[]|null>(null);
  const [destination,setDestination]=useState<Destination>("youtube");
  const openDistribution=async(id:string)=>{setBusy("Loading distribution review…");setReview(null);setDistribution(null);setConfirmed(false);setDestination("youtube");setMsg("");try{const res=await post({action:"distribution-preview",id});const j=await res.json();if(!res.ok||!Array.isArray(j.distribution))throw Error("Unavailable");setReview({id,...j.review});setDistribution(j.distribution);}catch{setMsg("Distribution review unavailable.");}finally{setBusy("");}};
  const changeDistribution=async(cancel:boolean)=>{if(!review||(!cancel&&!confirmed))return;setBusy("Saving destination…");try{const res=await post({action:cancel?"distribution-cancel":"distribution-approve",id:review.id,platform:destination,version:review.version,confirmed});setMsg(res.ok?(cancel?"Destination cancelled.":"Destination approved and queued. Release requires enabled server and scheduler switches."):"Destination changed or request rejected. Reopen review.");setReview(null);setDistribution(null);setConfirmed(false);}catch{setMsg("Request failed. Reopen review before retrying.");}finally{setBusy("");}};
  const preview=async(id:string)=>{setBusy("Loading private preview…");setDistribution(null);setMsg("");setReview(null);setConfirmed(false);try{const res=await post({action:"preview",id});const j=await res.json();if(!res.ok)throw Error(j.error||"Preview unavailable");setReview({id,...j.review});}catch{setMsg("Private preview unavailable. Try again.");}finally{setBusy("");}};
  const decide=async(approved:boolean)=>{if(!review|| (approved&&!confirmed))return;setBusy("Saving review…");try{const res=await post({action:"review",id:review.id,version:review.version,approved});setMsg(res.ok?(approved?"Approval saved. Eligible for private YouTube staging when enabled.":"Approval revoked."):"Review not saved; reload preview.");if(res.ok)setReview(null);}catch{setMsg("Review request failed");}finally{setBusy("");}};
  const reload = useCallback(() => fetchClips().then(setData), []);
  useEffect(() => {
    let live = true;
    fetchClips().then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, []);

  const send = async () => {
    setMsg("");
    if (!file) return setMsg("Choose a video first.");
    if (file.size > MAX_CLIP_MB * 1024 * 1024) return setMsg(`That file is ${(file.size / 1048576).toFixed(0)} MB. Keep it under ${MAX_CLIP_MB} MB (about 60 seconds from a phone).`);
    const lines = captions.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length > MAX_CAPTIONS) return setMsg(`At most ${MAX_CAPTIONS} caption lines.`);
    if (!consent) return setMsg("Tick the box first.");
    try {
      setBusy("Starting…");
      const start = await post({ action: "start", consent, ext: file.name.split(".").pop() ?? "mp4" });
      const s = (await start.json().catch(() => ({}))) as { id?: string; uploadUrl?: string; error?: string };
      if (!start.ok || !s.id || !s.uploadUrl) return setMsg(s.error ?? "Couldn't start the upload");
      setBusy("Uploading the video…");
      const put = await fetch(s.uploadUrl, { method: "PUT", headers: { "content-type": file.type || "video/mp4", "x-upsert": "false" }, body: file });
      if (!put.ok) return setMsg(`Upload failed (HTTP ${put.status}). Try a smaller file.`);
      setBusy("Saving…");
      const fin = await post({ action: "finish", id: s.id, hook, captions: lines, consent, medical });
      const f = (await fin.json().catch(() => ({}))) as { errors?: string[]; error?: string };
      if (!fin.ok) return setMsg(f.errors?.join(" · ") ?? f.error ?? "Couldn't save");
      setMsg("Saved privately for rendering and final review. Nothing is published automatically.");
      setFile(null);
      setHook("");
      setCaptions("");
      setConsent(false);
      setMedical(false);
      void reload();
    } catch {
      setMsg("Upload or save request failed. Check the clip list before trying again.");
      await reload();
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <h3 className="text-sm font-bold text-white/80">Private video studio</h3>
      <SocialConnections />
      <p className="mt-1 text-xs text-white/60">
        Film it vertical, up to {MAX_CLIP_SECONDS} seconds: a form fix, a member&apos;s lift (with their OK), or you reacting to a fitness myth in your own words. The site adds your hook, the caption lines, its own music under your voice and the gym&apos;s end card, then prepares a private draft for review. Only your own recordings: never someone else&apos;s video.
      </p>
      {data.configured === false && <p className="mt-2 text-xs text-amber-200">Supabase Storage isn&apos;t set up on this server, so clips can&apos;t be uploaded yet.</p>}
      <fieldset disabled={!!busy} className="mt-3 grid gap-2 md:grid-cols-2">
        <label className="block text-xs text-white/60">
          Video (MP4 or MOV, up to {MAX_CLIP_MB} MB)
          <input type="file" accept="video/mp4,video/quicktime,video/*" onChange={(e) => {setFile(e.target.files?.[0] ?? null);setConsent(false);}} className="field mt-1 text-sm" />
        </label>
        <label className="block text-xs text-white/60">
          Hook, shown for the first 3 seconds ({hook.length}/70)
          <input value={hook} maxLength={70} onChange={(e) => setHook(e.target.value)} placeholder="Squat mein ye galti mat karo" className="field mt-1 text-sm" />
        </label>
        <label className="block text-xs text-white/60 md:col-span-2">
          Caption lines, one per line, up to {MAX_CAPTIONS} (shown one after another)
          <textarea value={captions} rows={4} onChange={(e) => setCaptions(e.target.value)} placeholder={"Ghutne andar mat aane do\nChest upar, kamar seedhi"} className="field mt-1 text-sm" />
        </label>
        <label className="flex items-start gap-2 text-xs text-white/75 md:col-span-2">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
          This is my own recording. Everyone who can be seen or heard in it agreed to private processing and potential publication after review. It has no other creator&apos;s video or music in it.
        </label>
        <label className="flex items-center gap-2 text-xs text-white/70">
          <input type="checkbox" checked={medical} onChange={(e) => setMedical(e.target.checked)} /> Talks about a health condition (adds &quot;ask your doctor&quot;)
        </label>
      </fieldset>
      <button type="button" disabled={!!busy || data.configured !== true} onClick={send} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50">
        <Upload className="h-3.5 w-3.5" /> {busy || "Upload for review"}
      </button>
      {msg && <p role="status" className="mt-2 text-xs text-white/75">{msg}</p>}
      {data.error && <p className="mt-2 text-xs text-amber-200">{data.error}</p>}
      {review && <section className="mt-4 space-y-3 rounded-xl border border-white/15 p-4">
        <h4 className="font-bold text-white">{review.hook}</h4>
        <video key={review.version} src={review.preview} controls playsInline preload="metadata" className="max-h-[60vh] w-full rounded-lg bg-black" />
        <p className="text-xs text-white/70">{review.captions.join(" · ")}</p>
        <p className="break-all text-xs text-white/50">Version: {review.version}</p>
        <label className="flex gap-2 text-sm text-white"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> {distribution!==null?"I reviewed the entire video and authorize public distribution to the selected platform, including participant consent.":"I reviewed the full video, audio, claims and participant consent."}</label>
        {distribution!==null ? <div className="space-y-3"><p className="text-xs text-amber-200">Approval creates a one-time destination slot. Scheduled release requires enabled switches and a working provider connection.</p><label className="block text-sm text-white">Destination<select className="field mt-1" value={destination} disabled={!!busy} onChange={e=>{setDestination(e.target.value as Destination);setConfirmed(false);}}>{PLATFORMS.map(p=><option key={p} value={p}>{p}</option>)}</select></label><ul className="space-y-1 text-xs text-white/70">{PLATFORMS.map(p=><li key={p}>{p}: {distribution.find(d=>d.platform===p)?.status.replaceAll("_"," ")??"Not approved"}</li>)}</ul><div className="flex flex-wrap gap-2"><button type="button" disabled={!!busy||!confirmed||distribution.some(d=>d.platform===destination)} onClick={()=>void changeDistribution(false)} className="rounded-lg bg-emerald-700 px-3 py-2 text-white disabled:opacity-50">Approve selected destination</button><button type="button" disabled={!!busy||!distribution.some(d=>d.platform===destination&&d.status==="queued")} onClick={()=>void changeDistribution(true)} className="rounded-lg bg-white/10 px-3 py-2 text-white disabled:opacity-50">Cancel queued destination</button><button type="button" disabled={!!busy} onClick={()=>{setReview(null);setDistribution(null);setConfirmed(false);}}>Close</button></div></div> : <div className="flex flex-wrap gap-2"><button type="button" disabled={!confirmed||!!busy} onClick={()=>void decide(true)} className="rounded-lg bg-emerald-700 px-3 py-2 text-white disabled:opacity-50">Approve draft</button><button type="button" disabled={!!busy} onClick={()=>void decide(false)} className="rounded-lg bg-white/10 px-3 py-2 text-white">Revoke approval</button><button type="button" disabled={!!busy} onClick={()=>setReview(null)} className="text-white/70">Close</button></div>}
      </section>}
      {!!data.clips?.length && (
        <ul className="mt-3 divide-y divide-white/5 rounded-xl border border-white/10">
          {data.clips.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-2 p-3 text-xs">
              <span className="min-w-0 flex-1 truncate text-sm text-white/85">{c.hook || "(not saved)"}</span>
              <span className={c.status === "failed" ? "text-rose-300" : c.status === "published" ? "text-emerald-300" : "text-white/60"} title={c.error ?? undefined}>
                {c.error === "Private draft awaiting final approval" ? "Ready for review" : c.error === "Approved YouTube dispatch in progress" ? "Private YouTube upload in progress" : c.error === "Approved YouTube dispatch uncertain" ? "Manual reconciliation required — do not retry" : c.error === "Staged privately on YouTube" ? "Private on YouTube" : STATUS[c.status] ?? c.status}
                {c.status === "failed" && c.error ? `: ${c.error}` : ""}
              </span>
              {c.youtubeUrl && (
                <a href={c.youtubeUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-300 hover:underline">
                  YouTube ↗
                </a>
              )}
              {c.reelPermalink && (
                <a href={c.reelPermalink} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-300 hover:underline">
                  Reel ↗
                </a>
              )}
              {c.status === "published" && c.error !== "Staged privately on YouTube" && !c.reelPermalink && <span className="text-white/45">{c.reelStatus ? `Reel: ${c.reelStatus}` : "Reel: waits for Instagram/Facebook"}</span>}
              {c.error === "Staged privately on YouTube" && <button type="button" disabled={!!busy} onClick={()=>void openDistribution(c.id)} className="rounded bg-white/10 px-3 py-2 text-white">Review social distribution</button>}
              {c.error === "Private draft awaiting final approval" && <button type="button" disabled={!!busy} onClick={()=>void preview(c.id)} className="rounded bg-white/10 px-3 py-2 text-white">Review private draft</button>}
              {(c.status === "uploading" || c.status === "ready" || c.status === "failed" || c.error === "Private draft awaiting final approval") && (
                <button type="button" disabled={!!busy} onClick={async () => {setBusy("Cancelling…");setMsg("");try{const res=await post({action:"cancel",id:c.id});if(res.ok){setReview(null);setConfirmed(false);setMsg("Clip cancelled.");}else setMsg("Clip could not be cancelled in its current state.");await reload();}catch{setMsg("Cancellation request failed. Check the clip list before retrying.");}finally{setBusy("");}}} className="rounded bg-white/10 px-2 py-1 font-semibold text-white/80 hover:bg-white/20">
                  Cancel
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
