"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

// "Built piece by piece": a 3D dumbbell in the logo colours turns, splits into its parts and snaps
// back together as you scroll, while the chapter text changes beside it.
//
// The dumbbell is a set of pre-rendered frames (public/scroll/dumbbell, made by
// scripts/scroll-frames/render-dumbbell.cjs), drawn to a canvas by scroll position. No WebGL runs
// on the visitor's phone, and nothing loads until the section is about a screen away, so the
// page's first paint is untouched. With reduced motion the section is a plain list beside one still.

export const FRAME_COUNT = 40;
const frameUrl = (size: number, i: number) => `/scroll/dumbbell/${size}/${String(i).padStart(2, "0")}.webp`;

export type StoryChapter = { id: string; kicker: string; title: string; text: string; href: string; cta: string };

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "train",
    kicker: "01 · Train",
    title: "Lift on a real strength floor",
    text: "Free weights, machines and cardio in one air-conditioned hall on Gejha Main Road.",
    href: "/programs",
    cta: "See programs",
  },
  {
    id: "coach",
    kicker: "02 · Coach",
    title: "Form fixed on every set",
    text: "Founder Aman Sharma has coached on this floor since 2019. Nobody trains on guesswork.",
    href: "/about",
    cta: "Meet the coaches",
  },
  {
    id: "fuel",
    kicker: "03 · Fuel",
    title: "Diet that fits ghar ka khana",
    text: "Indian veg and non-veg meal plans built around the food you already eat.",
    href: "/diet-plans",
    cta: "See diet plans",
  },
  {
    id: "join",
    kicker: "04 · Join",
    title: "Your first workout is free",
    text: "Walk in, train once, then pick a plan. Or join online in two minutes.",
    href: "/contact#trial",
    cta: "Book free trial",
  },
];

/** Section progress 0 → 1 while it is pinned: 0 when its top meets the screen top, 1 when its bottom meets the screen bottom. */
export function pinnedProgress(top: number, height: number, viewport: number): number {
  const range = height - viewport;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, -top / range));
}

/** Nearest frame index already loaded, searching outwards from the wanted one. */
export function nearestLoaded(want: number, loaded: ArrayLike<boolean>): number {
  for (let d = 0; d < loaded.length; d++) {
    if (loaded[want - d]) return want - d;
    if (loaded[want + d]) return want + d;
  }
  return -1;
}

export function DumbbellStory({ chapters = STORY_CHAPTERS }: { chapters?: StoryChapter[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const images: HTMLImageElement[] = [];
    const loaded = new Array<boolean>(FRAME_COUNT).fill(false);
    let size = 540;
    let drawn = -1;
    let raf = 0;
    let started = false;

    const draw = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const p = pinnedProgress(rect.top, rect.height, window.innerHeight);
      section.style.setProperty("--p", p.toFixed(4));
      const i = nearestLoaded(Math.round(p * (FRAME_COUNT - 1)), loaded);
      if (i < 0 || i === drawn) return;
      drawn = i;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(images[i], 0, 0, canvas.width, canvas.height);
      section.dataset.live = "1";
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (started) return;
      started = true;
      // Phones get the 540 px frames; big or high-density canvases the 960 px ones.
      size = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 600 ? 960 : 540;
      canvas.width = canvas.height = size;
      // Every 4th frame first so the motion works straight away, then the in-betweens.
      const order = [...Array(FRAME_COUNT).keys()].sort((a, b) => (a % 4 === 0 ? 0 : 1) - (b % 4 === 0 ? 0 : 1) || a - b);
      for (const i of order) {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          loaded[i] = true;
          drawn = -1;
          schedule();
        };
        img.src = frameUrl(size, i);
        images[i] = img;
      }
    };

    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(), { rootMargin: "100% 0px" });
    io.observe(section);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="db-story-title" className="db-story" style={{ ["--n" as string]: chapters.length }}>
      <div className="db-sticky">
        <div className="db-glow" aria-hidden />
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="db-grid">
            <div className="db-stage" aria-hidden>
              <span className="db-word">ROYAL</span>
              {/* The first frame as a plain image until the canvas takes over. */}
              <Image className="db-poster" src={frameUrl(540, 0)} alt="" width={540} height={540} unoptimized />
              <canvas ref={canvasRef} className="db-canvas" width={540} height={540} />
            </div>

            <div className="db-copy">
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-brand">
                <span className="h-px w-8 bg-brand/60" /> How we build you
              </p>
              <h2 id="db-story-title" className="font-display text-3xl leading-[1.05] text-white sm:text-5xl">
                Built <span className="text-brand-gradient">piece by piece</span>
              </h2>
              <ol className="db-chapters">
                {chapters.map((ch, i) => (
                  <li key={ch.id} className="db-chapter" style={{ ["--i" as string]: i }}>
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">{ch.kicker}</p>
                    <h3 className="mt-2 font-display text-2xl leading-tight text-white sm:text-4xl">{ch.title}</h3>
                    <p className="mt-2 max-w-md text-[15px] text-white/75 sm:text-lg">{ch.text}</p>
                    <Link href={ch.href} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-semibold text-white hover:border-brand">
                      {ch.cta} <ArrowRight className="h-4 w-4 text-brand" />
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="db-rail" aria-hidden>
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
