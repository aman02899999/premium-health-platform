"use client";
import {useState} from "react";
import Link from "next/link";
import {foodById,type Diet} from "@/lib/fitness/foods";
import {mealChoices,mealPortions,mealTotals} from "@/lib/fitness/meal-examples";
const diets:readonly Diet[]=["veg","egg","nonveg"];
const labels:Record<Diet,string>={veg:"Vegetarian",egg:"Egg-based",nonveg:"Non-vegetarian"};
export function MealBuilder(){
 const [diet,setDiet]=useState<Diet>("veg");
 const [selected,setSelected]=useState("veg-thali");
 const [items,setItems]=useState(()=>mealPortions("veg-thali"));
 const choose=(id:string)=>{setSelected(id);setItems(mealPortions(id));};
 const changeDiet=(d:Diet)=>{setDiet(d);choose(mealChoices(d)[0].id);};
 const sum=mealTotals(items);
 const stats=[["Energy",Math.round(sum.kcal)+" kcal"],["Protein",sum.protein.toFixed(1)+" g"],["Carbs",sum.carbs.toFixed(1)+" g"],["Fat",sum.fat.toFixed(1)+" g"],["Fibre",sum.fibre.toFixed(1)+" g"]];
 return <section className="my-8 rounded-3xl border border-white/10 bg-slate-950 p-5 text-white sm:p-8" aria-labelledby="meal-builder-heading">
 <p className="text-xs font-bold uppercase tracking-widest text-sky-300">Indian nutrition studio</p><h2 id="meal-builder-heading" className="mt-2 text-2xl font-bold">Build your meal</h2><p className="mt-2 text-sm text-slate-300">Explore meal examples and adjust the serving amounts to see estimated nutrition.</p>
 <fieldset className="mt-5"><legend className="mb-2 font-semibold">Food preference</legend><div className="flex flex-wrap gap-2">{diets.map(d=><button type="button" key={d} aria-pressed={diet===d} onClick={()=>changeDiet(d)} className={diet===d?"rounded-xl bg-sky-300 px-4 py-3 text-sm font-bold text-slate-950":"rounded-xl border border-white/20 px-4 py-3 text-sm"}>{labels[d]}</button>)}</div></fieldset>
 <fieldset className="mt-4"><legend className="mb-2 font-semibold">Meal example</legend><div className="flex flex-wrap gap-2">{mealChoices(diet).map(m=><button type="button" key={m.id} aria-pressed={selected===m.id} onClick={()=>choose(m.id)} className={selected===m.id?"rounded-xl border border-sky-300 bg-sky-300/10 px-4 py-3 text-sm":"rounded-xl border border-white/20 px-4 py-3 text-sm"}>{m.title}</button>)}</div></fieldset>
 <div className="mt-5 space-y-2">{items.map((p,i)=>{const food=foodById(p.id);if(!food)return null;return <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3"><div><p className="font-semibold">{food.name}</p><p className="text-xs text-slate-300">{food.serving} per serving</p></div><label className="text-sm">Servings <select value={p.qty} onChange={e=>setItems(old=>old.map((v,j)=>j===i?{...v,qty:Number(e.target.value)}:v))} className="ml-2 rounded-lg border border-white/20 bg-slate-900 p-2 text-white">{[0,0.5,1,1.5,2,2.5,3,3.5,4,4.5,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div>;})}</div>
 <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5" aria-live="polite">{stats.map(([k,v])=><div key={k} className="rounded-xl bg-white/5 p-3"><p className="text-xs text-slate-300">{k}</p><p className="mt-1 font-bold tabular-nums text-sky-200">{v}</p></div>)}</div>
 <p className="mt-4 text-xs leading-relaxed text-slate-300">Approximate values from the existing Indian food database (IFCT/USDA averages); recipes and serving sizes vary. Examples are not personalized diet prescriptions. Check ingredients for allergies and dietary restrictions.</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={()=>choose(selected)} className="rounded-full border border-white/20 px-5 py-3 text-sm">Reset servings</button><Link href="/diet-plans" className="btn-brand rounded-full px-5 py-3 text-sm font-bold">Explore diet plans</Link></div>
 </section>;
}
