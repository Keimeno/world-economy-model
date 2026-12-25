// The runner: draws what is uncertain, runs a model with and without a change on the same draws, and scores ranges against what came.
//
//   const inputs = { births: { low: 1.2, middle: 1.35, high: 1.5 }, pay: { from: 2027, trend: [0.03, 0.028], levelError, yearlyError, memory: 0 } };
//   const drawn = draws(inputs, { seed: 1, n: 2000, together: false, themes: { "strong economy": { births: 1, pay: 1 } } });
//   const { rate } = pair((law, draw) => ({ rate: rateOf(law, draw("births"), draw("pay", 2028)) }), today, reform, drawn);
//   rangeOf(rate!.change);          // 10%, 50% and 90% points of what the reform changes. Once more with together: true
//   ranks(drawn, rate!.change);     // which input decides
export { columnName, type Columns, draws, noise, type Options, type Themes, type UncertainPath } from "./draws.ts";
export { type Draw, type Model, type Pair, pair, ranks, run } from "./pair.ts";
export { type Range, rangeOf, value } from "./ranges.ts";
export { average, crps, hit, intervalScore, pinball, type Shock, type Skill, skill } from "./score.ts";
