/* eslint-disable @next/next/no-img-element -- small static webp files, already sized */
import Link from "next/link";
import { Phone, ShieldCheck, Siren } from "lucide-react";
import {
  AGE_BANDS,
  BABY_CARE_PATH,
  BABY_CARE_SOURCES,
  DANGER_SIGNS,
  EMERGENCY_LINE,
  TOPIC_LABEL,
  artSrc,
  cardSrc,
  type AgeBandSlug,
  type BabyCard,
} from "@/health/data/baby-care";
import { reviewLine } from "@/health/lib/review";

/** One caregiver card as readable text beside its picture, with a link to the full printable card. */
export function BabyCardView({ card, eager = false }: { card: BabyCard; eager?: boolean }) {
  return (
    <article id={`card-${card.n}`} className="scroll-mt-28 overflow-hidden rounded-3xl border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900">
      <div className="grid gap-0 sm:grid-cols-[minmax(0,15rem)_1fr]">
        <figure className="relative bg-[#f6efe4] dark:bg-stone-800">
          <img
            src={artSrc(card)}
            alt={`AI illustration: ${card.title.toLowerCase()}`}
            width={508}
            height={508}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="aspect-square h-full w-full object-cover"
          />
          <span className="absolute left-2 top-2 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">AI illustration</span>
        </figure>
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700 dark:text-rose-300">
            Card {card.n} · {TOPIC_LABEL[card.topic]}
          </p>
          <h3 className="font-display mt-1 text-xl font-bold leading-snug">{card.title}</h3>
          <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">{card.subtitle}</p>
          <ol className="mt-3 space-y-2">
            {card.steps.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">{card.reminder}</p>
          <a href={cardSrc(card)} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-bold text-emerald-700 underline dark:text-emerald-400">
            Open the printable card
          </a>
        </div>
      </div>
    </article>
  );
}

/** The danger-signs box. Never place an ad inside or next to it. */
export function BabyDangerSigns() {
  return (
    <aside className="rounded-3xl border-2 border-red-300 bg-red-50 p-5 dark:border-red-800 dark:bg-red-950/50" aria-labelledby="danger-signs">
      <h2 id="danger-signs" className="flex items-center gap-2 text-lg font-bold text-red-800 dark:text-red-200">
        <Siren className="h-5 w-5" /> Get urgent medical help if your child has any of these
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {DANGER_SIGNS.map((s) => (
          <li key={s} className="rounded-xl bg-white/80 p-2.5 text-sm font-medium leading-snug text-red-950 dark:bg-red-900/30 dark:text-red-50">{s}</li>
        ))}
      </ul>
      <p className="mt-3 flex items-start gap-2 text-sm font-bold text-red-900 dark:text-red-100">
        <Phone className="mt-0.5 h-4 w-4 shrink-0" /> {EMERGENCY_LINE} Trust your feeling: if you think your child is seriously unwell, go now.
      </p>
    </aside>
  );
}

export function AgeBandNav({ current }: { current?: AgeBandSlug }) {
  return (
    <nav aria-label="Age groups" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-2 pb-1">
        {AGE_BANDS.map((b) => (
          <li key={b.slug} className="shrink-0">
            <Link
              href={`${BABY_CARE_PATH}/${b.slug}`}
              aria-current={b.slug === current ? "page" : undefined}
              className={`inline-block rounded-full px-3.5 py-2 text-sm font-semibold ${
                b.slug === current ? "bg-rose-700 text-white" : "bg-stone-100 text-stone-800 hover:bg-rose-100 dark:bg-stone-800 dark:text-stone-100"
              }`}
            >
              {b.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function BabyCareReviewNote({ reviewer }: { reviewer: string }) {
  return (
    <p className="flex items-start gap-2 text-xs text-stone-600 dark:text-stone-300">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
      <span>
        {reviewLine(reviewer)}. General caregiver education from Royal Fitness Club, based on WHO, UNICEF, Government of India, CDC, AAP and NHS guidance. It does not replace your
        paediatrician. Pictures are AI-made illustrations, not photos of real children.
      </span>
    </p>
  );
}

export function BabyCareSources() {
  return (
    <section className="rounded-2xl border border-stone-200 p-5 text-sm dark:border-stone-700">
      <h2 className="font-display text-lg font-bold">Sources</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {BABY_CARE_SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
