"use client";
import {useState} from "react";
import Link from "next/link";
import {FITNESS_HELP,LANGUAGES,type GuideLanguage} from "@/lib/content/fitness-help";
const labels={en:"English",hi:"हिन्दी",hinglish:"Hinglish"};
const copy={en:{title:"Fitness help desk",intro:"Choose a question for instant general guidance. This is a prepared answer library, not live AI.",cta:"Explore next step",language:"Language",topic:"Choose a question"},hi:{title:"फिटनेस सहायता",intro:"सामान्य जानकारी के लिए प्रश्न चुनें। ये पहले से तैयार उत्तर हैं, लाइव AI नहीं।",cta:"आगे देखें",language:"भाषा",topic:"प्रश्न चुनें"},hinglish:{title:"Fitness help desk",intro:"Turant general guidance ke liye question chunein. Yeh prepared answers hain, live AI nahi.",cta:"Next step dekhein",language:"Language",topic:"Question chunein"}};
export function FitnessHelp(){
 const [lang,setLang]=useState<GuideLanguage>("en");
 const [topic,setTopic]=useState<(typeof FITNESS_HELP)[number]["id"]>("trial");
 const item=FITNESS_HELP.find(x=>x.id===topic)??FITNESS_HELP[0];
 const t=copy[lang];
 return <section id="fitness-help" lang={lang==="hi"?"hi":lang==="hinglish"?"hi-Latn":"en"} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
 <div className="rounded-3xl border border-white/10 bg-slate-950 p-6 text-white sm:p-8">
 <h2 className="text-2xl font-bold">{t.title}</h2><p className="mt-2 text-sm text-slate-300">{t.intro}</p>
 <fieldset className="mt-5"><legend className="mb-2 text-sm font-semibold">{t.language}</legend><div className="flex flex-wrap gap-2">{LANGUAGES.map(l=><button key={l} type="button" aria-pressed={l===lang} onClick={()=>setLang(l)} className={l===lang?"rounded-full bg-sky-300 px-4 py-2 font-semibold text-slate-950":"rounded-full border border-white/20 px-4 py-2"}>{labels[l]}</button>)}</div></fieldset>
 <div className="mt-5 grid gap-4 lg:grid-cols-2">
 <fieldset className="space-y-2"><legend className="mb-2 font-semibold">{t.topic}</legend>{FITNESS_HELP.map(x=><button key={x.id} type="button" aria-pressed={topic===x.id} onClick={()=>setTopic(x.id)} className={topic===x.id?"block w-full rounded-xl border border-sky-300 bg-sky-300/10 p-3 text-left text-sm":"block w-full rounded-xl border border-white/10 p-3 text-left text-sm"}>{x[lang].q}</button>)}</fieldset>
 <div aria-live="polite" className="rounded-2xl border border-white/10 bg-white/5 p-5"><h3 className="font-semibold">{item[lang].q}</h3><p className="mt-3 leading-relaxed text-slate-200">{item[lang].a}</p><Link href={item.href} className="btn-brand mt-5 inline-flex rounded-full px-5 py-3 text-sm font-bold">{t.cta}</Link></div></div></div></section>;
}
