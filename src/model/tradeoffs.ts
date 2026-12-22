/** The two calculations on the trade-offs page. */
import { buildQuantile, counterfactual, mean, shapeOf, type Distribution } from '../engine';

/**
 * Of each extra dollar a small rise in the top rate would raise if nobody
 * changed what they did, the part that never arrives: e·a·t/(1 − t)
 * (Saez, Slemrod and Giertz 2012, equation 5).
 */
export const leak = (rate: number, pareto: number, elasticity: number) => (elasticity * pareto * rate) / (1 - rate);

/**
 * How much someone at each place gains from another division of the same
 * total, and how much smaller the total could be before that gain is gone.
 */
export function breakEven(today: Distribution, scenario: Distribution, percentiles: number[]) {
  const Q = buildQuantile(today), S = shapeOf(scenario), m = mean(today);
  return percentiles.map((p) => {
    const now = Q.q(p), then = counterfactual(p, m, S);
    return { p, change: then / now - 1, shrink: 1 - now / then };
  });
}
