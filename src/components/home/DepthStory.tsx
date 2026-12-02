import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

// "Scroll through the club": real photos fly forward in 3D while the chapter text changes.
// Pure CSS (scroll-driven animations + one registered custom property, see .depth-story in
// globals.css). No JavaScript and no WebGL, so it costs nothing on budget phones. Browsers without
// scroll-timeline support, and visitors who ask for reduced motion, get the same chapters as a plain
// list of cards instead.

export type DepthChapter = {
  id: string;
  kicker: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  href: string;
  cta: string;
  /** "screen" shows a phone screenshot inside a phone frame instead of a full-bleed photo. */
  kind?: "photo" | "screen";
};

export const DEPTH_CHAPTERS: DepthChapter[] = [
  {
    id: "train",
    kicker: "01 · Train",
    title: "Train on a real strength floor",
    text: "Free weights, machines and cardio in one air-conditioned hall. Coaches watch your form on every set.",
    image: "/gallery/aman-sharma-between-sets.webp",
    alt: "Aman Sharma resting between sets on the Royal Fitness Club strength floor",
    href: "/programs",
    cta: "See programs",
  },
  {
    id: "coach",
    kicker: "02 · Coach",
    title: "Coached by the founder",
    text: "Aman Sharma has run Royal Fitness Club since 2019 and still coaches on the floor, morning and evening.",
    image: "/gallery/aman-sharma-front-pose.webp",
    alt: "Aman Sharma, founder and head coach, on the gym floor in Sector 93 Noida",
    href: "/about",
    cta: "Meet the team",
  },
  {
    id: "track",
    kicker: "03 · Track",
    title: "Log food and workouts in our app",
    text: "Members get the free Royal Fitness app: food log, workout plan, progress and rest timers.",
    image: "/app/screen-food.webp",
    alt: "The food log screen of the Royal Fitness members app",
    href: "/app",
    cta: "Get the app",
    kind: "screen",
  },
  {
    id: "join",
    kicker: "04 · Join",
    title: "Your first workout is free",
    text: "Come in, train once, then pick a plan. Join online in two minutes or just walk in.",
    image: "/gallery/aman-sharma-back-flex.webp",
    alt: "Aman Sharma flexing his back at Royal Fitness Club",
    href: "/contact#trial",
    cta: "Book free trial",
  },
];

const PHOTO_SIZES = "(min-width: 1024px) 34vw, 78vw";
const SCREEN_SIZES = "(min-width: 1024px) 260px, 52vw";

export function DepthStory({ chapters = DEPTH_CHAPTERS }: { chapters?: DepthChapter[] }) {
  const n = chapters.length;
  return (
    <section aria-labelledby="depth-story-title" className="depth-story" style={{ ["--n" as string]: n }}>
      <div className="depth-sticky">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <p className="depth-eyebrow mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand">
            <span className="h-px w-8 bg-brand/60" /> Inside the club <span className="h-px w-8 bg-brand/60" />
          </p>
          <h2 id="depth-story-title" className="font-display text-3xl leading-[1.05] text-white sm:text-5xl">
            Scroll through <span className="text-brand-gradient">Royal Fitness</span>
          </h2>

          <div className="depth-body">
            {/* The 3D stage: one card per chapter, pushed back in depth by its index. */}
            <div className="depth-stage" aria-hidden>
              <span className="depth-ring depth-ring-a" />
              <span className="depth-ring depth-ring-b" />
              <span className="depth-num">93</span>
              {chapters.map((ch, i) => (
                <figure key={ch.id} className={`depth-card ${ch.kind === "screen" ? "depth-card-screen" : ""}`} style={{ ["--i" as string]: i }}>
                  <Image src={ch.image} alt="" fill sizes={ch.kind === "screen" ? SCREEN_SIZES : PHOTO_SIZES} />
                </figure>
              ))}
            </div>

            {/* The chapters. Shown one at a time on the 3D stage, or as a plain list without motion. */}
            <ol className="depth-chapters">
              {chapters.map((ch, i) => (
                  <li key={ch.id} className="depth-chapter" style={{ ["--i" as string]: i }}>
                    <div className={`depth-chapter-media ${ch.kind === "screen" ? "depth-card-screen" : ""}`}>
                      <Image src={ch.image} alt={ch.alt} fill sizes={ch.kind === "screen" ? SCREEN_SIZES : PHOTO_SIZES} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">{ch.kicker}</p>
                      <h3 className="mt-2 font-display text-2xl leading-tight text-white sm:text-4xl">{ch.title}</h3>
                      <p className="mt-2 max-w-md text-[15px] text-white/75 sm:text-lg">{ch.text}</p>
                      <Link href={ch.href} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-semibold text-white hover:border-brand">
                        {ch.cta} <ArrowRight className="h-4 w-4 text-brand" />
                      </Link>
                    </div>
                  </li>
              ))}
            </ol>
          </div>

          <div className="depth-rail" aria-hidden>
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
