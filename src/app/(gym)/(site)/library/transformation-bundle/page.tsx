import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {getContent} from "@/lib/content/store";
import {pageMeta,breadcrumbJsonLd} from "@/lib/seo";
import {JsonLd} from "@/components/ui/JsonLd";
import {BOOKS,coverSrc} from "@/lib/library/catalog";
import {bundleById,ULTIMATE_TRANSFORMATION_ID} from "@/lib/library/bundles";
import {librarySigningConfigured,uploadedBookSlugs} from "@/lib/library/storage";
import {razorpayConfigured} from "@/lib/payments/razorpay";
import {AddToCart} from "@/components/library/AddToCart";

// Check purchase readiness at request time; avoid frequent ISR writes.
export const revalidate = 0;
const path="/library/transformation-bundle";
const bundle=bundleById(ULTIMATE_TRANSFORMATION_ID)!;
const books=BOOKS.filter(b=>bundle.slugs.includes(b.slug));
export async function generateMetadata():Promise<Metadata>{
 return pageMeta(await getContent(),{title:"Ultimate Fitness Transformation Bundle — 10 Workout & Nutrition PDFs",description:"Explore ten fitness PDF books covering gym and home workouts, nutrition, meal preparation and healthy habits. Introductory collection price ₹200.",path});
}
export default async function TransformationBundlePage(){
 const uploaded=librarySigningConfigured()?await uploadedBookSlugs().catch(()=>null):null;
 const ready=!!uploaded&&bundle.slugs.every(s=>uploaded.has(s))&&razorpayConfigured();
 const pages=books.reduce((sum,b)=>sum+b.pages,0);
 return <>
 <JsonLd data={breadcrumbJsonLd([{name:"Home",path:"/"},{name:"Premium Library",path:"/library"},{name:"Transformation Bundle",path}])}/>
 <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
 <Link href="/library" className="text-sm font-semibold text-sky hover:underline">← Back to premium library</Link>
 <div className="mt-6 grid gap-8 overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-[#182b44] via-ink to-[#171b24] p-6 shadow-xl lg:grid-cols-2 lg:p-10">
 <div><p className="text-xs font-bold uppercase tracking-widest text-amber-200">Royal Fitness · Premium collection</p>
 <h1 className="font-display mt-4 text-4xl text-white sm:text-5xl">Ultimate Transformation Bundle</h1>
 <p className="mt-4 leading-relaxed text-white/75">Ten complete fitness books to help adults organize training, meals, recovery and everyday habits. Read on your phone, tablet or print.</p>
 <p className="mt-5 text-sm font-bold text-sky">{books.length} separate PDF books · {pages} catalogue pages</p>
 <div className="mt-4 flex flex-wrap items-baseline gap-3"><strong className="text-4xl text-white">₹{bundle.price}</strong><span className="text-white/65 line-through">₹{bundle.listPrice.toLocaleString("en-IN")}</span><span className="text-sm text-emerald-300">Save {Math.round(100*(1-bundle.price/bundle.listPrice))}% vs buying individually</span></div>
 <div className="mt-6">{ready?<AddToCart id={bundle.id} buyLabel="Get all ten PDFs" stacked/>:<p role="status" className="rounded-xl border border-amber-300/30 p-4 text-sm text-amber-200">Purchase temporarily unavailable while download or payment availability is checked.</p>}</div>
 <p className="mt-4 text-xs text-white/65">One-time purchase. Existing library checkout and protected downloads apply. International payment availability depends on payment provider support.</p></div>
 <div className="grid grid-cols-3 content-center gap-3" aria-hidden>{books.slice(0,6).map((book,i)=><div key={book.slug} className="overflow-hidden rounded-md border border-white/15 shadow-[6px_8px_0_#0005]" style={{transform:`rotate(${i%2===0?-3:3}deg)`}}><Image src={coverSrc(book.volume)} alt="" width={160} height={240} className="h-auto w-full"/></div>)}</div>
 </div></section>
 <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"><h2 className="font-display text-3xl text-white">What is included</h2><ul className="mt-6 grid gap-4 sm:grid-cols-2">{books.map(book=><li key={book.slug} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"><Image src={coverSrc(book.volume)} alt="" width={64} height={96} className="h-24 w-16 shrink-0 rounded object-cover"/><div><h3 className="font-bold text-white"><Link href={`/library/${book.slug}`} className="hover:underline">{book.title}</Link></h3><p className="mt-1 text-sm text-white/70">{book.subtitle}</p><p className="mt-2 text-xs text-sky">{book.pages} pages · ₹{book.price} individually</p></div></li>)}</ul>
 <p className="mt-8 text-sm leading-relaxed text-white/65">Educational resources, not personalized medical advice. Choose activities appropriate to your ability. Results vary. This collection contains separate PDF downloads, not a video course or a merged file.</p></section>
 </>;
}
