import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, ClipboardList, Dumbbell, FileText, Phone, ShieldCheck, Soup, X } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { telHref, whatsappHref } from "@/lib/site";
import { coverSrc } from "@/lib/library/catalog";
import { FIT_AFTER_40 as BOOK, FIT_AFTER_40_COACHING as COACHING } from "@/lib/library/flagship";
import { AddToCart } from "@/components/library/AddToCart";
import { Book3D } from "@/components/library/Book3D";

// Sales page for the Fit After 40 programme PDF (₹999) and its coached version. The PDF is bought
// through the library cart; coaching starts with a conversation and a payment link from the admin.

export const revalidate = 86400; // 1 day: ISR writes are capped (see src/lib/isr-budget.test.ts)

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Every number here is quoted in the book with its source. */
const STATS = [
  { value: "11.4%", bar: 11.4, label: "of Indian adults have diabetes, and another 15.3% have prediabetes. Muscle is where most of your blood sugar goes after a meal", source: "ICMR-INDIAB-17, Lancet Diabetes & Endocrinology, 2023", href: "https://doi.org/10.1016/S2213-8587(23)00119-5" },
  { value: "35.5%", bar: 35.5, label: "of Indian adults have high blood pressure. Regular exercise, strength training included, lowers it a little on average", source: "ICMR-INDIAB-17, Lancet Diabetes & Endocrinology, 2023", href: "https://doi.org/10.1016/S2213-8587(23)00119-5" },
  { value: "2 days", bar: 40, label: "a week of muscle-strengthening work is what the World Health Organization asks of every adult, for life, with balance work for older adults. This plan gives you three", source: "WHO guidelines on physical activity and sedentary behaviour, 2020", href: "https://www.who.int/publications/i/item/9789240015128" },
];

const PARTS = [
  { icon: BookOpenText, name: "Understand", chapters: BOOK.chapters.slice(0, 3), note: "What happens to muscle and bone after 40, what sarcopenia is, how strength helps blood sugar, blood pressure and bones (with notes for menopause and the middle-age belly), and your starting numbers: waist, chair-stand test, balance test, grip and photos." },
  { icon: Soup, name: "Eat", chapters: BOOK.chapters.slice(3, 8), note: "The Strong-at-40 Plate, why older muscles need more protein (and how to get 20 to 30 g at every meal from dal, curd, paneer, chana, soya and eggs), calcium, vitamin D and B12, a full week of meals with a diabetes version, and eight Ayurvedic kitchen recipes (sattu drink, amla chutney, ragi malt, til-gud ladoo and more) that support the plan." },
  { icon: Dumbbell, name: "Train", chapters: BOOK.chapters.slice(8, 13), note: "Three joint-friendly full-body sessions a week for 12 weeks in three phases, with a home version. A page for each of the 20 exercises with start and finish drawings and a real-anatomy muscle map, a daily balance minute, a 5-minute mobility routine, and chapters on knees, back, shoulders and sleep." },
  { icon: ClipboardList, name: "Track", chapters: BOOK.chapters.slice(13), note: "A results roadmap with checkpoints at Weeks 4, 8 and 12, a \"not getting stronger?\" fixer, a weekly scorecard and tracker, the tests to ask your doctor about, the signs that mean stop, myths, and how to keep it up for life." },
];

const PAGES = [
  { src: "/fit-after-40/page-1.webp", alt: "Chart of diabetes, prediabetes, high blood pressure and obesity among Indian adults, from ICMR-INDIAB" },
  { src: "/fit-after-40/page-2.webp", alt: "The Strong-at-40 Plate: half vegetables, a quarter protein, a quarter grain, plus curd" },
  { src: "/fit-after-40/page-3.webp", alt: "Ayurvedic kitchen support chapter: food, not medicine" },
  { src: "/fit-after-40/page-4.webp", alt: "Goblet squat page with start and finish drawings and the muscles it works" },
  { src: "/fit-after-40/page-5.webp", alt: "The balance minute: six levels of balance practice next to a kitchen counter" },
  { src: "/fit-after-40/page-6.webp", alt: "The 12-week results roadmap with three checkpoints" },
];

const FAQS = [
  { q: "What exactly do I get for ₹999?", a: `A ${BOOK.pages}-page PDF workbook: 18 chapters, a 7-day vegetarian meal plan with egg, non-veg and diabetes swaps, 8 Ayurvedic kitchen recipes, a 12-week training plan with gym and home versions, an illustrated page for each of the 20 exercises (start and finish drawings plus a real-anatomy muscle map), a daily balance and mobility routine, chapters on knees, back, sleep and safety, a results roadmap with three checkpoints, trackers, a glossary and 34 cited sources. You download it straight after paying, from a link that stays active for a year.` },
  { q: "I've never lifted a weight and I'm 55. Is it too late?", a: "No. Studies show people in their 60s, 70s and older gain strength and muscle with training. The plan starts with chair squats, wall or table push-ups and light weights, and keeps three to four reps in reserve for the first month so your joints can adapt." },
  { q: "I have knee pain or arthritis. Can I follow it?", a: "Exercise is one of the best-proven treatments for knee osteoarthritis, and the book shows easier versions of every leg move. If your knee is swollen, hot or locks, see a doctor first. Mild aching that settles within a day is fine; sharp pain or pain that is worse the next day means do less." },
  { q: "I take medicine for blood pressure or diabetes. Is it safe?", a: "For most people with well-controlled blood pressure or diabetes, yes, with your doctor's agreement. Keep taking your medicine as prescribed. The book explains how to breathe while lifting, how to avoid low sugar if you take insulin or certain tablets, and the warning signs that mean stop. Never change a medicine yourself; your doctor may adjust it as your readings improve." },
  { q: "Is it for men or women?", a: "Both. The plan, the plate and the balance work are the same. There are short notes for women around menopause and for men with a growing waist." },
  { q: "Do I need a gym?", a: "No. The home version runs the same three days with a sturdy chair, a backpack loaded with books or water bottles, and a towel. A pair of dumbbells makes it easier to progress." },
  { q: "Who should not follow it?", a: "Anyone recovering from a recent heart attack, stroke, surgery, fracture or joint replacement needs a supervised rehab plan first. See your doctor before starting if you have chest pain on exertion, uncontrolled blood pressure, osteoporosis, have fallen in the last year or often feel dizzy. The book lists all the warning signs." },
  { q: "What's different in the coaching programme?", a: `The coaching is built on the same book, plus a personal plan, a weekly check-in, form checks and adjustments from Coach Aman Sharma and the Royal Fitness Club team for ${COACHING.weeks} weeks. Online it costs ${rupees(COACHING.price)}. In the gym in Sector 93 it costs ${rupees(COACHING.inGymPrice)}, which includes your gym membership for the whole programme. If you've bought the book, we take the ${rupees(BOOK.price)} off either price. Message or call us to start.` },
  { q: "Has a doctor reviewed it?", a: "Not yet. It is written from the published research listed in its Sources section, and its medical review is pending. Everyone who buys gets the reviewed edition free when it's ready." },
  { q: "Can I get a refund?", a: "It's a digital download, so we can't refund it once it has been downloaded. If the file is damaged or won't open, we'll send a working copy or refund you. Full details are in our refund policy." },
];

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Fit After 40: Strength, Balance and Diet Plan for Indians Over 40 (PDF)",
    description: `A ${BOOK.pages}-page, 12-week plan for Indian men and women over 40. Joint-friendly gym + home workouts with 20 illustrated moves, a daily balance minute, a desi plate for protein, calcium and steady sugar, Ayurvedic kitchen recipes, 34 cited sources. ${rupees(BOOK.price)}.`,
    path: "/fit-after-40",
  });
}

export default async function FitAfter40Page() {
  const c = await getContent();
  const coachMsg = `Hi ${c.business.name}, I'd like to know about the Fit After 40 coaching programme.`;
  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Premium Library", path: "/library" },
      { name: BOOK.title, path: "/fit-after-40" },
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Premium programme · PDF workbook</p>
            <h1 className="font-display mt-4 text-4xl leading-tight text-white sm:text-5xl">
              Fit After <span className="text-brand">40</span>
            </h1>
            <p className="mt-4 text-lg text-white/75">Umar badhe, taakat bhi. A 12-week strength, balance and food plan for Indian men and women over 40.</p>
            <ul className="mt-6 space-y-2 text-white/80">
              {["3 joint-friendly full-body sessions a week, 40 to 50 minutes each", "12-week gym + home plan with 20 illustrated moves and muscle maps", "A daily balance minute and 5-minute mobility routine", "Protein, calcium and steady sugar from everyday desi food", `${BOOK.pages} pages · glossary · 34 cited sources`].map((x) => (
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
            <Book3D src={coverSrc(BOOK.volume)} alt="Fit After 40, cover" sizes="(min-width:1024px) 288px, 256px" priority />
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl text-white sm:text-4xl">&ldquo;Is umar mein gym? Aaram karo&rdquo;</h2>
        <p className="mt-3 max-w-3xl text-white/70">
          After 40, most of us are told to slow down. So the stairs get steeper, getting up from the floor needs a hand on the knee, the waist grows while the arms and legs get thinner, and the sugar and BP readings creep up. A big part of that is lost muscle, and muscle can be rebuilt at any age.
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
          The good part: strength comes back at any age. Lift three times a week, walk daily, practise balance for a minute, eat protein at every meal and sleep 7 hours or more. Do that for 12 weeks and you&apos;ll climb, carry and get up off the floor differently.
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
            {["You're 40 or older and new to weights, or returning after years away", "You feel stiffer, weaker or less steady than you used to", "You have well-controlled BP, diabetes, thyroid or knee arthritis and your doctor agrees", "You train at a gym, or at home with a chair and a backpack"].map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 flex-none text-emerald-400" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">It&apos;s not for you if</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {["You want a crash diet or a \"lose 10 kg in 30 days\" promise", "You're recovering from a recent heart attack, stroke, surgery or fracture (start with supervised rehab)", "You get chest pain, dizziness or breathlessness on exertion (see your doctor first)", "You want someone to plan and check it for you (see coaching below)"].map((x) => (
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
              {["The Fit After 40 PDF, included", "Your protein and meal plan for your food, budget and health conditions", "Your training plan set for your level, joints and equipment", "A weekly check-in: we look at your waist, lifts, balance and energy and adjust the plan", "Form checks on your main lifts"].map((x) => (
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
          <Link href="/refund-policy" className="underline">Refund policy</Link> · <Link href="/library#premium" className="underline">All Premium programmes</Link> · <Link href="/reset" className="underline">The 12-Week Desi Reset</Link> · <Link href="/muscle" className="underline">Desi Muscle 16</Link> · <Link href="/strong-women" className="underline">Strong Women 12</Link>
        </p>
      </section>

      {/* Final CTA + disclaimer */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass rounded-2xl p-6 text-center">
          <FileText className="mx-auto h-8 w-8 text-brand" aria-hidden />
          <p className="font-display mt-3 text-2xl text-white">Do the chair-stand test today. Start the balance minute tomorrow. Lift this week.</p>
          <div className="mx-auto mt-5 max-w-sm">
            <AddToCart id={BOOK.slug} buyLabel={buy} stacked />
          </div>
        </div>
        <aside className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-white/75">
          <p className="font-bold text-amber-300">See a doctor first if you need to</p>
          <p className="mt-2">
            This book is for education. It doesn&apos;t diagnose, treat or cure any disease and contains no medicine doses. If you have heart disease or chest pain on exertion, uncontrolled blood pressure, diabetes (especially on insulin), osteoporosis, have fallen in the last year, had recent surgery or a fracture, or take any regular medicine, see your doctor before you change how you eat or train. Never stop or change a prescribed medicine on your own. Results differ from person to person and aren&apos;t guaranteed. Medical review of this edition is pending.
          </p>
        </aside>
      </section>
    </>
  );
}
