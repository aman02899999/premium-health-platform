import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXERCISES } from "@/lib/fitness/exercises";

// The two main free tools, as big picture cards: the exercise library (real anatomy body map)
// and Fitness Recipes. Used on the home page and the Health Hub.
const TOOLS = [
  {
    href: "/exercises",
    eyebrow: "Exercise library",
    title: "Train every muscle right",
    text: `${EXERCISES.length} exercises with form steps, tips and mistakes to avoid. Tap a muscle on the body map to start.`,
    cta: "Open the library",
    images: [
      { src: "/anatomy/map-front.webp", w: 467, h: 1165 },
      { src: "/anatomy/map-back.webp", w: 467, h: 1165 },
    ],
  },
  {
    href: "/recipes",
    eyebrow: "Fitness recipes",
    title: "Protein wala khana, made simple",
    text: "300+ recipe cards: veg, egg and non-veg. Hostel, office and desi breakfasts, with time and protein on every card.",
    cta: "Browse recipes",
    images: [
      { src: "/recipes/instant/banana-peanut-dahi-toast.webp", w: 1080, h: 1350 },
      { src: "/recipes/situation/chana-cucumber-dahi-bowl.webp", w: 1080, h: 1350 },
    ],
  },
] as const;

export function FeaturedTools({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {TOOLS.map((t) => (
        <Link key={t.href} href={t.href} className="glass brand-border group flex overflow-hidden rounded-3xl">
          <span className="flex flex-1 flex-col p-6 sm:p-7">
            <span className="text-xs font-bold uppercase tracking-widest text-brand">{t.eyebrow}</span>
            <H className="font-display mt-2 text-2xl leading-tight text-white sm:text-3xl">{t.title}</H>
            <span className="mt-2 flex-1 text-sm text-white/65">{t.text}</span>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">
              {t.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </span>
          {t.href === "/recipes" ? (
            <span className="relative w-[38%] shrink-0 overflow-hidden bg-black/30 sm:w-[40%]">
              <Image src={t.images[0].src} alt="" fill sizes="(max-width: 767px) 38vw, 240px" className="object-cover object-[50%_12%] transition-transform duration-500 group-hover:scale-105" />
            </span>
          ) : (
            <span className="relative flex w-[38%] shrink-0 items-end justify-center gap-1 bg-black/30 p-2 sm:w-[40%]">
              {t.images.map((img) => (
                <Image
                  key={img.src}
                  src={img.src}
                  alt=""
                  width={img.w}
                  height={img.h}
                  sizes="(max-width: 767px) 20vw, 120px"
                  className="h-auto w-1/2 transition-transform duration-500 group-hover:-translate-y-1"
                />
              ))}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
