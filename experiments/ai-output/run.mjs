// Draws the uncertain values of a scenario many times and gives the middle, the 80% range and what matters most.
//   node experiments/ai-output/run.mjs [file]      without a file: ai-2030.json
// answer() is the first way: low and high are hard limits and every value is drawn on its own, so its ranges are too narrow (README.md). It stays because
// PLAN.md and DECISIONS.md quote it. bothRanges() draws with packages/runner, as every other calculation here does.
import { readFileSync } from "node:fs";
import { draws, rangeOf, ranks } from "../../packages/runner/index.ts";
import { levers, outcomes, run } from "./model.mjs";

/** Everything that is wrong with a scenario. */
export function check({ changes }) {
  return changes.flatMap(({ lever: name, value, source }) => {
    const lever = levers[name];
    if (!lever) return [`there is no lever "${name}" (there are: ${Object.keys(levers).join(", ")})`];
    const [low, middle, high] = [value.low, value.middle, value.high];
    return [
      ...([low, middle, high].every((x) => x >= lever.min && x <= lever.max) ? [] : [`${name} must be between ${lever.min} and ${lever.max} (${lever.unit})`]),
      ...(low <= middle && middle <= high ? [] : [`${name}: low, middle and high must rise`]),
      ...(source ? [] : [`${name} needs a source`]),
    ];
  });
}

const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
/** A triangle from low to high with its top in the middle. */
const draw = ({ low, middle, high }, u) => {
  if (low === high) return middle;
  const top = (middle - low) / (high - low);
  return u < top ? low + Math.sqrt(u * (high - low) * (middle - low)) : high - Math.sqrt((1 - u) * (high - low) * (high - middle));
};

export function answer(scenario) {
  const bad = check(scenario), { changes, draws } = scenario, dice = random(20261225);
  if (bad.length) throw new Error(`not a valid scenario:\n  - ${bad.join("\n  - ")}`);
  const drawn = Array.from({ length: draws }, () => Object.fromEntries(changes.map(({ lever, value }) => [lever, draw(value, dice())])));
  const results = drawn.map(run);
  return outcomes.map((outcome) => {
    const values = results.map((r) => r[outcome]), sorted = values.toSorted((a, b) => a - b), at = (share) => sorted[Math.floor(share * draws)];
    const links = changes.map(({ lever }) => ({ lever, link: Math.abs(correlation(drawn.map((d) => d[lever]), values)) }));
    const matters = links.sort((a, b) => b.link - a.link).slice(0, 3);
    return { outcome, middle: at(0.5), low: at(0.1), high: at(0.9), matters };
  });
}

/** Low and high are the 10% and 90% points. Once every value is drawn on its own, once those of a theme move together. */
export function bothRanges(scenario) {
  const bad = check(scenario), { changes, draws: n, themes } = scenario;
  if (bad.length) throw new Error(`not a valid scenario:\n  - ${bad.join("\n  - ")}`);
  const inputs = Object.fromEntries(changes.map(({ lever, value }) => [lever, { ...value, min: levers[lever].min, max: levers[lever].max }]));
  const [apart, together] = [false, true].map((linked) => {
    const drawn = draws(inputs, { seed: 20261225, n, together: linked, themes });
    return { drawn, results: Array.from({ length: n }, (_, i) => run(Object.fromEntries(changes.map(({ lever }) => [lever, drawn[lever][i]])))) };
  });
  return outcomes.map((outcome) => {
    const of = ({ results }) => results.map((r) => r[outcome]), values = of(apart);
    return { outcome, apart: rangeOf(values), together: rangeOf(of(together)), matters: ranks(apart.drawn, values).slice(0, 3).map(({ name }) => name) };
  });
}

function correlation(x, y) {
  const mean = (a) => a.reduce((sum, v) => sum + v, 0) / a.length, mx = mean(x), my = mean(y);
  let both = 0, ofX = 0, ofY = 0;
  x.forEach((v, i) => { both += (v - mx) * (y[i] - my); ofX += (v - mx) ** 2; ofY += (y[i] - my) ** 2; });
  return ofX && ofY ? both / Math.sqrt(ofX * ofY) : 0;
}

if (import.meta.main) {
  const scenario = JSON.parse(readFileSync(process.argv[2] ?? new URL("ai-2030.json", import.meta.url), "utf8"));
  const span = ({ low, high }) => `${low.toFixed(1)} to ${high.toFixed(1)}`;
  console.log(`${scenario.question}\nA sketch, never tested on the past. In %, 80% ranges.\n`);
  for (const { outcome, apart, together, matters } of bothRanges(scenario)) {
    console.log(`  ${outcome.padEnd(14)}${apart.middle.toFixed(1).padStart(6)}   drawn separately ${span(apart)}   moving together ${span(together)}   decided by ${matters.join(", ")}`);
  }
}
