"use client";
import {useState} from "react";
import Link from "next/link";
import {strengthEstimate} from "@/lib/fitness/strength-estimate";

export function StrengthEstimate(){
 const [unit,setUnit]=useState<"kg"|"lb">("kg");
 const [load,setLoad]=useState("");
 const [reps,setReps]=useState("5");
 const [sets,setSets]=useState("3");
 const result=strengthEstimate(Number(load),Number(reps),Number(sets));
 const format=(n:number)=>n.toLocaleString(undefined,{maximumFractionDigits:1});
 return <section aria-labelledby="strength-estimate-title" className="my-10 rounded-3xl border border-sky/25 bg-gradient-to-br from-[#172c43] via-ink to-[#0a1524] p-5 shadow-xl sm:p-8">
 <p className="text-xs font-bold uppercase tracking-widest text-sky">Training intelligence</p>
 <h2 id="strength-estimate-title" className="font-display mt-2 text-3xl text-white">Strength &amp; volume calculator</h2>
 <p className="mt-2 text-sm text-white/70">Use a recent controlled set to estimate strength and track total load. No maximum-effort test needed.</p>
 <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 <label className="grid gap-2 text-sm text-white">Weight unit<select className="rounded-xl border border-white/20 bg-ink p-3" value={unit} onChange={e=>{setUnit(e.target.value==="lb"?"lb":"kg");setLoad("");}}><option value="kg">Kilograms</option><option value="lb">Pounds</option></select></label>
 {([{name:"Weight lifted",value:load,set:setLoad,min:0.1,max:1500,step:0.1},{name:"Repetitions",value:reps,set:setReps,min:1,max:10,step:1},{name:"Identical sets",value:sets,set:setSets,min:1,max:20,step:1}]).map(f=><label key={f.name} className="grid gap-2 text-sm text-white">{f.name}<input className="min-w-0 rounded-xl border border-white/20 bg-ink p-3" type="number" min={f.min} max={f.max} step={f.step} value={f.value} onChange={e=>f.set(e.target.value)}/></label>)}
 </div>
 <div aria-live="polite" className="mt-6">
 {result?<><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-sky/20 bg-ink/70 p-5"><p className="text-sm text-white/70">Estimated one-rep max</p><p className="mt-2 text-3xl font-bold text-sky">{format(result.estimatedMax)} {unit}</p></div><div className="rounded-2xl border border-white/10 bg-ink/70 p-5"><p className="text-sm text-white/70">Total training volume</p><p className="mt-2 text-3xl font-bold text-white">{format(result.volume)} {unit}</p></div></div>
 <p className="mt-4 text-xs text-white/70">Illustrative percentages of estimated maximum, not prescribed training loads.</p><dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{result.reference.map(r=><div key={r.percent} className="rounded-xl bg-white/5 p-3"><dt className="text-sm text-white/70">{r.percent}%</dt><dd className="font-bold text-white">{format(r.load)} {unit}</dd></div>)}</dl></>:<p className="text-sm text-white/70">Enter a positive weight, 1–10 repetitions and 1–20 identical sets.</p>}
 </div>
 <p className="mt-5 text-xs leading-relaxed text-white/65">Epley formula: weight × (1 + reps ÷ 30), with a single repetition reported as entered. Estimates depend on technique, effort and exercise. Volume is not a measure of calories burned. Do not attempt a maximal lift based on this result.</p>
 <Link href="/library?utm_source=workout_planner&utm_medium=tool&utm_campaign=strength_estimate#books" className="mt-5 inline-flex rounded-full border border-sky/40 px-5 py-3 text-sm font-bold text-sky hover:border-sky">Explore strength training PDF guides</Link>
 </section>;
}
