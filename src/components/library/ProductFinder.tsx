"use client";
import {useState} from "react";
import Image from "next/image";
import {coverSrc} from "@/lib/library/catalog";
import {PRODUCT_GOALS,recommendProducts,type ProductGoal} from "@/lib/library/recommendations";
import {AddToCart} from "./AddToCart";
const labels:Record<ProductGoal,string>={beginner:"Getting started",strength:"Strength & muscle",nutrition:"Indian nutrition",habits:"Habits & consistency"};
export function ProductFinder(){
 const [goal,setGoal]=useState<ProductGoal>("beginner");
 const [budget,setBudget]=useState("500");
 const items=recommendProducts(goal,Number(budget));
 return <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-labelledby="product-finder-heading">
 <div className="rounded-3xl border border-white/10 bg-slate-950 p-5 text-white sm:p-8">
 <p className="text-xs font-bold uppercase tracking-widest text-sky-300">Premium library finder</p><h2 id="product-finder-heading" className="mt-2 text-2xl font-bold">Find your next guide</h2><p className="mt-2 text-sm text-slate-300">Choose a learning goal and maximum price per product. Browse the actual books and bundles from our catalogue.</p>
 <fieldset className="mt-4"><legend className="mb-2 font-semibold">Learning goal</legend><div className="flex flex-wrap gap-2">{PRODUCT_GOALS.map(g=><button key={g} type="button" aria-pressed={goal===g} onClick={()=>setGoal(g)} className={g===goal?"rounded-full bg-sky-300 px-4 py-2 text-sm font-bold text-slate-950":"rounded-full border border-white/20 px-4 py-2 text-sm"}>{labels[g]}</button>)}</div></fieldset>
 <label className="mt-4 block max-w-xs text-sm">Maximum price per item (₹)<input type="number" min="1" step="1" value={budget} onChange={e=>setBudget(e.target.value)} className="field mt-2"/></label>
 <p className="mt-4 text-sm text-slate-300" aria-live="polite">{items.length?items.length+" matching products":"No matches. Try a different goal or budget."}</p>
 <div className="mt-4 grid gap-3 sm:grid-cols-2">{items.map(item=><article key={item.id} className="rounded-xl border border-white/10 p-4"><div className="flex gap-3"><Image src={coverSrc(item.volumes[0])} alt="" width={64} height={96} className="rounded object-contain"/><div><p className="text-xs text-sky-300">{item.kind==="bundle"?item.volumes.length+" books":"PDF guide"}</p><h3 className="font-semibold">{item.title}</h3><p className="mt-1 font-bold">₹{item.price.toLocaleString("en-IN")}</p></div></div><div className="mt-3"><AddToCart id={item.id} buyLabel={item.kind==="bundle"?"Buy bundle":"Buy guide"}/></div></article>)}</div>
 <p className="mt-4 text-xs text-slate-300">Educational products, not individualized medical or exercise advice. Final cart total is confirmed at checkout; this filter applies per product.</p>
 </div></section>;
}
