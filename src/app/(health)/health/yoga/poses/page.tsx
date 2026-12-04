import { ldJson } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { Flower2 } from "lucide-react";
import { Breadcrumbs, InfoNote, DisclaimerBar } from "@/health/components/ui";
import { itemListJsonLd } from "@/health/lib/seo";
import { SITE } from "@/health/lib/site";
import { YOGA_POSES, YOGA_POSE_SOURCES } from "@/health/data/yoga-poses";
import { poseMedia } from "@/health/data/yoga-pose-media";
import { PoseBrowser } from "@/health/components/yoga/PoseBrowser";

const url = "/health/yoga/poses";
const absoluteUrl = `${SITE.url}${url}`;
const title = `Yoga Pose Library: ${YOGA_POSES.length} Asanas, Step by Step`;
const description = `${YOGA_POSES.length} yoga asanas with Sanskrit and English names, steps, an easier option and safety notes for each. Photos and demos for beginners in India.`;
const ogImage = `${SITE.url}/health/api/og?title=${encodeURIComponent("Yoga Pose Library")}&category=${encodeURIComponent("Yoga India")}&type=tool`;

export const metadata: Metadata = {
  title: title.slice(0, 60),
  description: description.slice(0, 155),
  alternates: { canonical: url, languages: { "en-IN": absoluteUrl, en: absoluteUrl, "x-default": absoluteUrl } },
  openGraph: { title, description, url: absoluteUrl, type: "website", images: [{ url: ogImage, width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage] },
};

export default function YogaPosesPage() {
  const cards = YOGA_POSES.map(({ slug, name, english, category, level, hold }) => ({ slug, name, english, category, level, hold }));
  const pictured = YOGA_POSES.filter((p) => poseMedia(p.slug)).length;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs schema items={[{ label: "Home", href: "/health" }, { label: "Yoga & Fitness", href: "/health/yoga" }, { label: "Pose library" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ldJson(itemListJsonLd(YOGA_POSES.map((p) => ({ name: `${p.english} (${p.name})`, path: `${url}/${p.slug}` })))) }}
      />

      <div className="mt-3 rounded-3xl bg-gradient-to-br from-emerald-800 to-teal-700 p-6 text-white md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-200">Yoga pose library</p>
        <h1 className="font-display mt-1 flex items-center gap-2 text-3xl font-black md:text-4xl">
          <Flower2 className="h-7 w-7 shrink-0" /> {YOGA_POSES.length} yoga poses, step by step
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50/90">
          Each pose has its Sanskrit and English name, simple steps, an easier option and a safety note. {pictured} poses have an illustration, a photo or a moving demo so you can check your shape. Start with the beginner poses and never push into pain.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          <Link href="/workouts/everyday-yoga" className="rounded-full bg-white px-3 py-1.5 text-emerald-900">Follow a yoga flow with a timer →</Link>
          <Link href="/health/yoga-timer" className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25">Breathing timer</Link>
          <Link href="/health/meditation" className="rounded-full bg-white/15 px-3 py-1.5 hover:bg-white/25">Meditation library</Link>
        </div>
      </div>

      <div className="mt-4">
        <InfoNote text="Check with your doctor first if you are pregnant, have high blood pressure, glaucoma, a recent injury or surgery, or a heart, neck or back condition. Inversions and deep backbends are best learned with a qualified teacher." />
      </div>

      <section className="mt-6" aria-label="Poses">
        <PoseBrowser poses={cards} />
      </section>

      <section className="mt-10 rounded-2xl border border-stone-200 p-5 text-sm dark:border-stone-700">
        <h2 className="font-display text-lg font-bold">Sources and photo credits</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {YOGA_POSE_SOURCES.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-stone-500">
          Pictures marked &quot;AI illustration&quot; are AI-generated Royal Fitness Club pose illustrations, not photos of real people or members. Photos are Creative Commons images found through Openverse, credited on each pose page. Demos come from free-exercise-db (public domain). Some demos show a close stretch rather than the exact pose, and the pose page says so. Status: pending medical review.
        </p>
      </section>

      <div className="mt-8"><DisclaimerBar compact /></div>
    </div>
  );
}
