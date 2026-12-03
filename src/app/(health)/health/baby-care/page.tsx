/* eslint-disable @next/next/no-img-element -- small static webp files, already sized */
import type { Metadata } from "next";
import Link from "next/link";
import { Baby, Info, Ruler, Syringe } from "lucide-react";
import { Breadcrumbs, DisclaimerBar, FaqAccordion } from "@/health/components/ui";
import { UniquePageSEO } from "@/health/components/seo/UniquePageSEO";
import { PremiumAwareAd } from "@/health/components/ads/PremiumAwareAd";
import { AgeBandNav, BabyCareReviewNote, BabyCareSources, BabyDangerSigns } from "@/health/components/baby-care/BabyCare";
import {
  AGE_BANDS,
  BABY_CARDS,
  BABY_CARE_FAQS,
  BABY_CARE_PATH,
  TOPIC_LABEL,
  TRADITIONS,
  artSrc,
  cardsFor,
  type BabyCard,
} from "@/health/data/baby-care";
import { getContent } from "@/lib/content/store";
import { readBabyCare } from "@/lib/content/baby-care-settings";
import { SITE } from "@/health/lib/site";

export const revalidate = 86400; // 1 day; admin saves refresh it at once (ISR budget, see src/lib/isr-budget.test.ts)

const title = "Baby & Child Care: Birth to 3 Years, Step by Step";
const description =
  "48 illustrated caregiver cards from birth to age 3: safe sleep, feeding, first foods, bathing, teeth, play and milestones, plus danger signs and India's vaccine schedule.";

export const metadata: Metadata = {
  title: title.slice(0, 60),
  description: description.slice(0, 155),
  alternates: { canonical: BABY_CARE_PATH },
  openGraph: { title, description, url: `${SITE.url}${BABY_CARE_PATH}`, type: "website", images: [{ url: "/health/baby-care/cards/02-back-to-sleep-position.webp", width: 1080, height: 1440, alt: "Back-to-sleep position card" }] },
};

const TOPICS = Object.keys(TOPIC_LABEL) as BabyCard["topic"][];

export default async function BabyCareHub() {
  const settings = readBabyCare((await getContent()).babyCare);
  const hidden = settings.hiddenCards;
  const visible = BABY_CARDS.filter((c) => !hidden.includes(c.n));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Breadcrumbs schema items={[{ label: "Home", href: "/health" }, { label: "Baby & Child Care" }]} />
      <UniquePageSEO faqs={BABY_CARE_FAQS} faqsVisible />

      <header className="mt-3 overflow-hidden rounded-3xl bg-gradient-to-br from-rose-800 via-rose-700 to-amber-700 p-6 text-white md:p-9">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-100">Free caregiver guide · birth to 3 years</p>
        <h1 className="font-display mt-1 flex items-center gap-2 text-3xl font-black md:text-4xl">
          <Baby className="h-8 w-8 shrink-0" /> Baby &amp; Child Care
        </h1>
        <p className="mt-1 text-lg text-rose-50" lang="hi">शिशु और बाल देखभाल</p>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-rose-50">
          {visible.length} short, picture-led cards that show one care step at a time: holding, safe sleep, feeding, first foods, bathing, teeth, play and calming big
          feelings. Pick your child&apos;s age to start.
        </p>
      </header>

      {settings.notice && (
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0" /> {settings.notice}
        </p>
      )}

      <div className="mt-5">
        <AgeBandNav />
      </div>

      <div className="mt-5">
        <BabyDangerSigns />
      </div>

      <section className="mt-8" aria-labelledby="ages">
        <h2 id="ages" className="font-display text-2xl font-bold">Choose your child&apos;s age</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGE_BANDS.map((b) => {
            const cards = cardsFor(b.slug, hidden);
            const cover = cards[0] ?? BABY_CARDS.find((c) => c.band === b.slug)!;
            return (
              <li key={b.slug}>
                <Link href={`${BABY_CARE_PATH}/${b.slug}`} className="group flex h-full gap-4 rounded-3xl border border-stone-200 bg-white p-4 hover:border-rose-400 dark:border-stone-700 dark:bg-stone-900">
                  <img src={artSrc(cover)} alt="" width={96} height={96} loading="lazy" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold group-hover:text-rose-700 dark:group-hover:text-rose-300">{b.label}</p>
                    <p className="text-xs text-stone-500" lang="hi">{b.hindi}</p>
                    <p className="mt-1 line-clamp-3 text-sm text-stone-600 dark:text-stone-300">{b.intro}</p>
                    <p className="mt-1 text-xs font-bold text-rose-700 dark:text-rose-300">{cards.length} cards · milestones · when to call the doctor</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <Link href={`${BABY_CARE_PATH}/vaccines`} className="flex gap-4 rounded-3xl border border-stone-200 bg-white p-5 hover:border-emerald-500 dark:border-stone-700 dark:bg-stone-900">
          <Syringe className="h-8 w-8 shrink-0 text-emerald-700" />
          <div>
            <p className="font-display text-lg font-bold">Vaccine schedule (India)</p>
            <p className="text-sm text-stone-600 dark:text-stone-300">The free government schedule from birth to 2 years, in one table you can keep track with.</p>
          </div>
        </Link>
        <Link href="/health/child-growth" className="flex gap-4 rounded-3xl border border-stone-200 bg-white p-5 hover:border-emerald-500 dark:border-stone-700 dark:bg-stone-900">
          <Ruler className="h-8 w-8 shrink-0 text-emerald-700" />
          <div>
            <p className="font-display text-lg font-bold">Child growth tracker</p>
            <p className="text-sm text-stone-600 dark:text-stone-300">Compare height and weight with the WHO growth standards, then talk it over with your paediatrician.</p>
          </div>
        </Link>
      </section>

      <PremiumAwareAd />

      <section className="mt-2" aria-labelledby="topics">
        <h2 id="topics" className="font-display text-2xl font-bold">Browse by topic</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t) => {
            const list = visible.filter((c) => c.topic === t);
            if (!list.length) return null;
            return (
              <div key={t} className="rounded-2xl border border-stone-200 p-4 dark:border-stone-700">
                <h3 className="font-bold">{TOPIC_LABEL[t]}</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {list.map((c) => (
                    <li key={c.n}>
                      <Link href={`${BABY_CARE_PATH}/${c.band}#card-${c.n}`} className="text-emerald-800 underline-offset-2 hover:underline dark:text-emerald-300">
                        {c.title}
                      </Link>
                      <span className="text-stone-500"> · {AGE_BANDS.find((b) => b.slug === c.band)!.short}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 rounded-3xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-700 dark:bg-stone-900" aria-labelledby="traditions">
        <h2 id="traditions" className="font-display text-2xl font-bold">Home traditions: what to know</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">Grandparents&apos; advice comes from love. Here is what the evidence says about a few common practices.</p>
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          {TRADITIONS.map((t) => (
            <div key={t.practice} className="rounded-2xl bg-white p-4 dark:bg-stone-800">
              <dt className="font-bold">{t.practice}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-stone-700 dark:text-stone-200">{t.advice}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10" aria-labelledby="faq">
        <h2 id="faq" className="font-display mb-4 text-2xl font-bold">Common questions</h2>
        <FaqAccordion faqs={BABY_CARE_FAQS} />
      </section>

      <p className="mt-8 text-sm">
        Older child? See <Link href="/health/child-health" className="font-bold text-emerald-700 underline">Child Health</Link> for growth, anaemia, vitamin D and fever care in school-age children.
      </p>

      <div className="mt-8 space-y-4">
        <BabyCareReviewNote reviewer={settings.reviewer} />
        <BabyCareSources />
        <DisclaimerBar compact />
      </div>
    </div>
  );
}
