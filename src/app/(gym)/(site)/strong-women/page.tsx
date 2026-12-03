import { ldJson } from "@/lib/json-ld";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, ClipboardList, Dumbbell, FileText, Phone, ShieldCheck, Soup, X } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/site";
import { coverSrc } from "@/lib/library/catalog";
import { STRONG_WOMEN_12 as BOOK, STRONG_WOMEN_COACHING as COACHING } from "@/lib/library/flagship";
import { AddToCart } from "@/components/library/AddToCart";
import { Book3D } from "@/components/library/Book3D";

// Sales page for the Strong Women 12 programme PDF (₹999) and its coached version. The PDF is bought
// through the library cart; coaching starts with a conversation and a payment link from the admin.

export const revalidate = 86400; // 1 day: ISR writes are capped (see src/lib/isr-budget.test.ts)

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every number here is quoted in the book with its source. */
const STATS = [
  { value: "57%", bar: 57, label: "of Indian women aged 15–49 are anaemic, against 25% of men. Low iron is a big reason so many women feel tired and weak", source: "NFHS-5 India Fact Sheet, 2019–21", href: "https://rchiips.org/nfhs/factsheet_NFHS-5.shtml" },
  { value: "25%", bar: 25, label: "of Indian men aged 15–49 are anaemic, so women are more than twice as likely to be", source: "NFHS-5 India Fact Sheet, 2019–21", href: "https://rchiips.org/nfhs/factsheet_NFHS-5.shtml" },
  { value: "2 days", bar: 40, label: "a week of muscle-strengthening work is what the World Health Organization asks of every adult. This plan gives you three", source: "WHO guidelines on physical activity and sedentary behaviour, 2020", href: "https://www.who.int/publications/i/item/9789240015128" },
];

const PARTS = [
  { icon: BookOpenText, name: "Understand", chapters: BOOK.chapters.slice(0, 3), note: "Why strength matters for Indian women, the honest answer to \"will I get bulky?\", and your starting numbers: waist, weight, photos and five simple strength tests." },
  { icon: Soup, name: "Eat", chapters: BOOK.chapters.slice(3, 9), note: "The Strong Plate, protein from dal, curd, paneer, chana, soya and eggs, iron with vitamin C (and why chai with meals blocks it), calcium and vitamin D, a full week of meals, training with your cycle and PCOS, and eight Ayurvedic kitchen recipes (gud-chana, amla chutney, ragi malt, til-gud ladoo and more) that support the plan." },
  { icon: Dumbbell, name: "Train", chapters: BOOK.chapters.slice(9, 13), note: "Three full-body sessions a week for 12 weeks in three phases, with a home version that needs only a chair and a backpack. A page for each of the 22 exercises with start and finish drawings and a real-anatomy muscle map, plus periods, pelvic floor and recovery." },
  { icon: ClipboardList, name: "Track", chapters: BOOK.chapters.slice(13), note: "A results roadmap with checkpoints at Weeks 4, 8 and 12, a \"not getting stronger?\" fixer, a weekly scorecard and tracker, the blood tests to ask about, the signs that mean see a doctor first, myths, and what to do after Week 12." },
];

const PAGES = [
  { src: "/strong-women/page-1.webp", alt: "Chart of anaemia and abdominal obesity among Indian women and men, from NFHS-5" },
  { src: "/strong-women/page-2.webp", alt: "What helps and what blocks iron absorption, with vitamin C foods and chai at meals" },
  { src: "/strong-women/page-3.webp", alt: "Heavy periods and PCOS: what the 2023 guideline says about exercise and food" },
  { src: "/strong-women/page-4.webp", alt: "Table of eight Ayurvedic kitchen recipes with when to skip each one" },
  { src: "/strong-women/page-5.webp", alt: "Goblet squat page with start and finish drawings and the muscles it works" },
  { src: "/strong-women/page-6.webp", alt: "What a good 12-week result looks like, and the first checkpoint" },
];

const FAQS = [
  { q: "What exactly do I get for ₹999?", a: `A ${BOOK.pages}-page PDF workbook: 18 chapters, a 7-day vegetarian meal plan with egg and non-veg swaps, 8 Ayurvedic kitchen recipes, a 12-week training plan with gym and home versions, an illustrated page for each of the 22 exercises (start and finish drawings plus a real-anatomy muscle map), chapters on periods, PCOS and the pelvic floor, a results roadmap with three checkpoints, trackers, a glossary and 35 cited sources. You download it straight after paying, from a link that stays active for a year.` },
  { q: "Will lifting weights make me bulky?", a: "No. Women make far less testosterone than men, and big muscles take years of deliberate training and extra eating. Twelve weeks of this plan makes you firmer and stronger. The book explains why the first week or two can feel a little \"puffy\" (water in working muscles) and why that settles." },
  { q: "Do I need a gym?", a: "No. The home version runs the same three days and the same phases with a chair, a backpack loaded with books or water bottles, and a towel. A pair of dumbbells makes it easier to progress." },
  { q: "I have PCOS. Is this right for me?", a: "Exercise and food are first-line support for PCOS in the 2023 international guideline, and strength training is part of that. The book shows how to train and eat with PCOS. It doesn't replace your doctor: keep taking any medicine you've been prescribed, and check with your doctor before you start." },
  { q: "Can I train on my period?", a: "Yes, if you feel well. Research shows the cycle has only a small effect on performance on average. The book shows how to go easier on heavy days and how to track your own pattern." },
  { q: "The drawings show a man. Why?", a: "The exercise drawings and the 3D anatomy model come from free, open-licence libraries, which only have a male figure. The movements are exactly the same for women. We'd rather use honest, licensed drawings than copy pictures we don't have the rights to." },
  { q: "I'm pregnant, recently delivered, or have a health condition. Can I follow it?", a: "Not without your doctor's go-ahead. If you're pregnant, this isn't the right plan for now. If you delivered in the last year, have very low haemoglobin, heart disease, uncontrolled blood pressure, or take regular medicine, see your doctor first. The book lists the warning signs." },
  { q: "What's different in the coaching programme?", a: `The coaching is built on the same book, plus a personal plan, a weekly check-in, form checks and adjustments from Coach Aman Sharma and the Royal Fitness Club team for ${COACHING.weeks} weeks. Online it costs ${rupees(COACHING.price)}. In the gym in Sector 93 it costs ${rupees(COACHING.inGymPrice)}, which includes your gym membership for the whole programme. If you've bought the book, we take the ${rupees(BOOK.price)} off either price. Message or call us to start.` },
  { q: "Has a doctor reviewed it?", a: "Not yet. It is written from the published research listed in its Sources section, and its medical review is pending. Everyone who buys gets the reviewed edition free when it's ready." },
  { q: "Can I get a refund?", a: "It's a digital download, so we can't refund it once it has been downloaded. If the file is damaged or won't open, we'll send a working copy or refund you. Full details are in our refund policy." },
];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Strong Women 12: Strength Training Plan for Indian Women (PDF)",
    description: `A ${BOOK.pages}-page, 12-week strength plan for Indian women. Iron and protein plate, gym + home workouts with 22 illustrated moves, periods and PCOS chapters, Ayurvedic kitchen recipes, 35 cited sources. ${rupees(BOOK.price)}.`,
    path: "/strong-women",
  });
}

export default async function StrongWomenPage() {
  const c = await getContent();
  const coachMsg = `Hi ${c.business.name}, I'd like to know about the Strong Women 12 coaching programme.`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Premium Library", path: "/library" },
      { name: BOOK.title, path: "/strong-women" },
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
              Strong Women <span className="text-brand">12</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">Kamzori se taakat tak. A 12-week strength plan written for Indian women, with a desi plate built for iron and protein.</p>
            <ul className="mt-6 space-y-2 text-white/80">
              {["3 full-body sessions a week, 40 to 50 minutes each", "12-week gym + home plan with 22 illustrated moves and muscle maps", "Iron, protein and calcium from everyday desi food", "Periods, PCOS and pelvic-floor chapters", `${BOOK.pages} pages · glossary · 35 cited sources`].map((x) => (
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
            <Book3D src={coverSrc(BOOK.volume)} alt="Strong Women 12, cover" sizes="(min-width:1024px) 288px, 256px" priority />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">&ldquo;Ladkiyon ko weights nahi uthane chahiye&rdquo;</h2>
        <p className="mt-3 max-w-3xl text-white/70">
          Most Indian women were never taught to lift. They were told to walk, to diet, and to keep away from weights. Many now feel tired by the afternoon, breathless on the stairs and soft around the waist, while eating very little protein and not enough iron.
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
          The good part: strength comes back fast. Lift three times a week, eat enough protein and iron, make training slightly harder every week and sleep 7 hours or more. Do that for 12 weeks and you&apos;ll carry, climb and feel differently.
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
          Exercise drawings (male figure, the movements are the same): Everkinetic, <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline" rel="license noopener" target="_blank">CC BY-SA 4.0</a>. Muscle maps rendered from Z-Anatomy / BodyParts3D, CC BY-SA 4.0.
        </p>
      </section>

      {/* Fit */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You're new to weights, or stopped and want to restart properly", "You feel tired, weak or soft and want to feel strong", "You have PCOS or a desk job and want a plan that respects your body", "You train at a gym, or at home with a chair and a backpack"].map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s not for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You want a crash diet or a \"lose 10 kg in 30 days\" promise", "You're pregnant (ask your doctor about safe exercise)", "You have an eating disorder, now or in the past", "You want someone to plan and check it for you (see coaching below)"].map((x) => (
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
              {["The Strong Women 12 PDF, included", "Your protein, iron and meal plan for your food and budget", "Your training plan set for your level, injuries, cycle and equipment", "A weekly check-in: we look at your waist, lifts and energy and adjust the plan", "Form checks on your main lifts"].map((x) => (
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
          <Link href="/refund-policy" className="underline">Refund policy</Link> · <Link href="/library#premium" className="underline">All Premium programmes</Link> · <Link href="/reset" className="underline">The 12-Week Desi Reset</Link> · <Link href="/muscle" className="underline">Desi Muscle 16</Link>
        </p>
      </section>

      {/* Final CTA + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass rounded-2xl p-6 text-center">
          <FileText className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="font-display mt-3 text-2xl text-white">Measure your waist on Monday. Do the five tests. Lift on Tuesday.</p>
          <div className="mx-auto mt-5 max-w-sm">
            <AddToCart id={BOOK.slug} buyLabel={buy} stacked />
          </div>
        </div>
        <aside className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-white/75">
          <p className="font-bold text-amber-300">See a doctor first if you need to</p>
          <p className="mt-2">
            This book is for education. It doesn&apos;t diagnose, treat or cure any disease and contains no medicine doses. If you&apos;re pregnant or delivered in the last year, have very heavy or missed periods, very low haemoglobin, heart disease, uncontrolled blood pressure, PCOS, thyroid disease or diabetes, or take any medicine, see your doctor before you change how you eat or train. Don&apos;t start iron tablets on your own. Results differ from person to person and aren&apos;t guaranteed. Medical review of this edition is pending.
          </p>
        </aside>
      </section>
    </>
  );
}
