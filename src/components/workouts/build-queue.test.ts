import { describe, expect, it } from "vitest";
import { buildQueue } from "./WorkoutPlayer";
import type { Routine } from "@/lib/fitness/routines";

const rt: Routine = {
  slug: "t", title: "T", summary: "", category: "core", level: "beginner", kit: ["none"], rounds: 2, rest: 10, roundRest: 30,
  steps: [{ move: "squat", reps: 10 }, { move: "side-plank", sec: 20, perSide: true }],
};

describe("buildQueue", () => {
  it("splits timed each-side moves, adds rests between moves and rounds, none at the end", () => {
    const q = buildQueue(rt).map((x) => (x.kind === "rest" ? `rest:${x.secs}` : `${x.step.move}${x.side ? `:${x.side}` : ""}`));
    expect(q).toEqual(["squat", "rest:10", "side-plank:1", "rest:5", "side-plank:2", "rest:30", "squat", "rest:10", "side-plank:1", "rest:5", "side-plank:2"]);
  });
});
