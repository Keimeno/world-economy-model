// A census corrects the number of people at one stroke. Compared with old counts of people, more seem to work the day after. This spreads the correction.
import { bySex, total, type BySex } from "./history.ts";
import type { People } from "../people/types.ts";

type Rows = ReadonlyMap<number, BySex<Float64Array>>;
export type Counted = {
  readonly place: string;
  readonly people: Rows;
  readonly deaths: Rows;
  readonly moves: Rows;
  readonly breaks: ReadonlySet<number>;
};

/** People on 1 January from `from` on. The count is taken to have drifted off evenly since the census before (`firstCensus` for the first break). */
export function onOneBase(history: Counted, from: number, firstCensus: number): People {
  const breaks = [...history.breaks].sort((a, b) => a - b), last = Math.max(...history.people.keys());
  const rows = Array.from({ length: last - from + 1 }, (_, i) => {
    const year = from + i, next = breaks.findIndex((b) => b > year), known = history.people.get(year)!;
    if (next < 0) return known;
    const census = breaks[next]!, before = breaks[next - 1] ?? firstCensus, part = Math.max(0, (year - before) / (census - before));
    const factor = correction(history, census);
    return bySex((sex) => known[sex].map((n, age) => n * (1 - part * (1 - factor[sex](age)))));
  });
  return { place: history.place, from, men: rows.map((r) => r.men), women: rows.map((r) => r.women) };
}

/** Counted after a census over what the old count, deaths and moves of the year before lead to; five ages around each together. */
function correction({ people, deaths, moves }: Counted, census: number): BySex<(age: number) => number> {
  const before = people.get(census - 1)!, after = people.get(census)!, died = deaths.get(census - 1)!, moved = moves.get(census - 1)!;
  return bySex((sex) => {
    const expected = after[sex].map((_, age) => (age === 0 ? 0 : before[sex][age - 1]! - (died[sex][age - 1]! + died[sex][age]!) / 2 + moved[sex][age]!));
    return (age) => {
      const low = Math.min(93, Math.max(1, age - 2));
      return total(after[sex], low, low + 5) / total(expected, low, low + 5);
    };
  });
}
