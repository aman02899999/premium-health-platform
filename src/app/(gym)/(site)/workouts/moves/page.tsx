import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { MOVES, MOVE_GROUPS, moveImage, poseHref, type MoveId } from "@/lib/fitness/moves";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/ui/Section";
import { JsonLd } from "@/components/ui/JsonLd";

const total = MOVE_GROUPS.reduce((n, g) => n + g.ids.length, 0);
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return pageMeta(c, {
    title: "Exercise Move Library: Pictures and Form Cues",
    description: `${total} home, dumbbell, gym, core, mobility and yoga moves, each with a picture of the correct position and a short form cue.`,
    path: "/workouts/moves",
  });
}

function MoveCard({ id }: { id: MoveId }) {
  const m = MOVES[id] as (typeof MOVES)[MoveId] & { guide?: string; pose?: string; yoga?: true };
  const pic = moveImage(id);
  return (
    <li id={id} className="glass flex flex-col overflow-hidden rounded-2xl">
      {pic ? (
        <figure className="relative aspect-[4/3] bg-white">
          <Image src={pic.src} alt={pic.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-contain" />
          {pic.illustration && (
            <figcaption className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/85">AI illustration</figcaption>
          )}
        </figure>
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-black/30 px-3 text-center text-xs text-white/50">Form cue only</div>
      )}
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="text-sm font-semibold text-white">{m.name}</h3>
        <p className="text-xs leading-relaxed text-white/70">{m.cue}</p>
        {(m.guide || m.yoga || m.pose) && (
          <p className="mt-auto pt-1 text-xs">
            {m.guide ? (
              <Link href={`/exercises/${m.guide}`} className="text-brand-soft underline">Full form guide</Link>
            ) : (
              <Link href={poseHref(m)} className="text-brand-soft underline">Open in the yoga library</Link>
            )}
          </p>
        )}
      </div>
    </li>
  );
}

export default function MoveLibraryPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Workouts", path: "/workouts" },
          { name: "Move library", path: "/workouts/moves" },
        ])}
      />
      <PageHero
        eyebrow="Move library"
        title="Every move,"
        highlight="done right"
        intro={`${total} moves from our follow-along workouts. Each one shows the correct position and the one or two cues that matter most.`}
      />
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {MOVE_GROUPS.map((g) => (
            <a key={g.title} href={`#${slug(g.title)}`} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:border-brand hover:text-white">
              {g.title} <span className="text-white/45">{g.ids.length}</span>
            </a>
          ))}
        </nav>
        {MOVE_GROUPS.map((g) => (
          <div key={g.title} id={slug(g.title)} className="scroll-mt-24">
            <h2 className="font-display text-2xl text-white">{g.title}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.ids.map((id) => (
                <MoveCard key={id} id={id} />
              ))}
            </ul>
          </div>
        ))}
        <p className="text-xs leading-relaxed text-white/45">
          Pictures marked &quot;AI illustration&quot; are AI-generated Royal Fitness Club exercise illustrations, not photos of real people or members. Some others are made from{" "}
          <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener noreferrer" className="underline">free-exercise-db</a> (public domain) or credited yoga photos. Put the moves together with a{" "}
          <Link href="/workouts" className="underline">follow-along workout</Link>. If you have a medical condition, are pregnant or are new to exercise after a long break, check with your doctor first.
        </p>
      </section>
    </>
  );
}
