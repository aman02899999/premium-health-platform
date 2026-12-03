"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {DAYS,HABITS,cleanPlanner,toggleHabit,plannerSummary,plannerCsv,type PlannerDays} from "@/lib/transformation-planner";
const KEY="rfc-transformation-v1";
const labels={movement:"Followed my movement or rest plan",meals:"Planned balanced meals",recovery:"Made time for recovery"};
export function TransformationPlanner(){
 const [days,setDays]=useState<PlannerDays>({});
 const [day,setDay]=useState(1);
 const [ready,setReady]=useState(false);
 const [notice,setNotice]=useState("");
 useEffect(()=>{const timer=window.setTimeout(()=>{try{setDays(cleanPlanner(JSON.parse(localStorage.getItem(KEY)??"{}")));}catch{setNotice("Saved data could not be loaded.");}setReady(true);},0);return ()=>window.clearTimeout(timer);},[]);
 const summary=plannerSummary(days);
 function save(next:PlannerDays){setDays(next);try{localStorage.setItem(KEY,JSON.stringify(next));setNotice("");}catch{setNotice("Browser storage unavailable. Export your progress before leaving.");}}
 function download(){const url=URL.createObjectURL(new Blob([plannerCsv(days)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="royal-fitness-90-day-planner.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section id="transformation-planner" aria-labelledby="transformation-title" className="my-10 overflow-hidden rounded-3xl border border-sky/25 bg-gradient-to-br from-slate-950 via-slate-900 to-[#321923] p-5 text-white shadow-2xl sm:p-8">
 <p className="text-xs font-bold uppercase tracking-widest text-sky">Royal Fitness · 90-day planner</p>
 <h2 id="transformation-title" className="mt-2 font-display text-3xl">Build a routine that lasts</h2>
 <p className="mt-2 text-sm text-white/75">Choose a day and record three habits. Rest days count too. This is a self-directed planner, not a prescribed workout or a promise of weight loss.</p>
 <div className="mt-6 grid grid-cols-3 gap-2">{[["Days logged",summary.loggedDays],["All habits logged",summary.completedDays],["Habit checks",summary.checks]].map(([label,value])=><div key={label} className="rounded-xl border border-white/15 bg-white/5 p-3 shadow-lg"><p className="text-2xl font-bold text-sky">{value}</p><p className="text-xs text-white/80">{label}</p></div>)}</div>
 <label className="mt-5 block text-sm font-semibold">Planning day<select className="field mt-2" value={day} onChange={e=>setDay(Number(e.target.value))}>{Array.from({length:DAYS},(_,i)=><option key={i+1} value={i+1}>Day {i+1}</option>)}</select></label>
 <fieldset disabled={!ready} className="mt-4 space-y-3"><legend className="font-bold">Day {day} check-in</legend>{HABITS.map(h=><label key={h} className="flex items-center gap-3 rounded-xl border border-white/15 p-3 text-sm"><input type="checkbox" checked={days[String(day)]?.includes(h)??false} onChange={()=>save(toggleHabit(days,day,h))}/>{labels[h]}</label>)}</fieldset>
 <p role="status" className="mt-3 text-sm text-white/75">{notice||"Progress is stored in this browser only."}</p>
 <button type="button" disabled={!ready} onClick={download} className="mt-4 rounded-xl border border-white/30 px-4 py-3 text-sm font-bold">Export 90-day CSV</button>
 <div className="mt-6 flex flex-wrap gap-3"><Link className="btn-brand rounded-xl px-4 py-3 font-bold" href="/health/premium?utm_source=planner&utm_medium=cta&utm_campaign=global_coaching">Explore personal coaching</Link><Link className="rounded-xl border border-white/30 px-4 py-3 font-bold" href="/library#combos">Browse fitness guides</Link><Link className="rounded-xl border border-white/30 px-4 py-3 font-bold" href="/workout-planner">Build a workout</Link><Link className="rounded-xl border border-white/30 px-4 py-3 font-bold" href="/nutrition">Plan your nutrition</Link></div>
 </section>;
}
