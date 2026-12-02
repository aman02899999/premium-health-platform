import { describe, expect, it } from "vitest";
import { evaluateExperiment } from "./experiment-evaluation";

const arm = (recipients: number, clicked: number) => ({ recipients, clicked });
describe("fixed-horizon experiment evaluation", () => {
  it("refuses to select a variant before follow-up completes", () => {
    expect(evaluateExperiment(arm(500, 20), arm(500, 300), false).status).toBe("insufficient");
  });
  it("requires at least 100 recipients in each arm", () => {
    expect(evaluateExperiment(arm(99, 1), arm(500, 400), true).status).toBe("insufficient");
    expect(evaluateExperiment(arm(100, 0), arm(100, 100), true).status).toBe("favours-B");
  });
  it("rejects invalid counts", () => {
    for (const invalid of [arm(-1,0), arm(100,101), arm(100,-1), arm(100,0.5), arm(Infinity,1), arm(NaN,0)]) {
      expect(evaluateExperiment(invalid, arm(100,50), true).status).toBe("insufficient");
    }
  });
  it("reports overlapping intervals as inconclusive", () => {
    expect(evaluateExperiment(arm(500,60), arm(500,65), true).status).toBe("inconclusive");
    expect(evaluateExperiment(arm(100,0), arm(100,0), true).status).toBe("inconclusive");
  });
  it("identifies clear differences in either direction", () => {
    const a = arm(500,60), b = arm(500,150);
    expect(evaluateExperiment(a,b,true)).toMatchObject({status:"favours-B",rateA:0.12,rateB:0.3});
    expect(evaluateExperiment(b,a,true)).toMatchObject({status:"favours-A",rateA:0.3,rateB:0.12});
  });
});
