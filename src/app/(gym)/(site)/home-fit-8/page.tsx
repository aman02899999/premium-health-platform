import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, ClipboardList, Dumbbell, FileText, Phone, ShieldCheck, Soup, X } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/site";
import { coverSrc } from "@/lib/library/catalog";
import { HOME_FIT_8 as BOOK } from "@/lib/library/flagship";
import { AddToCart } from "@/components/library/AddToCart";
import { Book3D } from "@/components/library/Book3D";

// Sales page for the Home Fit 8 programme PDF (₹499, Advanced level). The PDF is bought through the
// library cart. No coached version yet: the gym box below starts a conversation instead.

export const revalidate = 86400; // 1 day: ISR writes are capped (see src/lib/isr-budget.test.ts)

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every number here is quoted in the book with its source. */
const STATS = [
  { value: "49.4%", bar: 49.4, label: "of Indian adults don't get the WHO minimum of 150 minutes of activity a week. For women it's 57%, for men 42%", source: "Strain et al., Lancet Global Health, 2024", href: "https://doi.org/10.1016/S2214-109X(24)00150-5" },
  { value: "39.5%", bar: 39.5, label: "of Indian adults carry too much fat around the waist, the kind linked to diabetes and heart disease", source: "ICMR-INDIAB-17, Lancet Diabetes & Endocrinology, 2023", href: "https://doi.org/10.1016/S2213-8587(23)00119-5" },
  { value: "2 days", bar: 40, label: "a week of muscle-strengthening work is what the World Health Organization asks of every adult. This plan gives you four short ones", source: "WHO guidelines on physical activity and sedentary behaviour, 2020", href: "https://www.who.int/publications/i/item/9789240015128" },
];

const PARTS = [
  { icon: BookOpenText, name: "Understand", chapters: BOOK.chapters.slice(0, 2), note: "Why a chair, a backpack and 30 minutes are enough to get stronger, what the research says about light loads and push-ups, home-workout myths, and your starting numbers: waist, push-ups, wall sit, plank, chair squats, photos and your calorie target." },
  { icon: Soup, name: "Eat", chapters: BOOK.chapters.slice(2, 6), note: "The Home Fit Plate, five swaps that save the most calories, how much protein you need and the cheapest desi sources per rupee (soya, chana, eggs, dal), a 7-day meal plan with egg, non-veg and office-day swaps, and eight Ayurvedic kitchen recipes (sattu drink, amla chutney, ragi malt and more) that support the plan." },
  { icon: Dumbbell, name: "Train", chapters: BOOK.chapters.slice(6, 10), note: "Four 25 to 30-minute sessions a week for 8 weeks in two phases. A page for each of the 19 home moves with start and finish drawings and a real-anatomy muscle map, seven ways to make moves harder without weights, progression ladders, and 10-minute circuits for busy days." },
  { icon: ClipboardList, name: "Track", chapters: BOOK.chapters.slice(10), note: "A results roadmap with checkpoints at Weeks 4 and 8, a \"not getting results?\" fixer, a weekly scorecard and tracker, the tests to ask your doctor about, the signs that mean stop, and what to do after Week 8." },
];

const PAGES = [
  { src: "/home-fit-8/page-1.webp", alt: "Chart: about half of Indian adults don't get enough activity, women more than men" },
  { src: "/home-fit-8/page-2.webp", alt: "The Home Fit Plate: half vegetables, a quarter protein, a quarter grain, plus curd" },
  { src: "/home-fit-8/page-3.webp", alt: "Ayurvedic kitchen support chapter: food, not medicine" },
  { src: "/home-fit-8/page-4.webp", alt: "An exercise page with start and finish drawings and the muscles it works" },
  { src: "/home-fit-8/page-5.webp", alt: "Progression ladders: how to make squats, push-ups and rows harder without weights" },
  { src: "/home-fit-8/page-6.webp", alt: "The 8-week results roadmap with two checkpoints" },
];

const FAQS = [
  { q: "What exactly do I get for ₹499?", a: `A ${BOOK.pages}-page PDF workbook: ${BOOK.chapters.length} chapters, an 8-week home training plan, an illustrated page for each of the 19 home exercises (start and finish drawings plus a real-anatomy muscle map), seven ways to make moves harder without weights, 10-minute circuits for busy days, a 7-day vegetarian meal plan with egg and non-veg swaps, a protein-per-rupee list, 8 Ayurvedic kitchen recipes, a results roadmap with two checkpoints, trackers, a glossary and 28 cited sources. You download it straight after paying, from a link that stays active for a year.` },
  { q: "Do I need to buy any equipment?", a: "No. You need a sturdy chair, a sofa or bed edge, a backpack you can fill with books or rice packets, two water bottles, a towel, a door that shuts firmly, and a mat or carpet. If you enjoy it and outgrow home training, the book tells you what to buy next." },
  { q: "Can you really get stronger without weights?", a: "Yes, as a beginner. Research shows light loads build muscle about as well as heavy ones when the sets are hard, and push-ups can build chest strength as well as the bench press. The book shows you how to keep sets hard at home: slower lowering, pauses, one side at a time and a heavier backpack." },
  { q: "I've never exercised. Is it too hard?", a: "No. Weeks 1 to 4 start with chair squats, push-ups against a table and planks on your knees, with 3 reps left in the tank on every set. Each move has an easier and a harder version." },
  { q: "Will I lose weight?", a: "If you also eat a little less than you burn, most people lose some waist and weight over 8 weeks. The book shows you how to set a calorie target and gives a meal plan. We don't promise a number: sleep, food, stress and your starting point all change results." },
  { q: "Is it for men or women?", a: "Both. The plan and the plate are the same. There's a short section on training through your period." },
  { q: "How is it different from Fit After 40 or Strong Women 12?", a: "Home Fit 8 is shorter (8 weeks), cheaper and built only for home with no equipment to buy. Fit After 40 adds balance and bone work for people over 40. Strong Women 12 and Desi Muscle 16 are longer gym-first programmes for when you're ready for more load." },
  { q: "Who should not follow it?", a: "See your doctor first if you have heart disease or chest pain on exertion, uncontrolled blood pressure, diabetes on insulin, are pregnant or had a baby in the last 3 months, or had surgery or a fracture in the last year. The book lists all the warning signs." },
  { q: "Has a doctor reviewed it?", a: "Not yet. It is written from the published research listed in its Sources section, and its medical review is pending. Everyone who buys gets the reviewed edition free when it's ready." },
  { q: "Can I get a refund?", a: "It's a digital download, so we can't refund it once it has been downloaded. If the file is damaged or won't open, we'll send a working copy or refund you. Full details are in our refund policy." },
];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Home Fit 8: 8-Week Home Workout and Desi Diet Plan, No Equipment (PDF)",
    description: `A ${BOOK.pages}-page, 8-week home strength plan for busy Indian beginners. Four 30-minute sessions a week with a chair, a backpack and water bottles, 19 illustrated moves, a budget desi plate, Ayurvedic kitchen recipes, 28 cited sources. ${rupees(BOOK.price)}.`,
    path: "/home-fit-8",
  });
}

export default async function HomeFit8Page() {
  const c = await getContent();
  const coachMsg = `Hi ${c.business.name}, I've got the Home Fit 8 book and I'd like a coach to check my form.`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Premium Library", path: "/library" },
      { name: BOOK.title, path: "/home-fit-8" },
    ]),
    faqJsonLd(FAQS),
  ];
  const buy = `Buy the PDF · ${rupees(BOOK.price)}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="grid-floor pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Advanced programme · PDF workbook</p>
            <h1 className="font-display mt-4 text-4xl leading-tight text-white sm:text-5xl">
              Home Fit <span className="text-brand">8</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">Ghar pe hi fit. An 8-week home strength plan for busy Indian beginners, with nothing to buy.</p>
            <ul className="mt-6 space-y-2 text-white/80">
              {["4 sessions a week, 25 to 30 minutes each, at home", "A chair, a backpack and two water bottles: no gym, nothing to buy", "19 illustrated home moves with muscle maps", "A budget desi plate with a protein-per-rupee list", `${BOOK.pages} pages · glossary · 28 cited sources`].map((x) => (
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
            <Book3D src={coverSrc(BOOK.volume)} alt="Home Fit 8, cover" sizes="(min-width:1024px) 288px, 256px" priority />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">&ldquo;Gym ka time hi nahi milta&rdquo;</h2>
        <p className="mt-3 max-w-3xl text-white/70">
          The gym is far, the timings clash with office or the kids, the fees add up, or a room full of mirrors feels awkward. So we keep putting it off while the waist grows and the stairs get harder. Your muscles don&apos;t care whether they lift a machine or a backpack full of books. They only feel effort.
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
          The fix fits in your living room. Train four times a week for half an hour, walk after meals, eat protein at every meal and sleep 7 hours or more. Do that for 8 weeks and you&apos;ll see it in your push-ups, your plank and the stairs.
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
        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4">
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
            {["You're a beginner, or coming back after months or years away", "You can't get to a gym, or don't want to yet", "You have 30 minutes, four days a week", "You want a plan to follow, not random videos"].map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s not for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You want a crash diet or a \"lose 10 kg in 30 days\" promise", "You're pregnant, or recovering from surgery or a fracture (ask your doctor first)", "You get chest pain, dizziness or breathlessness on exertion (see your doctor first)", "You're over 40 and want balance and bone work too (see Fit After 40)"].map((x) => (
              <li key={x} className="flex gap-2">
                <X className="mt-1 h-4 w-4 flex-none text-rose-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Gym option */}
      <section id="gym" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="glass brand-border rounded-3xl p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Live near Sector 93, Noida?</p>
          <h2 className="font-display mt-3 text-3xl text-white sm:text-4xl">Want a coach to check your form?</h2>
          <p className="mt-3 max-w-3xl text-white/70">Bring the book to Royal Fitness Club and a coach will watch your squat, hinge and push-up and tell you where to start. When home training gets easy, the gym is the next step.</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <a href={whatsappHref(c.business, coachMsg)} target="_blank" rel="noopener noreferrer" className="btn-brand flex items-center justify-center gap-2 rounded-full px-5 py-3 font-bold">
              Ask on WhatsApp
            </a>
            <a href={telHref(c.business.phone)} className="flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-white hover:border-white/50">
              <Phone className="h-4 w-4" aria-hidden /> Call {c.business.phone}
            </a>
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
          <Link href="/refund-policy" className="underline">Refund policy</Link> · <Link href="/library#premium" className="underline">All programmes</Link> · <Link href="/reset" className="underline">The 12-Week Desi Reset</Link> · <Link href="/muscle" className="underline">Desi Muscle 16</Link> · <Link href="/strong-women" className="underline">Strong Women 12</Link> · <Link href="/fit-after-40" className="underline">Fit After 40</Link>
        </p>
      </section>

      {/* Final CTA + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass rounded-2xl p-6 text-center">
          <FileText className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="font-display mt-3 text-2xl text-white">Clear a corner today. Fill a backpack tomorrow. Do Day A this week.</p>
          <div className="mx-auto mt-5 max-w-sm">
            <AddToCart id={BOOK.slug} buyLabel={buy} stacked />
          </div>
        </div>
        <aside className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-white/75">
          <p className="font-bold text-amber-300">See a doctor first if you need to</p>
          <p className="mt-2">
            This book is for education. It doesn&apos;t diagnose, treat or cure any disease and contains no medicine doses. If you have heart disease or chest pain on exertion, uncontrolled blood pressure, diabetes (especially on insulin), are pregnant, had recent surgery or a fracture, or take any regular medicine, see your doctor before you change how you eat or train. Never stop or change a prescribed medicine on your own. Results differ from person to person and aren&apos;t guaranteed. Medical review of this edition is pending.
          </p>
        </aside>
      </section>
    </>
  );
}
