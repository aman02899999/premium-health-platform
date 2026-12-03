import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronRight, Clock } from "lucide-react";
import { getContent } from "@/lib/content/store";
import { MOVES, poseHref } from "@/lib/fitness/moves";
import { CATEGORY_LABEL, KIT_LABEL, ROUTINES, doseLabel, getRoutine, routineMinutes } from "@/lib/fitness/routines";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { MoveDemo, WorkoutPlayer } from "@/components/workouts/WorkoutPlayer";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ROUTINES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const rt = getRoutine((await params).slug);
  if (!rt) return {};
  const c = await getContent();
  return pageMeta(c, {
    title: `${rt.title}: ${routineMinutes(rt)}-Minute Follow-Along Workout`,
    description: `${rt.summary} ${rt.steps.length} moves with demos, a built-in timer and a workout log.`.slice(0, 160),
    path: `/workouts/${rt.slug}`,
  });
}

export default async function RoutinePage({ params }: Props) {
  const rt = getRoutine((await params).slug);
  if (!rt) notFound();
  const related = ROUTINES.filter((r) => r.slug !== rt.slug && r.category === rt.category).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Workouts", path: "/workouts" },
            { name: rt.title, path: `/workouts/${rt.slug}` },
          ]),
        ]}
      />
      <section className="mx-auto max-w-5xl px-4 pb-12 pt-32 sm:px-6 sm:pt-40">
        <nav className="flex items-center gap-1 text-sm text-white/50">
          <Link href="/workouts" className="hover:text-brand">Workouts</Link>
          <ChevronRight className="h-4 w-4" />
          <span>{CATEGORY_LABEL[rt.category]}</span>
        </nav>
        <h1 className="mt-2 font-display text-4xl text-white sm:text-5xl">{rt.title}</h1>
        <p className="mt-2 max-w-2xl text-white/70">{rt.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/75">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><Clock className="h-3 w-3" /> about {routineMinutes(rt)} min</span>
          <span className="rounded-full bg-white/10 px-3 py-1 capitalize">{rt.level}</span>
          <span className="rounded-full bg-white/10 px-3 py-1">{rt.kit.map((k) => KIT_LABEL[k]).join(", ")}</span>
          <span className="rounded-full bg-white/10 px-3 py-1">
            {rt.rounds} round{rt.rounds > 1 ? "s" : ""}
            {rt.rest ? ` · ${rt.rest}s rest between moves` : ""}
          </span>
        </div>

        {rt.caution && (
          <p className="mt-5 flex gap-2 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-100">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-300" /> {rt.caution}
          </p>
        )}

        <div className="mt-6">
          <WorkoutPlayer routine={rt} />
        </div>

        <h2 className="mt-10 font-display text-2xl text-white">The moves</h2>
        <p className="mt-1 text-sm text-white/55">Warm up for 3–5 minutes first (march on the spot, arm circles). Rest longer if you need to; good form matters more than speed.</p>
        <ol className="mt-4 space-y-3">
          {rt.steps.map((st, n) => {
            const m = MOVES[st.move];
            const guide = "guide" in m ? m.guide : undefined;
            return (
              <li key={`${st.move}-${n}`} className="glass flex items-start gap-4 rounded-2xl p-3">
                <MoveDemo id={st.move} size="sm" />
                <div className="flex-1">
                  <p className="font-semibold text-white">
                    {n + 1}. {m.name} <span className="font-normal text-brand">· {doseLabel(st)}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-white/65">{m.cue}</p>
                  {guide && (
                    <Link href={`/exercises/${guide}`} className="mt-1 inline-block text-xs text-sky underline">
                      Full form guide
                    </Link>
                  )}
                  {"yoga" in m && m.yoga === true && (
                    <Link href={poseHref(m)} className="mt-1 inline-block text-xs text-sky underline">
                      Yoga library
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {related.length > 0 && (
          <>
            <h2 className="mt-10 font-display text-2xl text-white">More {CATEGORY_LABEL[rt.category].toLowerCase()} workouts</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/workouts/${r.slug}`} className="glass rounded-2xl p-4 hover:ring-1 hover:ring-brand/60">
                  <p className="font-display text-lg text-white">{r.title}</p>
                  <p className="text-xs text-white/55">~{routineMinutes(r)} min · {r.level}</p>
                </Link>
              ))}
            </div>
          </>
        )}
        <p className="mt-10 text-xs text-white/45">
          Pictures marked &quot;AI illustration&quot; are AI-generated Royal Fitness Club exercise illustrations, not photos of real people or members. Other demos: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer" className="underline">free-exercise-db</a> (public domain). Stop if you feel pain, dizziness or chest discomfort. Check with your doctor before starting if you have a heart, joint or other medical condition, or are pregnant.
        </p>
      </section>
    </>
  );
}
