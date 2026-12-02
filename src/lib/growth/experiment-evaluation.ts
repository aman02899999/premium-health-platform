export type Arm = { recipients: number; clicked: number };
export type Evaluation = { status: "insufficient" | "inconclusive" | "favours-A" | "favours-B"; rateA: number | null; rateB: number | null; reason: string };

function valid(a: Arm) {
  return Number.isSafeInteger(a.recipients) && Number.isSafeInteger(a.clicked) && a.recipients >= 0 && a.clicked >= 0 && a.clicked <= a.recipients;
}
function wilson(a: Arm) {
  const z = 1.959963984540054, n = a.recipients, p = a.clicked / n;
  const d = 1 + z*z/n, center = (p + z*z/(2*n))/d;
  const half = z*Math.sqrt(p*(1-p)/n + z*z/(4*n*n))/d;
  return [center-half, center+half];
}

/** Conservative descriptive comparison, only for a completed, preplanned one-off experiment.
 * Nonoverlap of nominal 95% Wilson intervals is a screening rule, not a sequential test.
 * Recipients must be unique, disjoint and observed over the same fixed follow-up period.
 */
export function evaluateExperiment(a: Arm, b: Arm, completed: boolean): Evaluation {
  const rateA = valid(a) && a.recipients ? a.clicked/a.recipients : null;
  const rateB = valid(b) && b.recipients ? b.clicked/b.recipients : null;
  const result = { rateA, rateB };
  if (!valid(a) || !valid(b)) return {...result,status:"insufficient",reason:"Invalid counts"};
  if (!completed) return {...result,status:"insufficient",reason:"Fixed observation period not completed"};
  if (a.recipients < 100 || b.recipients < 100) return {...result,status:"insufficient",reason:"At least 100 unique recipients per variant required"};
  const [loA,hiA] = wilson(a), [loB,hiB] = wilson(b);
  if (loA > hiB) return {...result,status:"favours-A",reason:"Nominal 95% click-rate intervals do not overlap"};
  if (loB > hiA) return {...result,status:"favours-B",reason:"Nominal 95% click-rate intervals do not overlap"};
  return {...result,status:"inconclusive",reason:"Click-rate intervals overlap"};
}
