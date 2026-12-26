// The versions, their ranges and their score (RULES.md, DETAILS.md). Knows no file: cases are handed to it.
import { intervalScore, rangeOf } from "../../packages/runner/index.ts";
import { dot, leastSquares, type Fit } from "./fit.ts";

export type Case = {
  readonly shock: string; readonly place: string; readonly region: string;
  /** One or two exposures, before any cut. */
  readonly exposure: readonly number[];
  /** Growth expected before the shock, points a year. */
  readonly expected: number;
  /** What came minus what was expected, points a year. */
  readonly miss: number;
};
export const VERSIONS = ["rival", "1", "2", "3", "4"] as const;
export type Version = (typeof VERSIONS)[number];
export const NAMES: Record<Version, string> = {
  rival: "rival: same miss for all", 1: "1: in proportion to exposure", 2: "2: exposure cut at the highest tenth", 3: "3: as 2, plus own expected growth",
  4: "4: as 2, one effect for the three American shocks",
};
/** The three shocks that share one effect in version 4. */
export const AMERICAN = ["2001", "2008", "tariffs"];

/** One learned line: columns of a case, its fit and the names of its effects. */
export type Line = { readonly shocks: readonly string[]; readonly columns: (c: Case) => number[]; readonly fit: Fit; readonly names: readonly string[];
  readonly cases: readonly Case[] };
export type Learned = { readonly predict: (c: Case) => number; readonly lines: readonly Line[]; readonly cuts: ReadonlyMap<string, readonly number[]>;
  readonly averages: ReadonlyMap<string, readonly number[]> };

export const mean = (x: readonly number[]): number => x.reduce((s, v) => s + v, 0) / x.length;
export const shocksOf = (cases: readonly Case[]): string[] => [...new Set(cases.map((c) => c.shock))];

export function learn(version: Version, cases: readonly Case[]): Learned {
  const cuts = new Map<string, number[]>(), averages = new Map<string, number[]>();
  for (const shock of shocksOf(cases)) {
    const own = cases.filter((c) => c.shock === shock);
    cuts.set(shock, own[0]!.exposure.map((_, j) => (version === "1" ? Infinity : rangeOf(own.map((c) => c.exposure[j]!)).high)));
    averages.set(shock, own[0]!.exposure.map((_, j) => mean(own.map((c) => Math.min(c.exposure[j]!, cuts.get(shock)![j]!)))));
  }
  const cut = (c: Case) => c.exposure.map((x, j) => Math.min(x, cuts.get(c.shock)![j]!));
  const together = version === "4" ? AMERICAN.filter((s) => cuts.has(s)) : [];
  const groups = [...(together.length ? [together] : []), ...shocksOf(cases).filter((s) => !together.includes(s)).map((s) => [s])];
  const lines = groups.map((shocks): Line => {
    const own = cases.filter((c) => shocks.includes(c.shock)), many = own[0]!.exposure.length;
    const names = version === "rival" ? ["average"] : shocks === together ? [...shocks.map((s) => `average ${s}`), "exposure (average = 1)"]
      : ["constant", ...Array.from({ length: many }, (_, j) => `exposure ${j + 1}`), ...(version === "3" ? ["expected growth"] : [])];
    const columns = (c: Case) => version === "rival" ? [1] : shocks === together ?
      [...shocks.map((s) => (s === c.shock ? 1 : 0)), cut(c)[0]! / averages.get(c.shock)![0]!]
      : [1, ...cut(c), ...(version === "3" ? [c.expected] : [])];
    return { shocks, columns, fit: leastSquares(own.map(columns), own.map((c) => c.miss)), names, cases: own };
  });
  const lineOf = new Map(lines.flatMap((l) => l.shocks.map((s) => [s, l] as const)));
  return { lines, cuts, averages, predict: (c) => { const l = lineOf.get(c.shock)!; return dot(l.columns(c), l.fit.effects); } };
}

export type Forecast = { readonly predict: (c: Case) => number; readonly range: (c: Case) => { low: number; middle: number; high: number } };

/** Learns once with everybody for the forecast, and once without each country for the range. */
export function forecast(version: Version, cases: readonly Case[]): Forecast {
  const whole = learn(version, cases), misses = new Map<string, number[]>(shocksOf(cases).map((s) => [s, []]));
  for (const place of new Set(cases.map((c) => c.place))) {
    const without = learn(version, cases.filter((c) => c.place !== place));
    for (const c of cases) if (c.place === place) misses.get(c.shock)!.push(c.miss - without.predict(c));
  }
  const around = new Map([...misses].map(([s, m]) => [s, rangeOf(m)]));
  return { predict: whole.predict, range: (c) => {
    const middle = whole.predict(c), { low, high } = around.get(c.shock)!;
    return { low: middle + low, middle, high: middle + high };
  } };
}

export type Score = {
  /** Average distance, each shock counting the same, and by shock. */
  readonly distance: number; readonly rival: number; readonly ratio: number;
  readonly shocks: Record<string, { cases: number; distance: number; rival: number; closer: number; errorOverRegions: number; inside: number; width: number }>;
  /** Rival minus version, and its standard error with the three counts behind it. */
  readonly closer: number; readonly error: number; readonly errors: { shocks: number; regions: number; both: number };
  readonly inside: number; readonly rivalInside: number; readonly rangeScore: number; readonly rivalRangeScore: number;
  readonly verdict: "passed" | "closer, but within chance" | "closer by more than one standard error, but the ranges do not hold" | "not closer";
    readonly cases: number;
};

export function score(own: Forecast, rival: Forecast, cases: readonly Case[]): Score {
  if (cases.length === 0) throw new Error("no cases");
  const names = shocksOf(cases), size = new Map(names.map((s) => [s, cases.filter((c) => c.shock === s).length]));
  const each = cases.map((c) => {
    const range = own.range(c), other = rival.range(c), a = Math.abs(own.predict(c) - c.miss), b = Math.abs(rival.predict(c) - c.miss);
    return { ...c, a, b, closer: b - a, weight: 1 / (names.length * size.get(c.shock)!), inside: range.low <= c.miss && c.miss <= range.high ? 1 : 0,
      width: range.high - range.low,
      rivalInside: other.low <= c.miss && c.miss <= other.high ? 1 : 0, points: intervalScore(range, c.miss), rivalPoints: intervalScore(other, c.miss) };
  });
  const weighted = (of: (e: typeof each[number]) => number, among = each) => {
    const all = among.reduce((s, e) => s + e.weight, 0);
    return among.reduce((s, e) => s + e.weight * of(e), 0) / all;
  };
  const closer = weighted((e) => e.closer);
  const variance = (key: (e: typeof each[number]) => string, among = each, middle = closer) => {
    const sums = new Map<string, number>(), all = among.reduce((s, e) => s + e.weight, 0);
    for (const e of among) sums.set(key(e), (sums.get(key(e)) ?? 0) + (e.weight / all) * (e.closer - middle));
    return sums.size < 2 ? Infinity : (sums.size / (sums.size - 1)) * [...sums.values()].reduce((s, v) => s + v ** 2, 0);
  };
  const v = { shocks: variance((e) => e.shock), regions: variance((e) => e.region), both: variance((e) => `${e.shock} ${e.region}`) };
  const error = Math.sqrt(names.length < 2 ? v.regions : Math.max(v.shocks, v.regions, v.shocks + v.regions - v.both));
  const inside = mean(each.map((e) => e.inside)), distance = weighted((e) => e.a), other = weighted((e) => e.b), hold = inside >= 0.7 && inside <= 0.9;
  return {
    distance, rival: other, ratio: distance / other, closer, error,
      errors: { shocks: Math.sqrt(v.shocks), regions: Math.sqrt(v.regions), both: Math.sqrt(v.both) }, inside,
    rivalInside: mean(each.map((e) => e.rivalInside)), rangeScore: weighted((e) => e.points), rivalRangeScore: weighted((e) => e.rivalPoints),
      cases: each.length,
    shocks: Object.fromEntries(names.map((s) => {
      const among = each.filter((e) => e.shock === s), better = mean(among.map((e) => e.closer));
      return [s, { cases: among.length, distance: mean(among.map((e) => e.a)), rival: mean(among.map((e) => e.b)), closer: better,
        errorOverRegions: Math.sqrt(variance((e) => e.region, among, better)), inside: mean(among.map((e) => e.inside)),
          width: mean(among.map((e) => e.width)) }];
    })),
    verdict: closer <= 0 ? "not closer" : closer <= error ? "closer, but within chance" :
      hold ? "passed" : "closer by more than one standard error, but the ranges do not hold",
  };
}

/** The written rule: smallest average distance in the choosing countries, each shock counting the same. The rival cannot be chosen. */
export function choose(learning: readonly Case[], choosing: readonly Case[]): Version {
  const names = shocksOf(choosing);
  const distance = (version: Version) => {
    const { predict } = learn(version, learning);
    return mean(names.map((s) => mean(choosing.filter((c) => c.shock === s).map((c) => Math.abs(predict(c) - c.miss)))));
  };
  return VERSIONS.filter((v) => v !== "rival").map((v) => ({ v, d: distance(v) })).sort((a, b) => a.d - b.d)[0]!.v;
}
