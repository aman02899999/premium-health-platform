"use client";
import {useState} from "react";
import Link from "next/link";
import {GOALS,LEVELS,onboardingCard,type Goal,type Level} from "@/lib/content/fitness-onboarding";
const goals:Record<Goal,string>={loss:"Weight management",strength:"Build strength",wellness:"General wellness"};
const levels:Record<Level,string>={beginner:"New to training",returning:"Starting again",regular:"Train regularly"};
export function FitnessOnboarding(){
 const [goal,setGoal]=useState<Goal>("strength");
 const [level,setLevel]=useState<Level>("beginner");
 const card=onboardingCard(goal,level);
 return <section id="fitness-start" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-12 sm:px-6">
 <div className="rounded-3xl border border-white/10 bg-slate-950 p-6 text-white sm:p-10">
 <p className="text-xs font-bold uppercase tracking-widest text-sky-300">Your fitness journey</p>
 <h2 className="mt-3 text-3xl font-bold">Find your starting point</h2>
 <p className="mt-2 text-sm text-slate-300">Choose your goal and experience for a practical starting guide. No account needed.</p>
 <div className="mt-6 grid gap-6 lg:grid-cols-2">
 <div className="space-y-5">
 <fieldset><legend className="mb-2 font-semibold">Your goal</legend><div className="flex flex-wrap gap-2">{GOALS.map(g=><button key={g} type="button" aria-pressed={goal===g} onClick={()=>setGoal(g)} className={goal===g?"rounded-xl bg-sky-300 px-4 py-3 text-sm font-semibold text-slate-950":"rounded-xl border border-white/20 px-4 py-3 text-sm"}>{goals[g]}</button>)}</div></fieldset>
 <fieldset><legend className="mb-2 font-semibold">Training experience</legend><div className="flex flex-wrap gap-2">{LEVELS.map(l=><button key={l} type="button" aria-pressed={level===l} onClick={()=>setLevel(l)} className={level===l?"rounded-xl bg-sky-300 px-4 py-3 text-sm font-semibold text-slate-950":"rounded-xl border border-white/20 px-4 py-3 text-sm"}>{levels[l]}</button>)}</div></fieldset>
 </div>
 <div aria-live="polite" className="rounded-2xl border border-white/10 bg-white/5 p-5">
 <h3 className="text-xl font-semibold">{card.title}</h3><p className="mt-2 text-sm text-slate-300">{card.summary}</p>
 <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-200">{card.steps.map(s=><li key={s}>{s}</li>)}</ul>
 <p className="mt-4 text-xs text-slate-400">General education, not an individual exercise or medical prescription. If you have symptoms, injuries or health concerns, seek appropriate professional guidance.</p>
 <div className="mt-5 flex flex-wrap gap-3"><Link href="#trial" className="btn-brand rounded-full px-5 py-3 text-sm font-bold">Meet a coach</Link><Link href="/workout-planner" className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold">Workout planner</Link><Link href="/diet-plans" className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold">Diet guidance</Link></div>
 </div></div></div></section>;
}
