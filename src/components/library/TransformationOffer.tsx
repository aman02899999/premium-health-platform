import Link from "next/link";
import Image from "next/image";
import {bundleById,ULTIMATE_TRANSFORMATION_ID} from "@/lib/library/bundles";
import {coverSrc,BOOKS} from "@/lib/library/catalog";

export function TransformationOffer({source}:{source:"library"|"workout_planner"|"nutrition"|"homepage"}){
 const bundle=bundleById(ULTIMATE_TRANSFORMATION_ID)!;
 const pages=BOOKS.filter(b=>bundle.slugs.includes(b.slug)).reduce((sum,b)=>sum+b.pages,0);
 return <aside aria-label="Ultimate Transformation Bundle" className="mx-auto my-8 grid max-w-6xl gap-6 overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-[#182b44] via-ink to-[#22201d] p-6 shadow-xl sm:grid-cols-[1fr_180px] sm:p-8">
 <div><p className="text-xs font-bold uppercase tracking-widest text-amber-200">Royal Fitness · PDF collection</p>
 <h2 className="font-display mt-2 text-2xl text-white sm:text-3xl">Ultimate Transformation Bundle</h2>
 <p className="mt-3 text-sm text-white/75">{bundle.slugs.length} fitness PDF books · {pages} catalogue pages. Build a practical routine with strength training, nutrition, recovery and healthy habits.</p>
 <p className="mt-4 flex flex-wrap items-baseline gap-3"><strong className="text-3xl text-white">₹{bundle.price}</strong><span className="text-sm text-white/65">vs ₹{bundle.listPrice.toLocaleString("en-IN")} individually</span></p>
 <Link href={`/library/transformation-bundle?utm_source=${source}&utm_medium=website&utm_campaign=ultimate_transformation`} className="mt-4 inline-flex rounded-full bg-amber-200 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explore all ten books</Link>
 </div>
 <div className="hidden grid-cols-2 content-center gap-2 sm:grid" aria-hidden>{[1,3,13,34].map((v,i)=><div key={v} className="overflow-hidden rounded-md shadow-lg ring-1 ring-white/15" style={{transform:`rotate(${i%2?3:-3}deg)`}}><Image src={coverSrc(v)} alt="" width={90} height={135} className="h-auto w-full"/></div>)}</div>
 </aside>;
}
