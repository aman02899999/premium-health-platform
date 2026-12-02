// Follow-along workouts for /workouts.
//
// Written by us from a set of workout charts the owner shared (Dec 2026). The charts themselves
// are not published (third-party art and branding). While rewriting we fixed their mistakes:
// a plank is held for time, never "30 reps"; no title promises fat loss from one body part
// ("flat belly", "arm fat", "inner thigh sculpt"), because spot reduction doesn't work; and a
// barbell workout is never labelled "no equipment".
import { MOVES, type MoveId } from "./moves";

export type RoutineCategory = "full-body" | "cardio" | "core" | "lower-body" | "upper-body" | "mobility" | "yoga";
export type RoutineLevel = "beginner" | "intermediate" | "advanced";
export type Kit = "none" | "chair" | "dumbbells" | "band" | "bar" | "gym";

export type Step = { move: MoveId; reps?: number; sec?: number; perSide?: boolean };

export type Routine = {
  slug: string;
  title: string;
  summary: string;
  category: RoutineCategory;
  level: RoutineLevel;
  kit: Kit[];
  /** How many times to go through the list. */
  rounds: number;
  /** Rest after each move, in seconds (0 = go straight to the next one). */
  rest: number;
  /** Rest between rounds, in seconds. */
  roundRest: number;
  steps: Step[];
  caution?: string;
};

const r = (move: MoveId, reps: number, perSide = false): Step => ({ move, reps, ...(perSide ? { perSide } : {}) });
const s = (move: MoveId, sec: number, perSide = false): Step => ({ move, sec, ...(perSide ? { perSide } : {}) });

export const CATEGORY_LABEL: Record<RoutineCategory, string> = {
  "full-body": "Full body",
  cardio: "Cardio & HIIT",
  core: "Core",
  "lower-body": "Legs & glutes",
  "upper-body": "Arms & upper body",
  mobility: "Mobility & recovery",
  yoga: "Yoga flows",
};

export const KIT_LABEL: Record<Kit, string> = {
  none: "No equipment",
  chair: "Chair or step",
  dumbbells: "Dumbbells or water bottles",
  band: "Resistance band",
  bar: "Pull-up bar",
  gym: "Gym",
};

const JOINT_NOTE = "Stop if you feel sharp pain. If you have a joint problem or are recovering from an injury, check with a doctor or physiotherapist first.";

export const ROUTINES: Routine[] = [
  // ── Full body ───────────────────────────────────────────────────────
  {
    slug: "complete-home-routine",
    title: "Complete home routine",
    summary: "Nine moves that cover legs, chest, core and cardio. A good default for busy days.",
    category: "full-body", level: "beginner", kit: ["none"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("jumping-jack", 20), r("squat", 15), r("mountain-climber", 20), r("push-up", 10), r("glute-bridge", 15), r("bird-dog", 10, true), r("bicycle-crunch", 20), r("high-knees", 20), s("plank", 30)],
  },
  {
    slug: "full-body-beginner",
    title: "Full-body beginner",
    summary: "Twelve simple moves for your first weeks. Knee push-ups and a knee plank keep it doable.",
    category: "full-body", level: "beginner", kit: ["none"], rounds: 2, rest: 20, roundRest: 60,
    steps: [r("squat", 12), r("knee-push-up", 10), r("lunge", 8, true), r("mountain-climber", 16), r("glute-bridge", 12), r("bird-dog", 8, true), s("knee-plank", 20), r("superman", 10), r("arm-raise", 10), r("high-knee-march", 20), r("toe-touch", 10), r("torso-twist", 16)],
  },
  {
    slug: "quick-morning-full-body",
    title: "Quick morning full body",
    summary: "Nine moves to wake the whole body up before work.",
    category: "full-body", level: "beginner", kit: ["none"], rounds: 2, rest: 15, roundRest: 45,
    steps: [r("high-knee-march", 20), r("squat", 15), r("jumping-jack", 30), r("push-up", 10), r("mountain-climber", 20), r("reverse-lunge", 10, true), r("plank-shoulder-tap", 16), r("glute-bridge", 15), s("plank", 30)],
  },
  {
    slug: "full-body-15",
    title: "15-minute full body",
    summary: "Cardio, legs, arms and core in about a quarter of an hour.",
    category: "full-body", level: "intermediate", kit: ["chair"], rounds: 1, rest: 15, roundRest: 0,
    steps: [s("high-knees", 30), s("jumping-jack", 30), r("lunge", 12, true), r("squat", 15), r("chair-dip", 12), s("mountain-climber", 30), r("torso-twist", 20), r("glute-bridge", 20), r("bicycle-crunch", 20), s("plank", 30), r("push-up", 12), r("leg-raise", 12)],
  },
  {
    slug: "bodyweight-15",
    title: "15-minute bodyweight circuit",
    summary: "Fifteen moves, 30–45 seconds each, no kit except a chair for dips.",
    category: "full-body", level: "intermediate", kit: ["chair"], rounds: 1, rest: 10, roundRest: 0,
    steps: [s("jumping-jack", 45), s("squat", 45), s("lunge", 45), s("high-knees", 45), s("plank", 30), s("push-up", 45), s("glute-bridge", 45), s("mountain-climber", 45), s("side-plank", 30, true), s("chair-dip", 45), s("front-leg-raise", 45), s("bicycle-crunch", 45), s("reverse-crunch", 45), s("heel-touch", 45), s("leg-raise", 30)],
  },
  {
    slug: "compound-circuit",
    title: "Full-body compound circuit",
    summary: "Big multi-joint moves for strength and stamina. Light dumbbells for the squat to press.",
    category: "full-body", level: "intermediate", kit: ["chair", "dumbbells"], rounds: 2, rest: 15, roundRest: 60,
    steps: [s("mountain-climber", 45), s("jumping-jack", 45), r("push-up", 12), r("glute-bridge", 15), r("chair-dip", 12), r("single-leg-deadlift", 12, true), s("side-plank", 30, true), s("standing-knee-drive", 30), r("squat-to-press", 12), r("reverse-lunge", 12, true), s("torso-twist", 45), r("side-leg-raise", 15, true)],
  },
  {
    slug: "home-30",
    title: "30-minute home workout",
    summary: "Sixteen moves across legs, core, arms and cardio. Go through twice for the full 30 minutes.",
    category: "full-body", level: "intermediate", kit: ["chair"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("squat", 15), r("lunge", 12, true), r("glute-bridge", 15), r("side-leg-raise", 15, true), s("plank", 30), r("crunch", 20), r("bicycle-crunch", 20), s("torso-twist", 30), s("mountain-climber", 30), r("push-up", 12), r("chair-dip", 12), s("high-knees", 40), r("side-lying-leg-raise", 15, true), r("donkey-kick", 15, true), r("calf-raise", 20), s("plank-shoulder-tap", 30)],
  },
  {
    slug: "stay-fit-circuit",
    title: "Stay-fit home circuit",
    summary: "Eight moves, three rounds. Strength, a stretch and a little cardio.",
    category: "full-body", level: "beginner", kit: ["none"], rounds: 3, rest: 15, roundRest: 60,
    steps: [r("push-up", 12), s("downward-dog", 30), s("plank", 30), r("glute-bridge", 15), r("bicycle-crunch", 20), s("high-knees", 30), s("side-stretch", 20, true), s("arm-stretch", 20, true)],
  },
  {
    slug: "strength-25",
    title: "25-minute strength circuit",
    summary: "Nine moves, 45 seconds each, three rounds. Steady effort, good form.",
    category: "full-body", level: "beginner", kit: ["none"], rounds: 3, rest: 15, roundRest: 60,
    steps: [s("squat", 45), s("lunge", 45), s("glute-bridge", 45), s("push-up", 45), s("plank", 45), s("mountain-climber", 45), s("high-knees", 45), s("side-leg-raise", 45), s("arm-circle", 45)],
  },
  {
    slug: "dumbbell-full-body",
    title: "Full-body dumbbell workout",
    summary: "Twelve dumbbell moves for every major muscle. Pick weights you can lift for every rep with good form.",
    category: "full-body", level: "intermediate", kit: ["dumbbells"], rounds: 3, rest: 30, roundRest: 90,
    steps: [r("db-squat", 15), r("db-row", 15), r("db-press", 12), r("db-rdl", 12), r("db-reverse-lunge", 12, true), r("db-floor-press", 15), r("db-curl", 15), r("db-overhead-ext", 15), r("lateral-raise", 12), r("glute-bridge", 15), r("russian-twist", 20), r("db-calf-raise", 20)],
  },
  {
    slug: "low-impact-dumbbell",
    title: "Low-impact dumbbell workout",
    summary: "No jumping at all. Kind to the knees, still works the whole body.",
    category: "full-body", level: "beginner", kit: ["dumbbells"], rounds: 3, rest: 30, roundRest: 60,
    steps: [r("goblet-squat", 15), r("db-press", 12), r("db-row", 15), r("db-reverse-lunge", 12, true), r("db-curl", 15), r("db-overhead-ext", 15), r("glute-bridge", 15), r("lateral-raise", 12), r("standing-knee-drive", 15, true)],
  },
  {
    slug: "gym-full-body",
    title: "Gym full body (barbell)",
    summary: "The classic big lifts. This one needs a gym: barbell, bench, pull-up bar and dumbbells.",
    category: "full-body", level: "intermediate", kit: ["gym"], rounds: 3, rest: 90, roundRest: 0,
    steps: [r("barbell-squat", 8), r("barbell-deadlift", 6), r("bench-press", 8), r("overhead-press", 8), r("barbell-row", 10), r("pull-up", 6), r("db-lunge", 10, true), s("plank", 45)],
    caution: "Learn the barbell lifts with a coach before going heavy. Warm up with an empty bar.",
  },
  {
    slug: "stool-legs-core",
    title: "Chair workout: legs & core",
    summary: "Everything uses one sturdy chair or stool. Good for small spaces.",
    category: "full-body", level: "intermediate", kit: ["chair"], rounds: 2, rest: 20, roundRest: 60,
    steps: [r("chair-squat", 15), r("bulgarian-split-squat", 10, true), r("step-up-knee", 12, true), r("chair-dip", 15), r("russian-twist", 20), r("knee-tuck", 15), r("single-leg-bridge", 12, true), r("dead-bug", 10, true), s("side-plank", 30, true)],
    caution: "Use a chair that won't slide or tip. Put it against a wall.",
  },

  // ── Cardio & HIIT ───────────────────────────────────────────────────
  {
    slug: "full-body-hiit",
    title: "Full-body HIIT",
    summary: "Twelve fast moves back to back. Work hard, keep the rest short.",
    category: "cardio", level: "intermediate", kit: ["dumbbells"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("high-knee-march", 20), r("plank-shoulder-tap", 20), r("squat-to-press", 15), r("bicycle-crunch", 20), r("side-leg-raise", 15, true), r("push-up", 12), r("reverse-lunge", 12, true), r("mountain-climber", 20), r("jumping-jack", 20), r("glute-bridge", 20), r("skater", 15), r("plank-knee-tuck", 15)],
  },
  {
    slug: "sweat-15",
    title: "15-minute sweat circuit",
    summary: "Fifteen moves, 45 seconds each. Raises the heart rate and finishes with slow breathing.",
    category: "cardio", level: "intermediate", kit: ["chair"], rounds: 1, rest: 10, roundRest: 0,
    steps: [s("jumping-jack", 45), s("high-knees", 45), s("butt-kick", 45), s("squat", 45), s("mountain-climber", 45), s("lunge", 45), s("side-leg-raise", 45), s("standing-knee-drive", 45), s("push-up", 45), s("chair-dip", 45), s("glute-bridge", 45), s("side-plank", 45), s("bicycle-crunch", 45), s("squat-hold", 45), s("deep-breathing", 30)],
  },
  {
    slug: "standing-cardio",
    title: "Standing cardio (no floor work)",
    summary: "Nine moves, all standing. Good when you can't get down on the floor.",
    category: "cardio", level: "beginner", kit: ["none"], rounds: 3, rest: 15, roundRest: 60,
    steps: [r("jumping-jack", 30), r("high-knees", 30), r("butt-kick", 30), r("side-step", 30), r("standing-knee-drive", 20), r("squat", 15), r("lunge", 12, true), r("side-lunge", 15, true), r("front-leg-raise", 15, true)],
  },
  {
    slug: "cardio-45",
    title: "45-minute cardio session",
    summary: "Nine 5-minute blocks. In each block, go 40 seconds hard and march for 20 seconds. Repeat 5 times.",
    category: "cardio", level: "intermediate", kit: ["none"], rounds: 5, rest: 20, roundRest: 30,
    steps: [s("high-knees", 40), s("butt-kick", 40), s("jumping-jack", 40), s("mountain-climber", 40), s("side-step", 40), s("standing-knee-drive", 40), s("fast-feet", 40), s("squat-jack", 40), s("skater", 40)],
  },
  {
    slug: "home-burner",
    title: "5-move home burner",
    summary: "Five moves, no kit. Three rounds take about 10 minutes.",
    category: "cardio", level: "beginner", kit: ["none"], rounds: 3, rest: 20, roundRest: 60,
    steps: [r("knee-push-up", 15), r("high-knees", 40), r("plank-shoulder-tap", 15), r("jump-squat", 12), r("mountain-climber", 30)],
  },
  {
    slug: "stamina-circuit",
    title: "Total stamina circuit",
    summary: "Nineteen moves from cardio to core. One round is a full session.",
    category: "cardio", level: "intermediate", kit: ["chair"], rounds: 1, rest: 10, roundRest: 0,
    steps: [s("jumping-jack", 45), s("high-knees", 45), s("butt-kick", 45), r("squat", 15), r("lunge", 15), r("side-leg-raise", 15), s("standing-knee-drive", 45), s("mountain-climber", 45), r("push-up", 10), r("chair-dip", 12), r("glute-bridge", 15), s("plank", 45), r("bicycle-crunch", 20), s("side-plank", 30), r("leg-raise", 15), r("frog-pump", 20), s("step-touch", 45), s("glute-bridge-hold", 45), s("march", 45)],
  },
  {
    slug: "stamina-12",
    title: "12-move stamina builder",
    summary: "Gentle start, steady middle, easy finish. Builds the base for harder sessions.",
    category: "cardio", level: "beginner", kit: ["none"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("march", 30), r("squat", 15), r("lunge", 12, true), r("standing-knee-drive", 15, true), r("glute-bridge", 15), r("bird-dog", 12, true), s("plank", 30), r("mountain-climber", 20), r("side-leg-raise", 15, true), r("high-knee-march", 20), r("arm-circle", 20), r("torso-twist", 20)],
  },

  // ── Core ────────────────────────────────────────────────────────────
  {
    slug: "core-strength-15",
    title: "Core strength 15",
    summary: "Nine moves for the front of the core. A strong core helps posture and lifting. It won't burn belly fat on its own; that comes from overall diet and activity.",
    category: "core", level: "intermediate", kit: ["none"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("leg-raise", 15), r("reverse-crunch", 15), r("flutter-kick", 20), r("scissor-kick", 20), r("heel-touch", 20), r("bicycle-crunch", 20), r("mountain-climber", 20), s("plank", 30), r("knee-tuck", 15)],
  },
  {
    slug: "abs-no-equipment",
    title: "No-equipment abs",
    summary: "Twelve core moves, about 15 minutes. Slow, controlled reps beat fast ones.",
    category: "core", level: "intermediate", kit: ["none"], rounds: 1, rest: 15, roundRest: 0,
    steps: [r("crunch", 20), r("bicycle-crunch", 30), r("leg-raise", 15), r("reverse-crunch", 15), s("plank", 45), r("mountain-climber", 30), s("flutter-kick", 30), r("knee-tuck", 20), r("toe-touch", 15), r("russian-twist", 30), s("side-plank", 30, true), r("heel-touch", 30)],
  },
  {
    slug: "core-and-obliques",
    title: "Core & obliques",
    summary: "Front and side of the core, with some standing moves to keep the heart rate up.",
    category: "core", level: "beginner", kit: ["none"], rounds: 2, rest: 15, roundRest: 60,
    steps: [r("leg-raise", 15), r("bicycle-crunch", 20), r("heel-touch", 20), r("standing-knee-drive", 20), r("side-bend", 15, true), r("russian-twist", 20), r("plank-knee-tuck", 15), s("mountain-climber", 30), s("flutter-kick", 30)],
  },
  {
    slug: "athletic-core",
    title: "Athletic core",
    summary: "Twelve harder core moves, some with a bar and an ab wheel. For people who already train.",
    category: "core", level: "advanced", kit: ["bar", "gym"], rounds: 3, rest: 20, roundRest: 90,
    steps: [s("plank", 45), r("mountain-climber", 20), r("hanging-leg-raise", 10), r("russian-twist", 20), r("bicycle-crunch", 20), r("leg-raise", 12), s("side-plank", 30, true), r("toe-touch", 15), r("v-up", 12), r("reverse-crunch", 15), r("ab-rollout", 10), r("spider-plank", 12, true)],
  },
  {
    slug: "body-control",
    title: "Body control",
    summary: "Slow holds and controlled moves that teach the body to stay stable.",
    category: "core", level: "intermediate", kit: ["none"], rounds: 2, rest: 20, roundRest: 60,
    steps: [s("plank", 40), r("bird-dog", 10, true), s("hollow-hold", 20), r("single-leg-bridge", 10, true), s("side-plank", 30, true), r("dead-bug", 10, true), s("reverse-plank", 30), r("cossack-squat", 8, true), r("inchworm", 8), s("superman", 20), r("squat", 10)],
  },
  {
    slug: "balance-and-core",
    title: "Balance & core",
    summary: "Standing balance work plus a few floor moves. Helpful at any age; keep a wall or chair close.",
    category: "core", level: "beginner", kit: ["none"], rounds: 2, rest: 15, roundRest: 45,
    steps: [s("single-leg-balance", 20, true), s("standing-knee-drive", 20, true), r("bird-dog", 15), r("front-leg-raise", 15, true), s("heel-to-toe-balance", 20), r("single-leg-reach", 12, true), r("standing-crunch", 15), s("side-plank", 20, true), r("standing-leg-circle", 15, true)],
  },

  // ── Legs & glutes ───────────────────────────────────────────────────
  {
    slug: "thigh-strength",
    title: "Thigh strength",
    summary: "Nine moves for the front, back, inner and outer thigh. Strength first; the shape comes from overall fat loss.",
    category: "lower-body", level: "beginner", kit: ["none"], rounds: 3, rest: 20, roundRest: 60,
    steps: [r("wide-squat", 15), r("side-lunge", 15, true), r("lunge", 12, true), r("side-leg-raise", 15, true), r("squat-pulse", 20), r("inner-thigh-squeeze", 20), r("curtsy-lunge", 12, true), r("standing-leg-curl", 15, true), r("front-leg-raise", 15, true)],
  },
  {
    slug: "inner-thigh-strength",
    title: "Inner thigh & adductor strength",
    summary: "Twelve moves for the inner thigh (adductors) and glutes, some with light dumbbells.",
    category: "lower-body", level: "intermediate", kit: ["dumbbells"], rounds: 2, rest: 20, roundRest: 60,
    steps: [r("sumo-squat", 15), r("sumo-squat-press", 12), r("side-lunge", 12, true), r("curtsy-lunge", 12, true), r("inner-thigh-lift", 15, true), r("side-leg-raise", 15, true), r("narrow-squat", 15), r("side-step-squat", 12, true), r("sumo-pulse", 20)],
  },
  {
    slug: "dumbbell-glutes",
    title: "Dumbbell hips & glutes",
    summary: "Nine dumbbell moves for glutes and hamstrings. A bench or sofa edge for hip thrusts.",
    category: "lower-body", level: "intermediate", kit: ["dumbbells"], rounds: 3, rest: 30, roundRest: 90,
    steps: [r("db-squat", 15), r("db-hip-thrust", 15), r("db-rdl", 15), r("curtsy-lunge", 12, true), r("db-step-up", 12, true), r("sumo-squat", 15), r("glute-bridge-march", 12, true), r("side-lunge", 12, true), r("db-kickback-leg", 15, true)],
  },
  {
    slug: "knee-friendly-legs",
    title: "Knee-friendly leg strength",
    summary: "Twelve gentle moves that strengthen the muscles around the knee. Often used in physio programmes.",
    category: "lower-body", level: "beginner", kit: ["chair", "band"], rounds: 2, rest: 20, roundRest: 60,
    steps: [r("chair-squat", 15), s("wall-sit", 30), r("step-up", 12, true), r("front-leg-raise", 15, true), r("straight-leg-raise", 15, true), r("short-arc-quad", 15, true), r("standing-leg-curl", 15, true), r("calf-raise", 20), r("glute-bridge", 15), r("side-lying-leg-raise", 15, true), r("terminal-knee-ext", 15, true), r("heel-slide", 15, true)],
    caution: `Mild effort is fine; sharp or rising pain is not. ${JOINT_NOTE}`,
  },

  // ── Arms & upper body ───────────────────────────────────────────────
  {
    slug: "biceps-builder",
    title: "Biceps builder (gym)",
    summary: "Eight curl variations. Pick three or four per session, 3 sets of 10–12, and rotate them week to week.",
    category: "upper-body", level: "intermediate", kit: ["gym"], rounds: 3, rest: 60, roundRest: 0,
    steps: [r("barbell-curl", 10), r("db-curl", 12), r("hammer-curl", 12), r("preacher-curl", 10), r("incline-curl", 10), r("concentration-curl", 10, true), r("cable-curl", 12), r("chin-up", 6)],
  },
  {
    slug: "bottle-arms",
    title: "Arm workout with water bottles",
    summary: "Nine moves with two filled bottles. Builds arm and shoulder strength. Toned arms come from strength plus overall fat loss.",
    category: "upper-body", level: "beginner", kit: ["dumbbells"], rounds: 3, rest: 20, roundRest: 60,
    steps: [r("lateral-raise", 15), r("db-curl", 20), r("db-press", 15), r("db-kickback", 15), r("arm-circle", 20), r("bottle-squeeze-press", 15), r("incline-push-up", 15), r("db-overhead-ext", 15), r("reverse-fly", 15)],
  },

  // ── Mobility & recovery ─────────────────────────────────────────────
  {
    slug: "morning-5",
    title: "5-minute morning movement",
    summary: "Eleven gentle moves, 25 seconds each, to loosen up after sleep.",
    category: "mobility", level: "beginner", kit: ["none"], rounds: 1, rest: 5, roundRest: 0,
    steps: [s("march", 25), s("side-stretch", 25), s("arm-circle", 25), s("torso-twist", 25), s("squat", 25), s("lunge", 25), s("hip-circle", 25), s("cat-cow", 25), s("downward-dog", 25), s("cobra", 25), s("childs-pose", 25)],
  },
  {
    slug: "gentle-back-mobility",
    title: "Gentle back mobility",
    summary: "Nine slow moves many people use to ease everyday back stiffness. Move within comfort.",
    category: "mobility", level: "beginner", kit: ["none"], rounds: 1, rest: 10, roundRest: 0,
    steps: [r("cat-cow", 10), s("childs-pose", 30), r("bird-dog", 8, true), s("knee-to-chest", 30, true), r("glute-bridge", 12), r("lower-back-rotation", 10), s("cobra", 20), s("seated-forward-bend", 30), r("dead-bug", 8, true)],
    caution: "This is not treatment for back pain. See a doctor first if pain follows a fall or injury, spreads down a leg, comes with numbness, weakness, fever, or bladder or bowel changes, or hasn't improved in a few weeks.",
  },
  {
    slug: "hip-mobility",
    title: "12 hip mobility drills",
    summary: "Loosen tight hips from sitting. Good as a warm-up or on rest days.",
    category: "mobility", level: "beginner", kit: ["none"], rounds: 1, rest: 10, roundRest: 0,
    steps: [r("deep-squat", 10), s("ninety-ninety", 30), s("hip-flexor-stretch", 30, true), s("butterfly-pose", 30), s("pigeon-pose", 30, true), s("worlds-greatest-stretch", 30, true), r("hip-circle", 10, true), r("side-lunge", 10, true), r("kneeling-hip-hinge", 10), r("leg-swing", 10, true), r("standing-hip-opener", 10, true), s("seated-twist", 30, true)],
  },
  {
    slug: "ankle-mobility",
    title: "Ankle mobility",
    summary: "Ten moves for stiff ankles. Better ankle movement helps squats, walking and balance.",
    category: "mobility", level: "beginner", kit: ["chair"], rounds: 1, rest: 10, roundRest: 0,
    steps: [r("ankle-circle", 10, true), r("toe-raise", 20), r("calf-raise", 20), s("calf-stretch", 30, true), r("ankle-in-out", 15, true), r("ankle-rock", 15, true), s("single-leg-balance", 30, true), r("deep-squat", 10), r("heel-drop", 15)],
    caution: JOINT_NOTE,
  },

  // ── Yoga flows ──────────────────────────────────────────────────────
  {
    slug: "flexibility-yoga",
    title: "Flexibility yoga flow",
    summary: "Twelve poses for the hips, hamstrings and spine. Hold each one and breathe slowly.",
    category: "yoga", level: "beginner", kit: ["none"], rounds: 1, rest: 5, roundRest: 0,
    steps: [s("downward-dog", 30), s("cobra", 20), s("childs-pose", 30), r("cat-cow", 8), s("pigeon-pose", 30, true), s("butterfly-pose", 30), s("bridge-pose", 20), s("seated-forward-bend", 30), s("triangle-pose", 20, true), s("warrior-2", 20, true), s("seated-side-stretch", 20, true), s("half-moon", 15, true)],
  },
  {
    slug: "lower-body-yoga",
    title: "Lower-body yoga",
    summary: "Nine poses for the legs and hips. Good after leg day or a long walk.",
    category: "yoga", level: "beginner", kit: ["none"], rounds: 1, rest: 5, roundRest: 0,
    steps: [s("skandasana", 20, true), s("malasana", 30), s("low-lunge", 30, true), s("warrior-2", 20, true), s("bridge-pose", 20), s("butterfly-pose", 30), s("standing-forward-fold", 30), s("pigeon-pose", 30, true), s("seated-hamstring", 30, true)],
  },
  {
    slug: "everyday-yoga",
    title: "Everyday yoga 8",
    summary: "Eight poses for strength, balance and calm. Fifteen minutes a day is a good habit.",
    category: "yoga", level: "beginner", kit: ["none"], rounds: 1, rest: 5, roundRest: 0,
    steps: [s("cobra", 20), s("bridge-pose", 20), r("cat-cow", 8), s("downward-dog", 30), s("boat-pose", 15), s("childs-pose", 30), s("seated-forward-bend", 30), s("tree-pose", 20, true)],
  },
  {
    slug: "core-back-yoga",
    title: "Core & back yoga",
    summary: "Seven poses that strengthen the core and back. Crow and plow are advanced; skip them until you're ready.",
    category: "yoga", level: "intermediate", kit: ["none"], rounds: 1, rest: 10, roundRest: 0,
    steps: [s("bow-pose", 20), s("triangle-pose", 30, true), s("childs-pose", 30), s("donkey-kick", 30, true), s("cobra", 30), s("crow-pose", 15), s("plow-pose", 20)],
    caution: "Skip plow pose with neck problems, high blood pressure or during pregnancy. Skip bow pose with back pain.",
  },
];

export const getRoutine = (slug: string) => ROUTINES.find((x) => x.slug === slug);

/** Seconds one step takes, counting both sides. Reps are timed at about 3 seconds each. */
export function stepSeconds(step: Step): number {
  const once = step.sec ?? (step.reps ?? 0) * 3;
  return step.perSide ? once * 2 : once;
}

/** Rough total length in minutes, including rests, rounded to the nearest minute. */
export function routineMinutes(rt: Routine): number {
  const work = rt.steps.reduce((t, st) => t + stepSeconds(st), 0);
  const restPerRound = rt.rest * Math.max(rt.steps.length - 1, 0);
  const total = (work + restPerRound) * rt.rounds + rt.roundRest * Math.max(rt.rounds - 1, 0);
  return Math.max(1, Math.round(total / 60));
}

/** "15 reps", "30 sec", "12 reps each side". */
export function doseLabel(step: Step): string {
  const base = step.sec ? `${step.sec} sec` : `${step.reps} reps`;
  return step.perSide ? `${base} each side` : base;
}

/** Moves in the order they first appear, without repeats. */
export const uniqueMoves = (rt: Routine): MoveId[] => [...new Set(rt.steps.map((st) => st.move))];

export const moveName = (id: MoveId) => MOVES[id].name;

/** Short tips from the charts, rewritten. */
export const FLEXIBILITY_TIPS = [
  "Stretch a little every day rather than a lot once a week.",
  "Warm up with dynamic moves (leg swings, arm circles) before training; save long holds for after.",
  "Hold static stretches for 20–30 seconds and breathe slowly. Never bounce.",
  "Cover the big muscle groups: hips, hamstrings, calves, chest and back.",
  "A foam roller can ease tight spots after training.",
  "Stay active through the day. Long sitting stiffens the hips.",
  "Drink enough water.",
];

export const FORM_TIPS = [
  { title: "Biceps curls", text: "Keep the elbows pinned to your sides and lower slowly. If you have to swing, the weight is too heavy." },
  { title: "Push-up hand position", text: "Hands just wider than the shoulders works the chest. Hands close together (under the chest) works the triceps more. Either way, keep the body in one straight line." },
  { title: "Planks", text: "A plank is held for time, not counted in reps. Start with 20–30 seconds of good form and build up." },
];
