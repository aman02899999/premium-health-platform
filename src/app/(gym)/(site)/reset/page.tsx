import { ldJson } from "@/lib/json-ld";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, ClipboardList, Dumbbell, FileText, Phone, ShieldCheck, Soup, X } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/site";
import { coverSrc } from "@/lib/library/catalog";
import { DESI_RESET, DESI_RESET_COACHING } from "@/lib/library/flagship";
import { AddToCart } from "@/components/library/AddToCart";
import { Book3D } from "@/components/library/Book3D";

// Sales page for the flagship PDF (₹999) and its coached version (₹7,999 online, ₹9,999 in the gym). The PDF is bought through
// the library cart; coaching starts with a conversation and a payment link from the admin.

export const revalidate = 86400; // 1 day: ISR writes are capped (see src/lib/isr-budget.test.ts)

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every number here is quoted in the book with its source. */
const STATS = [
  { value: 40, label: "of Indian women have abdominal obesity", source: "NFHS-5 analysis, Lancet Regional Health SE Asia, 2023", href: "https://pubmed.ncbi.nlm.nih.gov/37492420/" },
  { value: 15.3, label: "of Indian adults have prediabetes (about 136 million)", source: "ICMR-INDIAB, Lancet Diabetes & Endocrinology, 2023", href: "https://pubmed.ncbi.nlm.nih.gov/37301218/" },
  { value: 11.4, label: "of Indian adults have diabetes (about 101 million)", source: "ICMR-INDIAB, Lancet Diabetes & Endocrinology, 2023", href: "https://pubmed.ncbi.nlm.nih.gov/37301218/" },
];

const PARTS = [
  { icon: BookOpenText, name: "Understand", chapters: DESI_RESET.chapters.slice(0, 3), note: "Indian waist cut-offs, how fat loss works, your starting numbers and the blood tests to ask your doctor about." },
  { icon: Soup, name: "Eat", chapters: DESI_RESET.chapters.slice(3, 9), note: "The Desi Plate, protein from dal, paneer, soya and eggs, calorie swaps, steady blood sugar, a full week of meals, and eight Ayurvedic kitchen recipes (haldi doodh, kadha, methi, jeera water and more) that support the plan." },
  { icon: Dumbbell, name: "Move", chapters: DESI_RESET.chapters.slice(9, 13), note: "Three phases of strength training with gym and home versions, a page for each of the 20 exercises with start and finish drawings and a muscle map, a step plan, and sleep and stress basics." },
  { icon: ClipboardList, name: "Track", chapters: DESI_RESET.chapters.slice(13), note: "A week-by-week results roadmap with checkpoints at Weeks 4, 8 and 12, a scorecard, a plateau fixer, red flags that mean see a doctor, myths, and life after Week 12." },
];

const PAGES = [
  { src: "/reset/page-1.webp", alt: "Contents page of The 12-Week Desi Reset" },
  { src: "/reset/page-2.webp", alt: "Chapter 1 page with a chart of abdominal obesity in India" },
  { src: "/reset/page-3.webp", alt: "The Desi Plate Method chapter opening" },
  { src: "/reset/page-4.webp", alt: "Muscle map of the main muscle groups on a 3D anatomical model" },
  { src: "/reset/page-5.webp", alt: "Goblet squat page with start and finish drawings and the muscles it works" },
  { src: "/reset/page-6.webp", alt: "The 12-week results roadmap with three checkpoints" },
];

const FAQS = [
  { q: "What exactly do I get for ₹999?", a: `A ${DESI_RESET.pages}-page PDF workbook: 18 chapters, a 7-day desi meal plan, 8 Ayurvedic kitchen recipes, a 12-week strength plan with gym and home versions, an illustrated page for each of the 20 exercises (start and finish drawings plus a real-anatomy muscle map), a results roadmap with checkpoints, trackers, a glossary and 34 cited sources. You download it straight after paying, from a link that stays active for a year.` },
  { q: "I'm vegetarian. Will this work for me?", a: "Yes. The meal plan is vegetarian by default, with egg and non-veg swaps. The protein chapter shows how to reach your target with dal, paneer, soya, curd and other everyday foods." },
  { q: "Do I need a gym?", a: "No. Every exercise has a home version that uses a chair, a backpack, a towel or water buckets. If you train at a gym, use the gym versions." },
  { q: "I have diabetes or take medicine. Can I follow it?", a: "Show the plan to your doctor first. Eating less and walking more can change how much medicine you need, especially for diabetes and blood pressure, and only your doctor can adjust that. The book explains which signs mean you should stop and get help." },
  { q: "How much weight will I lose?", a: "We don't promise a number, because bodies differ. The book explains why a steady pace of about 0.5–1% of body weight a week is realistic for most people, and how to track your waist, not just the scale." },
  { q: "Has a doctor reviewed it?", a: "Not yet. It is written from the published research listed in its Sources section, and its medical review is pending. Everyone who buys gets the reviewed edition free when it's ready." },
  { q: "What's different in the coaching programme?", a: `The coaching is built on the same book, plus a personal plan, a weekly check-in and adjustments from Coach Aman Sharma and the Royal Fitness Club team for 12 weeks. Online it costs ${rupees(DESI_RESET_COACHING.price)}. In the gym in Sector 93 it costs ${rupees(DESI_RESET_COACHING.inGymPrice)}, which includes your gym membership for the whole programme. If you've bought the book, we take the ${rupees(DESI_RESET.price)} off either price. Message or call us to start.` },
  { q: "Can I get a refund?", a: "It's a digital download, so we can't refund it once it has been downloaded. If the file is damaged or won't open, we'll send a working copy or refund you. Full details are in our refund policy." },
];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "The 12-Week Desi Reset: Belly Fat & Blood Sugar Plan (PDF)",
    description: `A ${DESI_RESET.pages}-page plan to lose belly fat, protect your blood sugar and get stronger, built for Indian food and Indian bodies. Desi meal plan, gym + home workouts with 20 illustrated moves, results roadmap, 34 cited sources. ${rupees(DESI_RESET.price)}.`,
    path: "/reset",
  });
}

export default async function ResetPage() {
  const c = await getContent();
  const coachMsg = `Hi ${c.business.name}, I'd like to know about the 12-Week Desi Reset coaching programme.`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "The 12-Week Desi Reset", path: "/reset" },
    ]),
    faqJsonLd(FAQS),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="grid-floor pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Flagship programme · PDF workbook</p>
            <h1 className="font-display mt-4 text-4xl leading-tight text-white sm:text-5xl">
              The 12-Week <span className="text-brand">Desi Reset</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">Lose belly fat, protect your blood sugar and get stronger, with a plan built around Indian food, Indian bodies and Indian family life.</p>
            <ul className="mt-6 space-y-2 text-white/80">
              {["Ghar ka khana, not imported diet food: a 7-day desi meal plan", "12-week strength plan with 20 illustrated moves and muscle maps", "Results roadmap with checkpoints at Weeks 4, 8 and 12", `${DESI_RESET.pages} pages · 38 figures · glossary · 34 cited sources`].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-end gap-3">
              <p className="font-display text-4xl text-white">{rupees(DESI_RESET.price)}</p>
              <p className="pb-1 text-sm text-white/55">one-time · instant PDF download</p>
            </div>
            <div className="mt-4 max-w-md">
              <AddToCart id={DESI_RESET.slug} buyLabel={`Buy the PDF · ${rupees(DESI_RESET.price)}`} />
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-white/50">
              <ShieldCheck className="h-4 w-4" aria-hidden /> Secure payment by Razorpay · UPI, cards, net banking
            </p>
          </div>
          <div className="mx-auto w-56 sm:w-64 lg:w-72">
            <Book3D src={coverSrc(DESI_RESET.volume)} alt="The 12-Week Desi Reset, cover" sizes="(min-width:1024px) 288px, 256px" priority />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">Why the waist, and why now</h2>
        <p className="mt-3 max-w-3xl text-white/70">
          Indians tend to get diabetes and heart disease at a lower weight than Europeans, so Indian doctors use stricter limits: a waist above <strong className="text-white">90 cm for men</strong> or <strong className="text-white">80 cm for women</strong> means raised risk. The national numbers show how common that is.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {STATS.map((s) => (
            <figure key={s.label} className="glass rounded-2xl p-5">
              <p className="font-display text-4xl text-white">{s.value}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <div className="h-full rounded-full bg-brand" style={{ width: `${s.value * 2}%` }} />
              </div>
              <figcaption className="mt-3 text-sm text-white/75">
                {s.label}
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="mt-2 block text-xs text-white/45 underline">
                  Source: {s.source}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-white/70">
          The hopeful part: in the Indian Diabetes Prevention Programme, a lifestyle plan cut the risk of developing diabetes by 28.5% in people with raised blood sugar. You don&apos;t need to lose 30 kg. Losing 5–10% of your weight already improves blood sugar, blood pressure and cholesterol for many people.
        </p>
      </section>

      {/* Inside */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">What&apos;s inside</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {PARTS.map((p, i) => (
            <div key={p.name} className="glass rounded-2xl p-6">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
                <p.icon className="h-4 w-4" aria-hidden /> Part {i + 1} · {p.name}
              </p>
              <p className="mt-3 text-sm text-white/70">{p.note}</p>
              <ol className="mt-4 space-y-1 text-sm text-white/85">
                {p.chapters.map((ch) => (
                  <li key={ch}>
                    {DESI_RESET.chapters.indexOf(ch) + 1}. {ch}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/55">Plus: a starting sheet, a training log, a glossary of 44 terms, a full list of sources and a clickable index.</p>
      </section>

      {/* Look inside */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">Look inside</h2>
        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4" tabIndex={0} role="region" aria-label="Sample pages from the book">
          {PAGES.map((p) => (
            <Image key={p.src} src={p.src} alt={p.alt} width={280} height={397} className="w-48 flex-none snap-start rounded-lg bg-white shadow-lg sm:w-56" />
          ))}
        </div>
        <p className="mt-2 text-xs text-white/45">
          Exercise drawings: Everkinetic, <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline" rel="license noopener" target="_blank">CC BY-SA 4.0</a>. Muscle maps rendered from Z-Anatomy / BodyParts3D, CC BY-SA 4.0.
        </p>
      </section>

      {/* Fit */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["Your waist is above 90 cm (men) or 80 cm (women)", "Your doctor has said your sugar is \"borderline\" or you have prediabetes", "You've tried crash diets and the weight came back", "You want a plan that works with ghar ka khana and a busy job"].map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s not for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You want a pill, a tea or a 10-kg-in-30-days promise", "You're pregnant or breastfeeding (talk to your doctor first)", "You have an eating disorder, now or in the past", "You want someone to do it for you (see coaching below)"].map((x) => (
              <li key={x} className="flex gap-2">
                <X className="mt-1 h-4 w-4 flex-none text-rose-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Coaching */}
      <section id="coaching" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="glass brand-border grid gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Want a coach in your corner?</p>
            <h2 className="font-display mt-3 text-3xl text-white sm:text-4xl">{DESI_RESET_COACHING.name}</h2>
            <p className="mt-3 text-white/70">The same system, run with you for 12 weeks by Coach Aman Sharma and the Royal Fitness Club team. In the gym in Sector 93, or online from anywhere.</p>
            <ul className="mt-5 space-y-2 text-white/80">
              {["The Desi Reset PDF, included", "A personal calorie, protein and meal plan for your food and schedule", "Your training plan set for your level, injuries and equipment", "A weekly check-in: we look at your numbers and adjust the plan", "Help on the hard weeks: travel, weddings, plateaus"].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-white/5 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">Online, from anywhere</p>
            <p className="font-display mt-1 text-4xl text-white">{rupees(DESI_RESET_COACHING.price)}</p>
            <p className="mt-1 text-sm text-white/60">for {DESI_RESET_COACHING.weeks} weeks</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-white/50">In the gym, Sector 93</p>
            <p className="font-display mt-1 text-3xl text-white">{rupees(DESI_RESET_COACHING.inGymPrice)}</p>
            <p className="mt-1 text-sm text-white/60">includes your gym membership for all {DESI_RESET_COACHING.weeks} weeks</p>
            <p className="mt-4 text-sm text-white/80">
              Bought the book? We take the {rupees(DESI_RESET.price)} off: you pay <strong className="text-white">{rupees(DESI_RESET_COACHING.bookBuyerPrice)}</strong> online or <strong className="text-white">{rupees(DESI_RESET_COACHING.inGymBookBuyerPrice)}</strong> in the gym.
            </p>
            <p className="mt-3 text-xs text-white/50">We start with a short call to check the programme suits you. If it does, we send you a secure payment link.</p>
            <div className="mt-5 flex flex-col gap-2">
              <a href={whatsappHref(c.business, coachMsg)} target="_blank" rel="noopener noreferrer" className="btn-brand flex items-center justify-center gap-2 rounded-full px-5 py-3 font-bold">
                Ask on WhatsApp
              </a>
              <a href={telHref(c.business.phone)} className="flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-white hover:border-white/50">
                <Phone className="h-4 w-4" aria-hidden /> Call {c.business.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">Questions</h2>
        <div className="mt-6 divide-y divide-white/10">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-semibold text-white">{f.q}</summary>
              <p className="mt-2 text-white/70">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/55">
          <Link href="/refund-policy" className="underline">Refund policy</Link> · <Link href="/library" className="underline">Premium Library</Link>
        </p>
      </section>

      {/* Final CTA + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass rounded-2xl p-6 text-center">
          <FileText className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="font-display mt-3 text-2xl text-white">Start on Monday. Take the photos. Fill in line one.</p>
          <div className="mx-auto mt-5 max-w-sm">
            <AddToCart id={DESI_RESET.slug} buyLabel={`Buy the PDF · ${rupees(DESI_RESET.price)}`} stacked />
          </div>
        </div>
        <aside className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-white/75">
          <p className="font-bold text-amber-300">See a doctor first if you need to</p>
          <p className="mt-2">
            This book is for education. It doesn&apos;t diagnose, treat or cure any disease and contains no medicine doses. If you have diabetes, high blood pressure, heart, kidney or liver disease, are pregnant, or take any medicine, talk to your doctor before you change how you eat or exercise. Results differ from person to person and aren&apos;t guaranteed. Medical review of this edition is pending.
          </p>
        </aside>
      </section>
    </>
  );
}
