import type { Metadata } from "next";
import Link from "next/link";
import { Brain, Wind, Map as MapIcon, AlertTriangle } from "lucide-react";
import { Breadcrumbs, AdSlot, InfoNote, DisclaimerBar } from "@/health/components/ui";
import { LatestArticles } from "@/health/components/blog/LatestArticles";
import { UniquePageSEO } from "@/health/components/seo/UniquePageSEO";
import { SITE } from "@/health/lib/site";
import {
  BREATHING_TECHNIQUES,
  MEDITATION_PRACTICES,
  MEDITATION_ROADMAP,
  MEDITATION_SOURCES,
} from "@/health/data/meditation";

const seoTitle = "Meditation Library: 7 Practices + Pranayama";
const seoDescription =
  "Step-by-step meditation for beginners in India: mindfulness, body scan, Yoga Nidra, Trataka, Vipassana, plus 6 breathing techniques with safety notes.";
const url = "/health/meditation";
const absoluteUrl = `${SITE.url}${url}`;
const ogImage = `${SITE.url}/health/api/og?title=${encodeURIComponent("Meditation Library")}&category=${encodeURIComponent("Mind")}&type=tool`;

export const metadata: Metadata = {
  title: seoTitle.slice(0, 60),
  description: seoDescription.slice(0, 155),
  alternates: { canonical: url, languages: { "en-IN": absoluteUrl, en: absoluteUrl, "x-default": absoluteUrl } },
  openGraph: { title: seoTitle, description: seoDescription, url: absoluteUrl, type: "website", images: [{ url: ogImage, width: 1200, height: 630, alt: seoTitle }] },
  twitter: { card: "summary_large_image", title: seoTitle, description: seoDescription, images: [ogImage] },
};

const levelClass: Record<string, string> = {
  beginner: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  intermediate: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
};

export default function MeditationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/health" }, { label: "Yoga & Fitness", href: "/health/yoga" }, { label: "Meditation" }]} />
      <UniquePageSEO
        breadcrumbs={[
          { name: "Home", item: "/health" },
          { name: "Yoga India", item: "/health/yoga" },
          { name: "Meditation Library", item: url },
        ]}
        faqs={[
          { q: "Which meditation is best for beginners?", a: "Start with 5 minutes of mindfulness of breath or a short body scan, at the same time every day. Build to 10–15 minutes over a few weeks." },
          { q: "Is meditation safe for everyone?", a: "It's usually low risk, but a small number of people feel more anxious or low. If that happens, shorten sessions and talk to a doctor or therapist, especially if you have a history of trauma or severe depression." },
          { q: "Can meditation replace my medicines?", a: "No. Meditation can support stress, sleep and mood alongside treatment. Never stop or change medicines without your doctor." },
        ]}
        howTo={{
          name: "How to start meditating",
          steps: [
            "Pick one practice: mindfulness of breath or body scan",
            "Sit for 5 minutes at the same time daily",
            "Return to the breath each time the mind wanders",
            "Add 5 minutes every two weeks until you reach 15–20",
          ],
        }}
      />

      <div className="mt-3 rounded-3xl bg-gradient-to-br from-indigo-900 to-violet-800 p-6 text-white md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-200">Meditation Library</p>
        <h1 className="font-display mt-1 flex items-center gap-2 text-3xl font-black md:text-4xl">
          <Brain className="h-7 w-7 shrink-0" /> Meditation: 7 practices, 6 breathing techniques
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100/90">
          Simple, step-by-step practices from Indian and Buddhist traditions, written for busy people. Start with 5 minutes a day. Meditation can support stress, sleep and focus. It doesn&apos;t replace treatment.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          <a href="#practices" className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25">Practices</a>
          <a href="#breathing" className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25">Breathing</a>
          <a href="#roadmap" className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25">Beginner roadmap</a>
          <Link href="/health/yoga-timer" className="rounded-full bg-white px-3 py-1.5 text-indigo-900">Open the breathing timer →</Link>
        </div>
      </div>

      <div className="mt-4">
        <InfoNote text="If you live with severe depression, psychosis, PTSD or panic attacks, check with your doctor or therapist before starting, and stop any practice that makes you feel worse. In a crisis, call Tele-MANAS on 14416 (free, 24x7)." />
      </div>

      <section id="practices" className="mt-8 scroll-mt-24">
        <h2 className="font-display text-2xl font-black">Practices</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">Tap a practice to see the steps.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {MEDITATION_PRACTICES.map((p) => (
            <details key={p.id} id={p.id} className="group rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
              <summary className="cursor-pointer list-none">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${levelClass[p.level]}`}>{p.level}</span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700 dark:bg-stone-800 dark:text-stone-300">{p.minutes}</span>
                  {p.bestFor.map((b) => (
                    <span key={b} className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">{b}</span>
                  ))}
                </div>
                <h3 className="font-display mt-2 text-lg font-bold">
                  {p.name} <span className="text-sm font-semibold text-stone-500">{p.hindi}</span>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{p.summary}</p>
                <p className="mt-2 text-xs font-bold text-indigo-700 group-open:hidden dark:text-indigo-300">Show steps ↓</p>
              </summary>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
                {p.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
              {p.caution && (
                <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {p.caution}
                </p>
              )}
              <p className="mt-2 text-[11px] text-stone-500">Tradition: {p.origin}</p>
            </details>
          ))}
        </div>
      </section>

      <AdSlot slot="Meditation mid" className="mt-8" />

      <section id="breathing" className="mt-8 scroll-mt-24">
        <h2 className="font-display flex items-center gap-2 text-2xl font-black"><Wind className="h-6 w-6" /> Breathing techniques</h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">Sit upright, on an empty or light stomach. Breathe through the nose unless the technique says otherwise. Stop if you feel dizzy.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BREATHING_TECHNIQUES.map((b) => (
            <article key={b.id} id={b.id} className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
              <h3 className="font-display text-lg font-bold">{b.name}</h3>
              <p className="mt-1 rounded-lg bg-indigo-50 px-2 py-1 font-mono text-xs font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">{b.pattern}</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{b.summary}</p>
              <p className="mt-2 text-xs font-semibold">Good for: {b.bestFor}</p>
              <p className="mt-2 text-xs text-amber-900 dark:text-amber-200"><strong>Safety:</strong> {b.caution}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="roadmap" className="mt-8 scroll-mt-24">
        <h2 className="font-display flex items-center gap-2 text-2xl font-black"><MapIcon className="h-6 w-6" /> Beginner roadmap</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {MEDITATION_ROADMAP.map((r) => (
            <article key={r.phase} className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-300">{r.phase} · {r.duration}</p>
              <h3 className="font-display mt-1 text-lg font-bold">{r.title}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {r.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <p className="mt-8 text-sm">
        Keep going: <Link href="/health/yoga-timer" className="font-bold text-emerald-700 underline">breathing timer</Link> ·{" "}
        <Link href="/health/yoga" className="font-bold text-emerald-700 underline">yoga plans</Link> ·{" "}
        <Link href="/health/mental-wellness" className="font-bold text-emerald-700 underline">mental wellness</Link>
      </p>

      <section className="mt-8 rounded-2xl border border-stone-200 p-5 text-sm dark:border-stone-700">
        <h2 className="font-display text-lg font-bold">Sources</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {MEDITATION_SOURCES.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-stone-500">Research on meditation is still growing, and many studies are small. Status: pending medical review.</p>
      </section>

      <div className="mt-8"><LatestArticles limit={4} /></div>
      <div className="mt-8 space-y-4"><AdSlot slot="Meditation footer" /><DisclaimerBar compact /></div>
    </div>
  );
}
