import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { FLEXIBILITY_TIPS, FORM_TIPS, ROUTINES } from "@/lib/fitness/routines";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { PageHero } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";
import { RoutineBrowser } from "@/components/workouts/RoutineBrowser";
import { WorkoutLogPanel } from "@/components/workouts/WorkoutLogPanel";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Follow-Along Home & Gym Workouts with Moving Demos",
    description: `${ROUTINES.length} free follow-along workouts: home, dumbbell, gym, core, mobility and yoga. Moving demos, a built-in timer and a workout log with streaks.`,
    path: "/workouts",
  });
}

export default function WorkoutsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Health Hub", path: "/health-hub" }, { name: "Workouts", path: "/workouts" }]),
          { "@context": "https://schema.org", "@type": "ItemList", itemListElement: ROUTINES.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/workouts/${r.slug}`), name: r.title })) },
        ]}
      />
      <PageHero
        eyebrow="Follow-along workouts"
        title="Press start and"
        highlight="train with us"
        intro="Pick a workout, press Start, and follow the moving demo. The timer counts you through every move and rest. When you finish, log it and keep your streak going."
      />
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <WorkoutLogPanel />
        <RoutineBrowser />
        <Link href="/workouts/moves" className="glass flex items-center justify-between gap-4 rounded-3xl p-6 hover:border-white/30">
          <span>
            <span className="block font-display text-xl text-white">Move library</span>
            <span className="mt-1 block text-sm text-white/70">Every move from these workouts with a picture of the correct position and a form cue.</span>
          </span>
          <span aria-hidden className="text-2xl text-white/60">→</span>
        </Link>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-xl text-white">Form tips</h2>
            <ul className="mt-3 space-y-3 text-sm text-white/75">
              {FORM_TIPS.map((t) => (
                <li key={t.title}>
                  <strong className="text-white">{t.title}:</strong> {t.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-3xl p-6">
            <h2 className="font-display text-xl text-white">Getting more flexible</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/75">
              {FLEXIBILITY_TIPS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-white/45">
          Pictures marked &quot;AI illustration&quot; are AI-generated Royal Fitness Club exercise illustrations, not photos of real people or members. The other demos are made from the photos in{" "}
          <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer" className="underline">free-exercise-db</a>{" "}
          (public domain). Moves without a demo show a written form cue. Want a plan built for you? Try the{" "}
          <Link href="/workout-planner" className="underline">workout planner</Link> or browse the{" "}
          <Link href="/exercises" className="underline">exercise library</Link>. If you have a medical condition, are pregnant or are new to exercise after a long break, check with your doctor first.
        </p>
      </section>
    </>
  );
}
