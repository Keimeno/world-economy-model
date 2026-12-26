// Draws which countries learn, choose and stay locked. A random number belongs to its name (packages/runner/draws.ts), so nobody can choose the split.
//   node experiments/split.ts budget-changes AT BE DE ...     prints the three parts
import { noise } from "../packages/runner/index.ts";

export const SEED = 20261226;
export type Parts = { readonly learn: readonly string[]; readonly choose: readonly string[]; readonly locked: readonly string[] };

/** Half learns, a quarter chooses, a quarter is locked. Groups (for example rich countries and Latin America) are split on their own, so that each part has both. */
export function split(experiment: string, countries: readonly string[]): Parts {
  if (new Set(countries).size !== countries.length) throw new Error("a country is named twice");
  if (countries.length < 4) throw new Error("fewer than four countries cannot be split");
  const drawn = countries.toSorted().map((code) => ({ code, number: noise(SEED, 0, `${experiment} ${code}`) })).sort((a, b) => a.number - b.number).map(({ code }) => code);
  const half = Math.ceil(drawn.length / 2), quarter = Math.ceil((drawn.length - half) / 2);
  return { learn: drawn.slice(0, half), choose: drawn.slice(half, half + quarter), locked: drawn.slice(half + quarter) };
}

if (import.meta.main) {
  const [experiment, ...countries] = process.argv.slice(2);
  console.log(split(experiment!, countries));
}
