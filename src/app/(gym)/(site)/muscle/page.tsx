import { ldJson } from "@/lib/json-ld";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, ClipboardList, Dumbbell, FileText, Phone, ShieldCheck, Soup, X } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/site";
import { coverSrc } from "@/lib/library/catalog";
import { DESI_MUSCLE_16 as BOOK, DESI_MUSCLE_COACHING as COACHING } from "@/lib/library/flagship";
import { AddToCart } from "@/components/library/AddToCart";
import { Book3D } from "@/components/library/Book3D";

// Sales page for the Desi Muscle 16 programme PDF (₹999) and its coached version. The PDF is bought
// through the library cart; coaching starts with a conversation and a payment link from the admin.

export const revalidate = 86400; // 1 day: ISR writes are capped (see src/lib/isr-budget.test.ts)

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every number here is quoted in the book with its source. */
const STATS = [
  { value: "18.7%", bar: 18.7, label: "of Indian women aged 15–49 are underweight (BMI under 18.5)", source: "NFHS-5 India Fact Sheet, 2019–21", href: "https://rchiips.org/nfhs/factsheet_NFHS-5.shtml" },
  { value: "16.2%", bar: 16.2, label: "of Indian men aged 15–49 are underweight (BMI under 18.5)", source: "NFHS-5 India Fact Sheet, 2019–21", href: "https://rchiips.org/nfhs/factsheet_NFHS-5.shtml" },
  { value: "1.6 g/kg", bar: 50, label: "of protein a day is where muscle gains from lifting level off in the research, about double the basic Indian RDA", source: "Morton et al., British Journal of Sports Medicine, 2018", href: "https://pubmed.ncbi.nlm.nih.gov/28698222/" },
];

const PARTS = [
  { icon: BookOpenText, name: "Understand", chapters: BOOK.chapters.slice(0, 3), note: "Why thin Indians stay thin, how muscle really grows, and your starting numbers: weight, tape measurements, photos and simple strength tests." },
  { icon: Soup, name: "Eat", chapters: BOOK.chapters.slice(3, 9), note: "A small, clean calorie surplus, vegetarian protein from dal, paneer, soya, curd and sattu, the Gainer Plate, homemade shakes instead of gainer tubs, a full week of meals, an honest supplements chapter, and eight Ayurvedic kitchen recipes (kesar-badam doodh, khajoor-badam mix, til-gud ladoo, sattu sharbat and more) that support the plan." },
  { icon: Dumbbell, name: "Train", chapters: BOOK.chapters.slice(9, 13), note: "Four phases over 16 weeks, four days a week, with a home and hostel version. A page for each of the 24 exercises with start and finish drawings and a real-anatomy muscle map, plus sleep, steps and rest days." },
  { icon: ClipboardList, name: "Track", chapters: BOOK.chapters.slice(13), note: "A results roadmap with checkpoints at Weeks 4, 8, 12 and 16, a \"not gaining?\" fixer, a weekly scorecard and tracker, the signs that mean see a doctor first, myths, and what to do after Week 16." },
];

const PAGES = [
  { src: "/muscle/page-1.webp", alt: "The Clean Surplus chapter with a chart of easy desi calorie additions" },
  { src: "/muscle/page-2.webp", alt: "Chart of protein per ₹10 for soya, chana, dal, eggs, paneer and whey, and a day of protein three ways" },
  { src: "/muscle/page-3.webp", alt: "Table of eight Ayurvedic kitchen recipes with when to skip each one" },
  { src: "/muscle/page-4.webp", alt: "Barbell back squat page with start and finish drawings and the muscles it works" },
  { src: "/muscle/page-5.webp", alt: "Pull-up page with start and finish drawings and a muscle map" },
  { src: "/muscle/page-6.webp", alt: "The 16-week results roadmap with four checkpoints" },
];

const FAQS = [
  { q: "What exactly do I get for ₹999?", a: `A ${BOOK.pages}-page PDF workbook: 18 chapters, a 7-day vegetarian muscle meal plan with egg and non-veg swaps, homemade shake recipes, 8 Ayurvedic kitchen recipes, a 16-week training plan with gym and home versions, an illustrated page for each of the 24 exercises (start and finish drawings plus a real-anatomy muscle map), a results roadmap with four checkpoints, trackers, a glossary and 35 cited sources. You download it straight after paying, from a link that stays active for a year.` },
  { q: "I'm vegetarian. Can I really build muscle?", a: "Yes. Muscle needs enough total protein and training that gets harder over time. The book shows how to reach about 1.6 g of protein per kg of body weight with curd, milk, paneer, soya, dal, chana and sattu, and which of them give the most protein for your money." },
  { q: "Do I need a gym?", a: "A gym makes it easier, but no. The home and hostel version runs the same 4 days and the same phases with a backpack, a door bar, water buckets or a pair of dumbbells." },
  { q: "Do I need a mass gainer or supplements?", a: "No. A homemade shake of milk, banana, oats and peanut butter does the same job for much less money. The supplements chapter explains the few that have good evidence, what is a waste of money, and why you should never touch steroids or SARMs." },
  { q: "How much weight will I gain?", a: "We don't promise a number, because bodies differ. The book aims for a steady 0.25–0.5% of body weight a week, shows what a good and an excellent 16-week result usually look like, and tells you what to change at each checkpoint if you're behind." },
  { q: "I'm under 18, or I have a health condition. Can I follow it?", a: "Talk to your doctor first. Some thinness comes from thyroid problems, diabetes, TB, worms or digestive problems, and the book lists the warning signs. If you're under 18, don't use creatine, gainers or any muscle supplement without a doctor's advice." },
  { q: "What's different in the coaching programme?", a: `The coaching is built on the same book, plus a personal plan, a weekly check-in, form checks and adjustments from Coach Aman Sharma and the Royal Fitness Club team for ${COACHING.weeks} weeks. Online it costs ${rupees(COACHING.price)}. In the gym in Sector 93 it costs ${rupees(COACHING.inGymPrice)}, which includes your gym membership for the whole programme. If you've bought the book, we take the ${rupees(BOOK.price)} off either price. Message or call us to start.` },
  { q: "Has a doctor reviewed it?", a: "Not yet. It is written from the published research listed in its Sources section, and its medical review is pending. Everyone who buys gets the reviewed edition free when it's ready." },
  { q: "Can I get a refund?", a: "It's a digital download, so we can't refund it once it has been downloaded. If the file is damaged or won't open, we'll send a working copy or refund you. Full details are in our refund policy." },
];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Desi Muscle 16: Weight Gain & Muscle Plan for Thin Indians (PDF)",
    description: `A ${BOOK.pages}-page, 16-week plan to gain clean muscle on Indian food. Vegetarian protein, homemade shakes, gym + home workouts with 24 illustrated moves, Ayurvedic kitchen recipes, results roadmap, 35 cited sources. ${rupees(BOOK.price)}.`,
    path: "/muscle",
  });
}

export default async function MusclePage() {
  const c = await getContent();
  const coachMsg = `Hi ${c.business.name}, I'd like to know about the Desi Muscle 16 coaching programme.`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Premium Library", path: "/library" },
      { name: BOOK.title, path: "/muscle" },
    ]),
    faqJsonLd(FAQS),
  ];
  const buy = `Buy the PDF · ${rupees(BOOK.price)}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="grid-floor pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Premium programme · PDF workbook</p>
            <h1 className="font-display mt-4 text-4xl leading-tight text-white sm:text-5xl">
              Desi Muscle <span className="text-brand">16</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">Patla body se strong body. A 16-week plan to gain clean muscle on Indian food, built for thin and skinny-fat beginners.</p>
            <ul className="mt-6 space-y-2 text-white/80">
              {["Veg protein that works: dal, paneer, soya, curd, sattu", "16-week gym + home plan with 24 illustrated moves and muscle maps", "Homemade shakes instead of costly gainer tubs", `${BOOK.pages} pages · glossary · 35 cited sources`].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-end gap-3">
              <p className="font-display text-4xl text-white">{rupees(BOOK.price)}</p>
              <p className="pb-1 text-sm text-white/55">one-time · instant PDF download</p>
            </div>
            <div className="mt-4 max-w-md">
              <AddToCart id={BOOK.slug} buyLabel={buy} />
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-white/50">
              <ShieldCheck className="h-4 w-4" aria-hidden /> Secure payment by Razorpay · UPI, cards, net banking
            </p>
          </div>
          <div className="mx-auto w-56 sm:w-64 lg:w-72">
            <Book3D src={coverSrc(BOOK.volume)} alt="Desi Muscle 16, cover" sizes="(min-width:1024px) 288px, 256px" priority />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">&ldquo;Kitna bhi khilao, lagta hi nahi&rdquo;</h2>
        <p className="mt-3 max-w-3xl text-white/70">
          Being naturally thin is common in India, and the usual advice (eat more ghee, drink a gainer, just lift heavy) only fixes one piece. Most thin people eat less across the day than they think, get far too little protein from a normal thali, and train the same way for months.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {STATS.map((s) => (
            <figure key={s.label} className="glass rounded-2xl p-5">
              <p className="font-display text-4xl text-white">{s.value}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <div className="h-full rounded-full bg-brand" style={{ width: `${s.bar * 2}%` }} />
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
          The good part: your body can build muscle at any frame size. Eat a little more than you burn, get enough protein, make training slightly harder every week and sleep 7 hours or more. Do that for 16 weeks and almost nobody stays the same.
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
                    {BOOK.chapters.indexOf(ch) + 1}. {ch}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/55">Plus: a starting sheet, a training log, a glossary, a full list of sources and a clickable index.</p>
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
            {["You're thin or skinny-fat and want to look and feel stronger", "You've tried \"eating more\" and the scale didn't move", "You're vegetarian and not sure where your protein will come from", "You train at a gym, at home or in a hostel room"].map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s not for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You want a powder, a \"course\" or a 10-kg-in-30-days promise", "You've lost weight without trying (see a doctor first)", "You have an eating disorder, now or in the past", "You want someone to plan and check it for you (see coaching below)"].map((x) => (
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
            <h2 className="font-display mt-3 text-3xl text-white sm:text-4xl">{COACHING.name}</h2>
            <p className="mt-3 text-white/70">The same plan, run with you for {COACHING.weeks} weeks by Coach Aman Sharma and the Royal Fitness Club team. In the gym in Sector 93, Noida, or online from anywhere.</p>
            <ul className="mt-5 space-y-2 text-white/80">
              {["The Desi Muscle 16 PDF, included", "Your calorie, protein and meal plan for your food, budget and appetite", "Your training plan set for your level, injuries and equipment", "A weekly check-in: we look at your weight, tape and lifts and adjust the plan", "Form checks on your main lifts"].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-white/5 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">Online, from anywhere</p>
            <p className="font-display mt-1 text-4xl text-white">{rupees(COACHING.price)}</p>
            <p className="mt-1 text-sm text-white/60">for {COACHING.weeks} weeks</p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-white/50">In the gym, Sector 93</p>
            <p className="font-display mt-1 text-3xl text-white">{rupees(COACHING.inGymPrice)}</p>
            <p className="mt-1 text-sm text-white/60">includes your gym membership for all {COACHING.weeks} weeks</p>
            <p className="mt-4 text-sm text-white/80">
              Bought the book? We take the {rupees(BOOK.price)} off: you pay <strong className="text-white">{rupees(COACHING.bookBuyerPrice)}</strong> online or <strong className="text-white">{rupees(COACHING.inGymBookBuyerPrice)}</strong> in the gym.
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
          <Link href="/refund-policy" className="underline">Refund policy</Link> · <Link href="/library#premium" className="underline">All Premium programmes</Link> · <Link href="/reset" className="underline">The 12-Week Desi Reset</Link>
        </p>
      </section>

      {/* Final CTA + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass rounded-2xl p-6 text-center">
          <FileText className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="font-display mt-3 text-2xl text-white">Weigh in on Monday. Take the photos. Eat the first shake.</p>
          <div className="mx-auto mt-5 max-w-sm">
            <AddToCart id={BOOK.slug} buyLabel={buy} stacked />
          </div>
        </div>
        <aside className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-white/75">
          <p className="font-bold text-amber-300">See a doctor first if you need to</p>
          <p className="mt-2">
            This book is for education. It doesn&apos;t diagnose, treat or cure any disease and contains no medicine doses. If you&apos;ve lost weight without trying, have a cough for more than 2 weeks, constant thirst, a fast heartbeat, stomach problems most days, kidney or heart disease, or take any medicine, see your doctor before you change how you eat or train. Results differ from person to person and aren&apos;t guaranteed. Medical review of this edition is pending.
          </p>
        </aside>
      </section>
    </>
  );
}
