// Draws the uncertain values of a scenario many times and gives the middle, the 80% range and what matters most.
//   node experiments/ai-output/run.mjs [file]      without a file: ai-2030.json
// Low and high are hard limits here and every value is drawn on its own, so the ranges are too narrow (README.md). packages/runner does it better.
import { readFileSync } from "node:fs";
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

function correlation(x, y) {
  const mean = (a) => a.reduce((sum, v) => sum + v, 0) / a.length, mx = mean(x), my = mean(y);
  let both = 0, ofX = 0, ofY = 0;
  x.forEach((v, i) => { both += (v - mx) * (y[i] - my); ofX += (v - mx) ** 2; ofY += (y[i] - my) ** 2; });
  return ofX && ofY ? both / Math.sqrt(ofX * ofY) : 0;
}

if (import.meta.main) {
  const scenario = JSON.parse(readFileSync(process.argv[2] ?? new URL("ai-2030.json", import.meta.url), "utf8"));
  console.log(`${scenario.question}\nA sketch: the ranges are too narrow, do not quote them.\n`);
  for (const { outcome, middle, low, high, matters } of answer(scenario)) {
    const decided = matters.map(({ lever }) => lever).join(", ");
    console.log(`  ${outcome.padEnd(14)}${middle.toFixed(1).padStart(6)}   80% range ${low.toFixed(1)} to ${high.toFixed(1)}   decided by ${decided}`);
  }
}
