import { ldJson } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Feather, Timer } from "lucide-react";
import { Breadcrumbs, DisclaimerBar, DoctorBox } from "@/health/components/ui";
import { articleJsonLd } from "@/health/lib/seo";
import { NOT_REVIEWED } from "@/health/lib/review";
import { POSE_CATEGORY_LABEL, POSE_LEVEL_LABEL, YOGA_POSES, YOGA_POSE_SOURCES, getPose } from "@/health/data/yoga-poses";
import { poseMedia } from "@/health/data/yoga-pose-media";
import { PosePicture } from "@/health/components/yoga/PosePicture";
import { ROUTINES } from "@/lib/fitness/routines";
import { MOVES } from "@/lib/fitness/moves";

export function generateStaticParams() {
  return YOGA_POSES.map((p) => ({ slug: p.slug }));
}

// Fixed slug set: anything else is a real 404, not a soft one.
export const dynamicParams = false;

function describe(p: NonNullable<ReturnType<typeof getPose>>) {
  return `How to do ${p.english} (${p.name}): ${p.steps.length} steps, an easier option and safety notes. ${POSE_LEVEL_LABEL[p.level]} pose, hold ${p.hold}.`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPose(slug);
  if (!p) return { title: "Pose not found" };
  const media = poseMedia(slug);
  return {
    title: `${p.english} (${p.name}): Steps & Safety`.slice(0, 60),
    description: describe(p).slice(0, 155),
    alternates: { canonical: `/health/yoga/poses/${slug}` },
    openGraph: media?.kind === "photo" ? { images: [{ url: media.src, alt: media.alt }] } : undefined,
  };
}

export default async function PosePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPose(slug);
  if (!p) notFound();
  const media = poseMedia(slug);

  // Workouts that use this pose (via a yoga move that points here).
  const moveIds = Object.entries(MOVES)
    .filter(([, m]) => "pose" in m && m.pose === slug)
    .map(([id]) => id);
  const flows = ROUTINES.filter((r) => r.steps.some((s) => moveIds.includes(s.move))).slice(0, 4);
  const similar = YOGA_POSES.filter((o) => o.slug !== slug && o.category === p.category).slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Breadcrumbs
        schema
        items={[{ label: "Home", href: "/health" }, { label: "Yoga & Fitness", href: "/health/yoga" }, { label: "Pose library", href: "/health/yoga/poses" }, { label: p.english }]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: ldJson(
            articleJsonLd({ title: `${p.english} (${p.name})`, description: describe(p), slug: `/health/yoga/poses/${slug}`, category: "Yoga", image: media?.kind === "photo" ? media.src : undefined }),
          ),
        }}
      />

      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <PosePicture media={media} name={p.english} />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">{POSE_CATEGORY_LABEL[p.category]} pose</p>
          <h1 className="font-display mt-1 text-3xl font-black md:text-4xl">{p.english}</h1>
          <p className="mt-1 text-lg text-stone-600 dark:text-stone-300">
            {p.name} · <span lang="hi">{p.devanagari}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">{POSE_LEVEL_LABEL[p.level]}</span>
            <span className="flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-stone-700 dark:bg-stone-800 dark:text-stone-200"><Timer className="h-3.5 w-3.5" /> {p.hold}</span>
          </div>
          <h2 className="font-display mt-5 text-lg font-bold">What it works</h2>
          <ul className="mt-2 space-y-1.5 text-[15px]">
            {p.works.map((w) => (
              <li key={w} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-700" />{w}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-stone-500">{NOT_REVIEWED}. Education only, not treatment.</p>
        </div>
      </div>

      <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
        <h2 className="font-display text-xl font-bold">How to do it</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">
          {p.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="mt-4 flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
          <Feather className="mt-0.5 h-4 w-4 shrink-0" /> <span><strong>Easier option:</strong> {p.easier}</span>
        </p>
        <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span><strong>Safety:</strong> {p.caution}</span>
        </p>
      </section>

      <div className="mt-6">
        <DoctorBox
          points={[
            "Stop and get medical help for chest pain, fainting, severe breathlessness, or sudden sharp pain.",
            "See a doctor or physiotherapist before yoga if you have a recent injury or surgery, a disc problem, glaucoma, uncontrolled blood pressure, or are pregnant.",
            "Pain that lasts more than a day or two after practice is a reason to get checked.",
          ]}
        />
      </div>

      {flows.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Practise it in a follow-along flow</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {flows.map((r) => (
              <li key={r.slug}>
                <Link href={`/workouts/${r.slug}`} className="block rounded-2xl border border-stone-200 p-4 hover:border-emerald-500 dark:border-stone-700">
                  <p className="font-bold">{r.title}</p>
                  <p className="text-sm text-stone-600 dark:text-stone-300">{r.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">More {POSE_CATEGORY_LABEL[p.category].toLowerCase()} poses</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {similar.map((o) => (
              <li key={o.slug}>
                <Link href={`/health/yoga/poses/${o.slug}`} className="inline-block rounded-full bg-stone-100 px-3 py-1.5 text-sm font-semibold hover:bg-emerald-100 dark:bg-stone-800">
                  {o.english}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm"><Link href="/health/yoga/poses" className="font-bold text-emerald-700 underline">All {YOGA_POSES.length} poses →</Link></p>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-stone-200 p-5 text-sm dark:border-stone-700">
        <h2 className="font-display text-lg font-bold">Sources</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {YOGA_POSE_SOURCES.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.label}</a></li>
          ))}
        </ul>
      </section>

      <div className="mt-8"><DisclaimerBar compact /></div>
    </div>
  );
}
