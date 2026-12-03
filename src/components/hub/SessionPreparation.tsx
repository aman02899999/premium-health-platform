"use client";
import {useState} from "react";
import {SESSION_TYPES,SESSION_GUIDES,sessionProgress,type SessionType} from "@/lib/content/session-guides";
export function SessionPreparation(){
 const [type,setType]=useState<SessionType>("strength");
 const [checked,setChecked]=useState<number[]>([]);
 const guide=SESSION_GUIDES[type], progress=sessionProgress(type,checked);
 return <section className="my-8 rounded-3xl border border-white/10 bg-slate-950 p-5 text-white sm:p-8" aria-labelledby="session-prep-title">
 <p className="text-xs font-bold uppercase tracking-widest text-sky-300">Workout studio</p>
 <h2 id="session-prep-title" className="mt-2 text-2xl font-bold">Prepare for your session</h2>
 <p className="mt-2 text-sm text-slate-300">Select a session and check off practical preparation steps.</p>
 <fieldset className="mt-5"><legend className="mb-2 font-semibold">Session type</legend><div className="flex flex-wrap gap-2">{SESSION_TYPES.map(t=><button type="button" key={t} aria-pressed={type===t} onClick={()=>{setType(t);setChecked([]);}} className={type===t?"rounded-xl bg-sky-300 px-4 py-3 text-sm font-bold text-slate-950":"rounded-xl border border-white/20 px-4 py-3 text-sm"}>{SESSION_GUIDES[t].title}</button>)}</div></fieldset>
 <div className="mt-5 flex items-center justify-between gap-3 text-sm"><span aria-live="polite">{progress.done} of {progress.total} steps checked</span><button type="button" onClick={()=>setChecked([])} className="underline">Reset checklist</button></div>
 <progress aria-label="Preparation checklist progress" value={progress.done} max={progress.total} className="mt-2 h-2 w-full accent-sky-300"/>
 <div className="mt-4 space-y-2">{guide.items.map((item,i)=><label key={item} className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm"><input type="checkbox" checked={checked.includes(i)} onChange={e=>setChecked(old=>e.target.checked?[...old,i]:old.filter(n=>n!==i))} className="mt-1 size-4 accent-sky-300"/><span>{item}</span></label>)}</div>
 <p className="mt-4 text-xs leading-relaxed text-slate-300">This checklist is general preparation, not medical clearance or a guarantee of safety. Stop if you feel unwell, and seek appropriate care for symptoms or injuries.</p>
 </section>;
}
