"use client";

/* eslint-disable @next/next/no-img-element -- animated WebP demos must not be re-encoded by the image optimiser */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from "lucide-react";
import { MOVES, moveImage, poseHref, type Move, type MoveId } from "@/lib/fitness/moves";
import { doseLabel, routineMinutes, type Routine, type Step } from "@/lib/fitness/routines";
import { addLog, localDate, mergeLogs, type Effort, type WorkoutLogEntry } from "@/lib/fitness/workout-log";
import { useStored } from "@/components/hub/useStored";

type Item =
  | { kind: "work"; step: Step; round: number; side?: 1 | 2; secs?: number }
  | { kind: "rest"; secs: number; round: number; label: string };

/** Turns a routine into the exact sequence the player walks through. */
export function buildQueue(rt: Routine): Item[] {
  const q: Item[] = [];
  for (let round = 1; round <= rt.rounds; round++) {
    rt.steps.forEach((step, i) => {
      if (step.sec && step.perSide) {
        q.push({ kind: "work", step, round, side: 1, secs: step.sec });
        q.push({ kind: "rest", secs: 5, round, label: "Switch sides" });
        q.push({ kind: "work", step, round, side: 2, secs: step.sec });
      } else {
        q.push({ kind: "work", step, round, secs: step.sec });
      }
      const last = i === rt.steps.length - 1;
      if (!last && rt.rest > 0) q.push({ kind: "rest", secs: rt.rest, round, label: "Rest" });
      if (last && round < rt.rounds && rt.roundRest > 0) q.push({ kind: "rest", secs: rt.roundRest, round, label: `Round ${round} done. Rest` });
    });
  }
  return q;
}

function beep(freq = 880, ms = 160) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + ms / 1000);
    osc.onended = () => ctx.close();
  } catch {
    /* audio blocked */
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export function MoveDemo({ id, size = "lg" }: { id: MoveId; size?: "sm" | "lg" }) {
  const move = MOVES[id];
  const pic = moveImage(id);
  const box = size === "lg" ? "aspect-[4/3] w-full rounded-2xl" : "h-16 w-20 shrink-0 rounded-xl";
  if (pic) {
    const img = <img src={pic.src} alt={pic.alt} className={`${box} bg-black/40 object-cover`} loading={size === "lg" ? "eager" : "lazy"} />;
    if (size !== "lg" || !pic.illustration) return img;
    return (
      <figure className="relative">
        {img}
        <figcaption className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white/85">AI illustration</figcaption>
      </figure>
    );
  }
  return (
    <div className={`${box} flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-navy to-black/60 p-2 text-center`}>
      <span className={size === "lg" ? "font-display text-2xl text-white" : "text-[10px] font-semibold leading-tight text-white/80"}>{move.name}</span>
      {size === "lg" && ("yoga" in move && move.yoga ? <span className="text-xs text-white/60">Yoga pose: follow the cue below</span> : <span className="text-xs text-white/60">Follow the form cue below</span>)}
    </div>
  );
}

export function WorkoutPlayer({ routine }: { routine: Routine }) {
  const queue = useMemo(() => buildQueue(routine), [routine]);
  const [phase, setPhase] = useState<"ready" | "running" | "done">("ready");
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedMin, setElapsedMin] = useState(0);
  const [saved, setSaved] = useState<Effort | null>(null);
  const [log, setLog] = useStored<WorkoutLogEntry[]>("rfc-workout-log", [], mergeLogs);
  const wake = useRef<{ release: () => Promise<void> } | null>(null);
  const item = queue[i];

  const go = useCallback(
    (next: number) => {
      if (next >= queue.length) {
        setPhase("done");
        setElapsedMin(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
        if (sound) beep(520, 600);
        wake.current?.release().catch(() => {});
        return;
      }
      const it = queue[Math.max(0, next)];
      setI(Math.max(0, next));
      setLeft(it.kind === "rest" ? it.secs : (it.secs ?? 0));
    },
    [queue, sound, startedAt],
  );

  const start = async () => {
    setPhase("running");
    setPaused(false);
    setSaved(null);
    setStartedAt(Date.now());
    setI(0);
    setLeft(queue[0].kind === "rest" ? queue[0].secs : (queue[0].secs ?? 0));
    if (sound) beep(988, 200);
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
      wake.current = (await nav.wakeLock?.request("screen")) ?? null;
    } catch {
      /* not supported */
    }
  };

  // Count down timed moves and rests. Rep-based moves wait for the "Done" tap.
  const timed = phase === "running" && !paused && item && (item.kind === "rest" || Boolean(item.secs));
  const live = useRef({ left, i, go, sound, rest: item?.kind === "rest" });
  useEffect(() => {
    live.current = { left, i, go, sound, rest: item?.kind === "rest" };
  });
  useEffect(() => {
    if (!timed) return;
    const id = setInterval(() => {
      const now = live.current;
      const next = now.left - 1;
      if (next <= 0) {
        if (now.sound) beep(now.rest ? 988 : 660, 250);
        now.go(now.i + 1);
      } else {
        if (next <= 3 && now.sound) beep(740, 80);
        setLeft(next);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [timed, i]);

  useEffect(() => () => void wake.current?.release().catch(() => {}), []);

  const save = (effort: Effort) => {
    const now = new Date();
    setLog(addLog(log, { id: `${now.toISOString()}-${routine.slug}`, date: localDate(now), slug: routine.slug, title: routine.title, minutes: elapsedMin, rounds: routine.rounds, effort }));
    setSaved(effort);
  };

  if (phase === "ready") {
    return (
      <div className="glass brand-border rounded-3xl p-6 text-center">
        <p className="text-sm text-white/60">
          {routine.steps.length} moves · {routine.rounds} round{routine.rounds > 1 ? "s" : ""} · about {routineMinutes(routine)} min
        </p>
        <button type="button" onClick={start} className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-8 py-4 font-display text-xl text-black hover:brightness-110">
          <Play className="h-6 w-6" /> Start workout
        </button>
        <p className="mt-3 text-xs text-white/50">Timed moves count down on their own. For reps, tap “Done” when you finish. Keep your phone where you can see it.</p>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="glass brand-border rounded-3xl p-6 text-center">
        <Check className="mx-auto h-12 w-12 text-brand" />
        <p className="mt-2 font-display text-3xl text-white">Workout done</p>
        <p className="text-white/60">
          {routine.title} · {elapsedMin} min
        </p>
        {saved ? (
          <div className="mt-5 space-y-2">
            <p className="text-sm text-emerald-300">Saved to your workout log.</p>
            <Link href="/workouts#my-log" className="inline-block text-sm font-semibold text-sky underline">
              See your log and streak
            </Link>
            <p className="text-xs text-white/50">
              Not signed in? It&apos;s saved on this phone. <Link href={`/account?next=/workouts/${routine.slug}`} className="underline">Sign in</Link> to keep it on every device.
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <p className="text-sm text-white/75">How did it feel? Tap to save it to your log.</p>
            <div className="mt-3 flex justify-center gap-2">
              {(["easy", "good", "hard"] as const).map((e) => (
                <button key={e} type="button" onClick={() => save(e)} className="rounded-full bg-white/10 px-5 py-2 font-semibold capitalize text-white hover:bg-brand hover:text-black">
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}
        <button type="button" onClick={() => setPhase("ready")} className="mt-6 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
          <RotateCcw className="h-4 w-4" /> Do it again
        </button>
      </div>
    );
  }

  const nextWork = queue.slice(i + 1).find((q) => q.kind === "work") as Extract<Item, { kind: "work" }> | undefined;
  const showMove = item.kind === "work" ? item.step.move : (nextWork?.step.move ?? null);
  const move = showMove ? MOVES[showMove] : null;
  const progress = (i / queue.length) * 100;
  const isRest = item.kind === "rest";

  return (
    <div className="glass brand-border overflow-hidden rounded-3xl" aria-live="polite">
      <div className="h-1.5 bg-white/10">
        <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="grid gap-5 p-5 md:grid-cols-2">
        <div>{showMove && <MoveDemo id={showMove} />}</div>
        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/50">
            Round {item.round} of {routine.rounds}
            {item.kind === "work" && item.side ? ` · side ${item.side}` : ""}
          </p>
          {isRest ? (
            <>
              <p className="mt-1 font-display text-3xl text-emerald-300">{item.label}</p>
              {move && <p className="mt-1 text-white/70">Next: {move.name}{nextWork ? ` · ${doseLabel(nextWork.step)}` : ""}</p>}
            </>
          ) : (
            <>
              <p className="mt-1 font-display text-3xl text-white">{move?.name}</p>
              <p className="text-lg font-semibold text-brand">{item.secs ? `${item.secs} sec` : doseLabel(item.step)}</p>
            </>
          )}
          {move && <p className="mt-3 text-sm leading-relaxed text-white/75">{move.cue}</p>}
          {move && "yoga" in move && move.yoga === true && (
            <Link href={poseHref(move as Move)} className="mt-2 text-xs text-sky underline">
              See this pose in the yoga library
            </Link>
          )}

          <div className="mt-auto pt-5">
            {isRest || item.secs ? (
              <p className={`font-display text-6xl tabular-nums ${isRest ? "text-emerald-300" : "text-white"}`}>{fmt(left)}</p>
            ) : (
              <button type="button" onClick={() => go(i + 1)} className="w-full rounded-2xl bg-brand py-4 font-display text-2xl text-black hover:brightness-110">
                Done
              </button>
            )}
            <div className="mt-4 flex items-center gap-2">
              <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous" className="rounded-full bg-white/10 p-3 text-white disabled:opacity-30">
                <ChevronLeft className="h-5 w-5" />
              </button>
              {(isRest || item.secs) && (
                <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume" : "Pause"} className="rounded-full bg-white/10 p-3 text-white">
                  {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                </button>
              )}
              <button type="button" onClick={() => go(i + 1)} aria-label={isRest ? "Skip rest" : "Skip"} className="rounded-full bg-white/10 p-3 text-white">
                {isRest ? <SkipForward className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
              <button type="button" onClick={() => setSound((v) => !v)} aria-label={sound ? "Sound off" : "Sound on"} className="ml-auto rounded-full bg-white/10 p-3 text-white">
                {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
              <button type="button" onClick={() => go(queue.length)} className="rounded-full bg-white/10 px-4 py-3 text-sm text-white/80">
                Finish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
