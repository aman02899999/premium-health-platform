"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {useState} from "react";
import {ArrowRight, Box, X} from "lucide-react";

const Hero3D=dynamic(()=>import("./Hero3D"),{ssr:false,loading:()=> <div role="status" className="absolute inset-0 grid place-items-center text-sm text-white/70">Preparing the 3D experience…</div>});

export function ImmersiveShowcase(){
 const [active,setActive]=useState(false);
 const [ready,setReady]=useState(false);
 return <section aria-labelledby="rfc-immersive-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
  <div className="relative isolate grid overflow-hidden rounded-[2rem] border border-[#c8a56b]/30 bg-[#080f1b] shadow-[0_30px_90px_-30px_#000] lg:grid-cols-[0.85fr_1.15fr]">
   <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_35%,#263b53_0%,transparent_60%)]"/>
   <div className="relative z-10 flex flex-col justify-center p-7 sm:p-12">
    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#e5c78b]">Royal Fitness / Performance experience</p>
    <h2 id="rfc-immersive-heading" className="font-display mt-5 text-4xl leading-[1.05] text-white sm:text-5xl">Built for strength.<br/><span className="text-[#e5c78b]">Driven by you.</span></h2>
    <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">Start at our Noida club or explore online coaching from home. Build a training routine that fits your goals, schedule and experience.</p>
    <div className="mt-7 flex flex-wrap gap-3">
     <Link href="#trial" className="inline-flex items-center gap-2 rounded-full bg-[#e5c78b] px-5 py-3 text-sm font-bold text-[#101827] hover:bg-[#f4dfb8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Book a free trial <ArrowRight aria-hidden className="h-4 w-4"/></Link>
     <Link href="/health/premium?utm_source=homepage&utm_medium=showcase&utm_campaign=global_coaching" className="inline-flex items-center rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:border-[#e5c78b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Online coaching</Link>
    </div>
   </div>
   <div className="relative min-h-[340px] overflow-hidden border-t border-white/10 sm:min-h-[420px] lg:border-l lg:border-t-0">
    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#25405c_0%,#111d2b_42%,#080f1b_78%)]"/>
    <div aria-hidden className="absolute inset-[14%] rounded-full border border-[#e5c78b]/15"/>
    <div aria-hidden className="absolute inset-[21%] rounded-full border border-white/10"/>
    {!ready&&<div data-showcase-fallback aria-hidden className="absolute inset-0 flex items-center justify-center"><svg viewBox="0 0 400 240" className="w-[88%] max-w-lg" role="presentation">
    <defs><linearGradient id="rfc-metal" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#f6e6c5"/><stop offset=".35" stopColor="#ab8249"/><stop offset=".7" stopColor="#674d30"/><stop offset="1" stopColor="#d4b47a"/></linearGradient><linearGradient id="rfc-steel" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#dde5ed"/><stop offset=".45" stopColor="#586879"/><stop offset=".65" stopColor="#141d2a"/><stop offset="1" stopColor="#c3ccd8"/></linearGradient></defs>
    <g transform="rotate(-21 200 120)"><ellipse cx="200" cy="175" rx="140" ry="15" fill="#000" opacity=".3"/><rect x="65" y="108" width="270" height="24" rx="12" fill="url(#rfc-steel)"/>{[72,260].map(x=><g key={x}><rect x={x} y="55" width="68" height="130" rx="12" fill="url(#rfc-metal)"/><rect x={x+9} y="61" width="50" height="118" rx="9" fill="#182536" stroke="#cba66b" strokeWidth="2"/><rect x={x+16} y="68" width="36" height="104" rx="6" fill="#26374a"/></g>)}{Array.from({length:13},(_,i)=><path key={i} d={`M${158+i*7} 109v22`} stroke="#d1b382" strokeWidth="1.5" opacity=".65"/>)}</g></svg></div>}
    {active&&<Hero3D onReadyChange={setReady}/>}
    <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#080f1b]/80 px-3 py-2 text-[10px] font-bold tracking-widest text-[#e5c78b]">{ready?"INTERACTIVE 3D":active?"STUDIO PREVIEW":"PERFORMANCE STUDIO"}</div>
    <button type="button" aria-pressed={active} onClick={()=>{setReady(false);setActive(v=>!v);}} className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#e5c78b]/50 bg-[#080f1b] px-5 py-3 text-sm font-semibold text-white hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{active?<X aria-hidden className="h-4 w-4"/>:<Box aria-hidden className="h-4 w-4"/>}{active?"Close 3D":"Explore interactive 3D"}</button>
   </div>
  </div>
 </section>;
}
