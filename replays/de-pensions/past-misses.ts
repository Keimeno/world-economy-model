// How far the forecasts made with the pension reports of 2005 to 2025 were off, with the sign, and what range that gives a new forecast.
//   node replays/de-pensions/past-misses.ts     prints the tests that predictions/de-pensions/README.md quotes
// It reads the forecasts stored in results/ and runs none of them again. Whatever is chosen here was chosen with all outcomes known, so it is untested.
import { readFileSync } from "node:fs";
import { openLedger } from "../../cases/de/facts.ts";
import type { Ledger } from "../../packages/records/index.ts";
import { rangeOf } from "../../packages/runner/index.ts";
import { outcomes, type Target } from "./outcomes.ts";
import type { Said } from "./rivals.ts";
import { nameOf, readDecision } from "./run.ts";
import { casesOf, NO_CHANGE, REPORT, type Forecast } from "./score-table.ts";

export { NO_CHANGE, REPORT };

export const OURS = "ours";
export const METHODS = [OURS, REPORT, NO_CHANGE] as const;
export type Method = (typeof METHODS)[number];
/** Forecast against what came. Pension value: share of what came. The others: points as a share. Above 0 means the forecast was too high. */
export type Miss = { readonly method: Method; readonly target: Target; readonly report: number; readonly ahead: number; readonly miss: number };
/** The 10% and 90% points of the misses to expect, and their average. */
export type Misses = { readonly low: number; readonly high: number; readonly mean: number };

const LAST_OUTCOME = 2026;
/** Chosen by these. The level hangs on them and on laws; its test is only shown. */
const TARGETS_TESTED = ["value", "covering", "rate"] as const satisfies readonly Target[];

/** Every miss of the three methods that can be known today. */
export function pastMisses(ledger: Ledger = openLedger()): Miss[] {
  const chosen = nameOf(readDecision(read("choice.json"))), names = new Map<string, Method>([[chosen, OURS], [REPORT, REPORT], [NO_CHANGE, NO_CHANGE]]);
  const stored = ["results/open.json", "results/locked.json"].flatMap((file) => (JSON.parse(read(file)) as { forecasts: Stored[] }).forecasts);
  const forecasts = stored.filter(({ method }) => names.has(method)).map((f): Forecast => ({ ...f, ranges: new Map() }));
  return casesOf(forecasts, outcomes(ledger), LAST_OUTCOME)
    .map(({ method, target, report, ahead, miss }) => ({ method: names.get(method)!, target, report, ahead, miss }));
}

type Stored = Pick<Forecast, "method" | "report" | "published"> & { readonly said: readonly Said[] };
const read = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8");

/** Three simple ways to turn the misses of one method and target into a range for a forecast some years ahead. */
export const WAYS = {
  /** Points of the misses one year less, as many and one year more ahead. */
  "neighbouring years": (misses, ahead) => quantiles(misses.filter((m) => Math.abs(m.ahead - ahead) <= 1).map((m) => m.miss)),
  /** Average and spread of the misses as many years ahead, wider because there are few. */
  "average and spread": (misses, ahead) => aroundMean(misses.filter((m) => m.ahead === ahead).map((m) => m.miss)),
  /** Points of all misses, taken to grow with the root of the years ahead. */
  "all years by root": (misses, ahead) => {
    const { low, high, mean } = quantiles(misses.map((m) => m.miss / Math.sqrt(m.ahead)));
    return { low: low * Math.sqrt(ahead), high: high * Math.sqrt(ahead), mean: mean * Math.sqrt(ahead) };
  },
} as const satisfies Record<string, (misses: readonly Miss[], ahead: number) => Misses>;
export type Way = keyof typeof WAYS;

export function quantiles(list: readonly number[]): Misses {
  const { low, high } = rangeOf(list);
  return { low, high, mean: average(list) };
}

function aroundMean(list: readonly number[]): Misses {
  const n = list.length, mean = average(list), spread = Math.sqrt(list.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (n - 1));
  const away = t90(n - 1) * spread * Math.sqrt(1 + 1 / n);
  return { low: mean - away, high: mean + away, mean };
}

/** The 90% point of Student's t: the ratio of two areas by Simpson's rule, the point itself by halving. */
export function t90(freedom: number): number {
  // With x = root(freedom) * tan(angle) the area under the curve is that of a power of the cosine, up to a quarter turn.
  const area = (to: number, steps = 200) => {
    const at = (i: number) => Math.cos((i * to) / steps) ** (freedom - 1) * (i === 0 || i === steps ? 1 : i % 2 === 0 ? 2 : 4);
    return to * Array.from({ length: steps + 1 }, (_, i) => at(i)).reduce((sum, x) => sum + x, 0);
  };
  const all = area(Math.PI / 2);
  let [low, high] = [0, Math.PI / 2];
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (area(middle) / all < 0.8) low = middle;
    else high = middle;
  }
  return Math.sqrt(freedom) * Math.tan(low);
}

/** With fewer reports nobody has seen the tails (packages/runner/ranges.ts). */
const ENOUGH = 9;
export const reportsAt = (misses: readonly Miss[], ahead: number): number => misses.filter((m) => m.ahead === ahead).length;
/** The furthest year ahead with enough reports behind it. */
export const longest = (misses: readonly Miss[]): number => Math.max(...misses.map((m) => m.ahead).filter((ahead) => reportsAt(misses, ahead) >= ENOUGH));

export const only = (misses: readonly Miss[], method: Method, target: Target): Miss[] => misses.filter((m) => m.method === method && m.target === target);

/** What to expect `ahead` years on, `wider` as from `widened`; undefined where too few reports reach that far. */
export function expected(misses: readonly Miss[], ahead: number, way: Way, wider = 1): Misses | undefined {
  return reportsAt(misses, ahead) < ENOUGH ? undefined : stretched(WAYS[way](misses, ahead), wider);
}

const stretched = ({ low, high, mean }: Misses, by: number): Misses => ({ low: mean - by * (mean - low), high: mean + by * (high - mean), mean });

/** How much wider than the plain way a range has to be to hold in 80% of the cases left out. Never narrower. */
export function widened(misses: readonly Miss[], way: Way): number {
  const steps = Array.from({ length: 61 }, (_, i) => 1 + i / 20), enough = steps.find((by) => heldBy(misses, way, VIEWS["others left"], ALL, by).held >= 0.8);
  if (enough === undefined) throw new Error("even ranges four times as wide do not hold in 80% of the cases");
  return enough;
}

export type Held = { readonly cases: number; readonly held: number; readonly width: number };
export type Corrected = { readonly asItWas: number; readonly corrected: number };

/** What a test may see of the other misses. */
export type View = (misses: readonly Miss[], tested: Miss) => Miss[];
export const VIEWS = {
  /** All other reports, the later ones too, but not the two before and after: they share most of the shocks. */
  "others left": (misses, { report }) => misses.filter((m) => Math.abs(m.report - report) > 2),
  /** Only what had come before the year of the report. */
  "known then": (misses, { report }) => misses.filter((m) => m.report + m.ahead < report),
} as const satisfies Record<string, View>;

/** Which years ahead to look at. */
export type Years = (ahead: number) => boolean;
const ALL: Years = () => true;

/** Every case that would get a range today, with what the misses in view say about it. */
const tested = (misses: readonly Miss[], way: Way, view: View, years: Years, wider = 1) => misses
  .filter((m) => years(m.ahead) && m.ahead <= longest(misses)).flatMap((m) => {
  const seen = view(misses, m);
  return seen.length < ENOUGH ? [] : [{ miss: m.miss, said: stretched(WAYS[way](seen, m.ahead), wider) }];
});

/** Share of cases inside the range that the others give. */
export function heldBy(misses: readonly Miss[], way: Way, view: View = VIEWS["others left"], years = ALL, wider = 1): Held {
  const cases = tested(misses, way, view, years, wider);
  return {
    cases: cases.length,
    held: average(cases.map(({ miss, said }) => (miss >= said.low && miss <= said.high ? 1 : 0))),
    width: average(cases.map(({ said }) => said.high - said.low)),
  };
}

/** Average distance from what came, with and without taking off the average miss of the others. */
export function correctedBy(misses: readonly Miss[], way: Way, view: View = VIEWS["others left"], years = ALL): Corrected {
  const cases = tested(misses, way, view, years);
  return { asItWas: average(cases.map(({ miss }) => Math.abs(miss))), corrected: average(cases.map(({ miss, said }) => Math.abs(miss - said.mean))) };
}

/** The way whose ranges for our method held closest to 80%, on average over the three targets. */
export function closest(misses: readonly Miss[]): Way {
  const distance = (way: Way) => average(TARGETS_TESTED.map((target) => Math.abs(heldBy(only(misses, OURS, target), way).held - 0.8)));
  return (Object.keys(WAYS) as Way[]).map((way) => ({ way, off: distance(way) })).sort((a, b) => a.off - b.off)[0]!.way;
}

export const average = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;

function main(): void {
  const misses = pastMisses(), chosen = closest(misses), percent = (x: number, digits = 2) => (100 * x).toFixed(digits);
  const GROUPS: Readonly<Record<string, Years>> = { "1 to 2": (h) => h <= 2, "3 to 5": (h) => h > 2 && h < 6, "6 and more": (h) => h > 5, all: ALL };
  const test = (own: readonly Miss[], way: Way, view: keyof typeof VIEWS, years?: Years) => {
    const { cases, held, width } = heldBy(own, way, VIEWS[view], years), { asItWas, corrected } = correctedBy(own, way, VIEWS[view], years);
    return `${cases} cases, held ${percent(held, 0)}%, width ${percent(width)}, miss ${percent(asItWas)}, corrected ${percent(corrected)}`;
  };
  console.log(`chosen: ${chosen}`);
  for (const target of [...TARGETS_TESTED, "level"] as const) {
    const own = only(misses, OURS, target), wider = widened(own, chosen);
    console.log(`\n${target}: up to ${longest(own)} years ahead; ${wider} times as wide the ranges hold in 80% of the cases left out, ` +
      `with only the misses known then in ${percent(heldBy(own, chosen, VIEWS["known then"], ALL, wider).held, 0)}%`);
    for (const way of Object.keys(WAYS) as Way[]) console.log(`  ${way}: ${test(own, way, "others left")}`);
    for (const view of Object.keys(VIEWS) as (keyof typeof VIEWS)[]) {
      for (const [name, years] of Object.entries(GROUPS)) console.log(`  ${chosen}, ${view}, ${name} years ahead: ${test(own, chosen, view, years)}`);
    }
    for (const method of METHODS) {
      const said = [1, 2, 4, 9].map((ahead) => {
        const { low, mean, high } = expected(only(misses, method, target), ahead, chosen)!;
        return `${ahead}: ${[low, mean, high].map((x) => percent(x)).join(" ")}`;
      });
      console.log(`  ${method}, low, average and high miss by years ahead: ${said.join("; ")}`);
    }
  }
}

if (import.meta.main) main();
