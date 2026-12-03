import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldAlert, Utensils } from "lucide-react";
import { Breadcrumbs, DisclaimerBar, DoctorBox } from "@/health/components/ui";
import { PremiumAwareAd } from "@/health/components/ads/PremiumAwareAd";
import { AgeBandNav, BabyCardView, BabyCareReviewNote, BabyCareSources, BabyDangerSigns } from "@/health/components/baby-care/BabyCare";
import { AGE_BANDS, BABY_CARE_PATH, cardSrc, cardsFor, getBand } from "@/health/data/baby-care";
import { articleJsonLd } from "@/health/lib/seo";
import { getContent } from "@/lib/content/store";
import { readBabyCare } from "@/lib/content/baby-care-settings";

export const revalidate = 86400; // 1 day; admin saves refresh it at once (ISR budget)

export function generateStaticParams() {
  return AGE_BANDS.map((b) => ({ age: b.slug }));
}

// Six fixed age groups: anything else is a real 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ age: string }> }): Promise<Metadata> {
  const { age } = await params;
  const band = getBand(age);
  if (!band) return { title: "Page not found" };
  const first = cardsFor(band.slug)[0];
  return {
    title: `Baby Care ${band.short}: Step-by-Step Guide`.slice(0, 60),
    description: `Caring for a baby aged ${band.label.toLowerCase()}: illustrated steps for sleep, feeding, hygiene and play, milestones, and when to see a doctor.`.slice(0, 155),
    alternates: { canonical: `${BABY_CARE_PATH}/${band.slug}` },
    openGraph: first ? { images: [{ url: cardSrc(first), width: 1080, height: 1440, alt: first.title }] } : undefined,
  };
}

export default async function AgeBandPage({ params }: { params: Promise<{ age: string }> }) {
  const { age } = await params;
  const band = getBand(age);
  if (!band) notFound();
  const settings = readBabyCare((await getContent()).babyCare);
  const cards = cardsFor(band.slug, settings.hiddenCards);
  const i = AGE_BANDS.findIndex((b) => b.slug === band.slug);
  const prev = AGE_BANDS[i - 1];
  const next = AGE_BANDS[i + 1];
  // At most two ads on the page, both between cards and away from the warning boxes.
  const adAfter = cards.length >= 6 ? [3] : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Breadcrumbs schema items={[{ label: "Home", href: "/health" }, { label: "Baby & Child Care", href: BABY_CARE_PATH }, { label: band.label }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({ title: `Baby care: ${band.label}`, description: band.intro, slug: `${BABY_CARE_PATH}/${band.slug}`, category: "Child Health", image: cards[0] ? cardSrc(cards[0]) : undefined }),
          ).replace(/</g, "\\u003c"),
        }}
      />

      <header className="mt-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-700 dark:text-rose-300">Baby &amp; Child Care</p>
        <h1 className="font-display mt-1 text-3xl font-black md:text-4xl">Caring for your child: {band.label.toLowerCase()}</h1>
        <p className="text-stone-500" lang="hi">{band.hindi}</p>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-stone-700 dark:text-stone-200">{band.intro}</p>
      </header>

      <div className="mt-4">
        <AgeBandNav current={band.slug} />
      </div>

      <p className="mt-4 rounded-2xl bg-stone-100 p-3 text-sm text-stone-700 dark:bg-stone-800 dark:text-stone-200">
        Ages are a guide. Every child gets ready at their own pace, and feeding, hygiene and sleep steps keep applying after the age where a card first appears.
      </p>

      <section className="mt-6 space-y-5" aria-label="Caregiver cards">
        {cards.map((c, idx) => (
          <div key={c.n}>
            <BabyCardView card={c} eager={idx === 0} />
            {adAfter.includes(idx) && <PremiumAwareAd />}
          </div>
        ))}
        {!cards.length && <p className="text-sm text-stone-600">No cards are shown for this age right now.</p>}
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-stone-200 p-5 dark:border-stone-700">
          <h2 className="font-display text-xl font-bold">What most children do by the end of this age</h2>
          <ul className="mt-3 space-y-2 text-[15px]">
            {band.milestones.map((m) => (
              <li key={m} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-700" />{m}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-stone-500">From the CDC milestone checklists. Many children do these earlier or a little later.</p>
        </div>
        <div className="rounded-3xl border border-stone-200 p-5 dark:border-stone-700">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Utensils className="h-5 w-5" /> Feeding at this age</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px]">
            {band.feeding.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
      </section>

      <section className="mt-5 rounded-3xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/40">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-amber-950 dark:text-amber-100"><ShieldAlert className="h-5 w-5" /> Safety at home</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-amber-950 dark:text-amber-50">
          {band.safety.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

      <div className="mt-5">
        <DoctorBox title="Talk to your paediatrician if" points={band.talkToDoctor} />
      </div>

      <div className="mt-5">
        <BabyDangerSigns />
      </div>

      <nav className="mt-8 flex flex-wrap justify-between gap-3 text-sm font-bold" aria-label="Other ages">
        {prev ? <Link href={`${BABY_CARE_PATH}/${prev.slug}`} className="rounded-full bg-stone-100 px-4 py-2 dark:bg-stone-800">← {prev.label}</Link> : <span />}
        {next ? (
          <Link href={`${BABY_CARE_PATH}/${next.slug}`} className="rounded-full bg-rose-700 px-4 py-2 text-white">{next.label} →</Link>
        ) : (
          <Link href="/health/child-health" className="rounded-full bg-rose-700 px-4 py-2 text-white">Older children: Child Health →</Link>
        )}
      </nav>

      <p className="mt-6 text-sm">
        Also see the <Link href={`${BABY_CARE_PATH}/vaccines`} className="font-bold text-emerald-700 underline">vaccine schedule</Link> and the{" "}
        <Link href="/health/child-growth" className="font-bold text-emerald-700 underline">child growth tracker</Link>.
      </p>

      <div className="mt-8 space-y-4">
        <BabyCareReviewNote reviewer={settings.reviewer} />
        <BabyCareSources />
        <DisclaimerBar compact />
      </div>
    </div>
  );
}
