"use client";
import { useEffect, useState } from "react";

type Option = {platform:string;language:string;caption:string;link:string};
export function PosterReviewForm({id,version,options,maxBytes,approve,scheduling}:{id:string;version:string;options:Option[];maxBytes:number;approve:(form:FormData)=>Promise<void>;scheduling?:{min:string;max:string}}) {
  const [choice,setChoice]=useState(0);
  const [file,setFile]=useState<File|null>(null);
  const [preview,setPreview]=useState("");
  const [confirmed,setConfirmed]=useState(false);
  const [date,setDate]=useState("");
  const selected=options[choice];
  useEffect(()=>()=>{if(preview) URL.revokeObjectURL(preview);},[preview]);
  const valid=!!file && file.type==="image/jpeg" && file.size>0 && file.size<=maxBytes;
  return <form action={approve} className="mt-5 space-y-3 rounded-xl border border-white/15 p-4">
    <h3 className="font-semibold text-white">Final poster review</h3>
    <p className="text-xs text-white/65">Select an exported JPEG and review the exact caption. Only its fingerprint and approval are saved; keep the original file. This does not publish or upload it to public storage.</p>
    <input type="hidden" name="id" value={id}/><input type="hidden" name="version" value={version}/>
    <input type="hidden" name="platform" value={selected.platform}/><input type="hidden" name="language" value={selected.language}/>
    <label className="block text-sm text-white/80">Platform and language
      <select className="mt-1 block w-full rounded-lg bg-ink p-2" value={choice} onChange={e=>{setChoice(Number(e.target.value));setConfirmed(false);}}>
        {options.map((o,i)=><option key={i} value={i}>{o.platform} · {o.language}</option>)}
      </select>
    </label>
    <p className="break-words rounded-lg bg-black/25 p-3 text-sm leading-relaxed text-white/85">{selected.caption}</p>
    <label className="block text-sm text-white/80">Exported JPEG (maximum 750 KB)
      <input name="poster" type="file" accept="image/jpeg" required className="mt-1 block w-full text-sm" onChange={e=>{const next=e.target.files?.[0]??null;setFile(next);setPreview(next&&next.type==="image/jpeg"&&next.size>0&&next.size<=maxBytes?URL.createObjectURL(next):"");setConfirmed(false);}}/>
    </label>
    {file&&!valid&&<p role="alert" className="text-sm text-amber-200">Choose a JPEG within the size limit.</p>}
    {preview&&valid&&(
      // eslint-disable-next-line @next/next/no-img-element -- local File preview, not a network image
      <img src={preview} alt="Selected campaign poster for review" className="max-h-[440px] w-auto max-w-full rounded-lg object-contain"/>
    )}
    <label className="flex items-start gap-2 text-sm text-white/80"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} name="confirmed" value="yes" required/>I reviewed this image, exact caption and destination for this platform.</label>
    <button name="intent" value="approve" disabled={!valid||!confirmed} className="rounded-xl border border-sky/50 px-4 py-2 text-sm font-semibold text-sky disabled:opacity-40">Approve final poster fingerprint</button>
    {scheduling&&<div className="space-y-2 border-t border-white/10 pt-3">
      <p className="text-xs text-white/65">After approving this exact poster, reselect the same file to schedule a public post. One extra post per platform per day, at 11:10 AM IST. The file is stored privately until the dispatcher uploads it for public delivery. No automatic retry.</p>
      <label className="block text-sm text-white/80">Scheduled date (IST)<input type="date" name="scheduledDate" min={scheduling.min} max={scheduling.max} value={date} onChange={e=>setDate(e.target.value)} className="mt-1 block rounded-lg bg-ink p-2"/></label>
      <button name="intent" value="queue" disabled={!valid||!confirmed||!date||date<scheduling.min||date>scheduling.max} className="rounded-xl border border-sky/50 px-4 py-2 text-sm font-semibold text-sky disabled:opacity-40">Schedule approved poster for public posting</button>
    </div>}
  </form>;
}
