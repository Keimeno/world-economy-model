// The sums of the experiment "technology and jobs": least squares, the four versions, errors over countries, ranges and the verdict (RULES-program.md).
// It reads no file. The same code scores the choosing and the locked countries.
import { average, rangeOf, type Shock, type Skill, skill } from "../../packages/runner/index.ts";

export type Case = {
  readonly country: string;
  readonly industry: string;
  /** Start of the case. Cases of the same industry and period are compared with each other. */
  readonly period: string;
  /** Growth of the outcome in logs per year: what is forecast. */
  readonly growth: number;
  /** The same over the years before. */
  readonly trend: number;
  /** Growth of all other industries in the same country over the years that are forecast. Missing where the rules leave it out. */
  readonly rest?: number;
  /** Use of the technology, one number or (AI) level and rise. */
  readonly use: readonly number[];
  readonly crossesBorders: boolean;
  readonly richer: boolean;
};

export type Version = 1 | 2 | 3 | 4;
export const VERSIONS: Readonly<Record<Version, string>> = {
  1: "same effect everywhere", 2: "trading industries and others", 3: "richer and poorer half", 4: "no effect of use" };

// ---------- least squares

/** Solves a square system by elimination with row exchange. */
function solve(matrix: readonly (readonly number[])[], right: readonly number[]): number[] {
  const n = right.length, rows = matrix.map((row, i) => [...row, right[i]!]);
  for (let column = 0; column < n; column++) {
    let best = column;
    for (let row = column + 1; row < n; row++) if (Math.abs(rows[row]![column]!) > Math.abs(rows[best]![column]!)) best = row;
    if (!(Math.abs(rows[best]![column]!) > 1e-10)) throw new Error("two of the parts say the same thing, so their effects cannot be told apart");
    [rows[column], rows[best]] = [rows[best]!, rows[column]!];
    for (let row = 0; row < n; row++) {
      if (row === column) continue;
      const share = rows[row]![column]! / rows[column]![column]!;
      for (let k = column; k <= n; k++) rows[row]![k]! -= share * rows[column]![k]!;
    }
  }
  return rows.map((row, i) => row[n]! / row[i]!);
}

/** Coefficients that make the sum of squared misses smallest. Columns are brought to the same size first, so that units do not matter. */
export function leastSquares(rows: readonly (readonly number[])[], outcomes: readonly number[]): number[] {
  const width = rows[0]!.length;
  if (rows.length <= width) throw new Error(`${rows.length} cases cannot settle ${width} numbers`);
  const size = Array.from({ length: width }, (_, k) => Math.sqrt(rows.reduce((sum, row) => sum + row[k]! ** 2, 0) / rows.length) || 1);
  const scaled = rows.map((row) => row.map((value, k) => value / size[k]!));
  const products = size.map((_, a) => size.map((_, b) => scaled.reduce((sum, row) => sum + row[a]! * row[b]!, 0) / rows.length));
  const right = size.map((_, a) => scaled.reduce((sum, row, i) => sum + row[a]! * outcomes[i]!, 0) / rows.length);
  return solve(products, right).map((value, k) => value / size[k]!);
}

// ---------- versions

const groupOf = (version: Version, entry: Case): number =>
  version === 2 ? (entry.crossesBorders ? 0 : 1) : version === 3 ? (entry.richer ? 0 : 1) : 0;
const groupsOf = (version: Version): readonly string[] =>
  version === 1 ? [""] : version === 2 ? [", trading industries", ", all others"] : version === 3 ? [", richer half", ", poorer half"] : [];

/** Growth of the same industry over the same years, average of the learning countries other than the country itself. */
function elsewhere(entry: Case, learned: readonly Case[]): number {
  let sum = 0, count = 0;
  for (const other of learned) {
    if (other.industry !== entry.industry || other.period !== entry.period || other.country === entry.country) continue;
    sum += other.growth;
    count += 1;
  }
  if (count === 0) throw new Error(`no learning country has ${entry.industry} ${entry.period} besides ${entry.country}`);
  return sum / count;
}

function parts(entry: Case, version: Version, learned: readonly Case[]): number[] {
  const base = [1, entry.trend, elsewhere(entry, learned), ...(entry.rest === undefined ? [] : [entry.rest])];
  return [...base, ...groupsOf(version).flatMap((_, group) => entry.use.map((value) => groupOf(version, entry) === group ? value : 0))];
}

/** Names of the coefficients, in the order of `parts`. */
export const namesOf = (entry: Case, version: Version, useNames: readonly string[]): string[] => [
  "constant", "own trend", "same industry elsewhere", ...(entry.rest === undefined ? [] : ["other industries of the country"]),
  ...groupsOf(version).flatMap((group) => useNames.map((name) => `${name}${group}`))];

export type Fit = { readonly version: Version; readonly learned: readonly Case[]; readonly coefficients: readonly number[] };

export const fit = (learned: readonly Case[], version: Version): Fit =>
  ({ version, learned, coefficients: leastSquares(learned.map((entry) => parts(entry, version, learned)), learned.map((entry) => entry.growth)) });

export const forecast = ({ version, learned, coefficients }: Fit, entry: Case): number =>
  parts(entry, version, learned).reduce((sum, value, k) => sum + value * coefficients[k]!, 0);

// ---------- what is learned: effects with errors, misses without the country itself, range

/** 95% limit of Student's t: beyond it on either side lies 5%. Worked out by adding up the curve in small steps of the angle t = sqrt(df) tan(angle). */
export function limit95(freedom: number): number {
  const steps = 20000, step = Math.PI / 2 / steps;
  const height = (i: number) => Math.cos((i + 0.5) * step) ** (freedom - 1);
  let total = 0;
  for (let i = 0; i < steps; i++) total += height(i);
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const next = sum + height(i);
    if (next >= 0.95 * total) return Math.sqrt(freedom) * Math.tan((i + (0.95 * total - sum) / height(i)) * step);
    sum = next;
  }
  throw new Error("no limit found");
}

export type Effect = { readonly name: string; readonly value: number; readonly error: number; readonly limit: number };
export const differs = ({ value, error, limit }: Effect): boolean => Math.abs(value) > limit * error;

export type Learned = {
  readonly fit: Fit;
  readonly effects: readonly Effect[];
  /** Outcome less forecast for every learning case, forecast without its country. */
  readonly misses: readonly number[];
  readonly low: number;
  readonly high: number;
};

export const countriesOf = (cases: readonly Case[]): string[] => [...new Set(cases.map((entry) => entry.country))];

export function learn(cases: readonly Case[], version: Version, useNames: readonly string[]): Learned {
  const whole = fit(cases, version), countries = countriesOf(cases), n = countries.length;
  const without = new Map(countries.map((country) => [country, fit(cases.filter((entry) => entry.country !== country), version)]));
  const misses = cases.map((entry) => entry.growth - forecast(without.get(entry.country)!, entry));
  const effects = namesOf(cases[0]!, version, useNames).map((name, k) => {
    const values = countries.map((country) => without.get(country)!.coefficients[k]!), middle = values.reduce((sum, value) => sum + value, 0) / n;
    const error = Math.sqrt(((n - 1) / n) * values.reduce((sum, value) => sum + (value - middle) ** 2, 0));
    return { name, value: whole.coefficients[k]!, error, limit: limit95(n - 1) };
  });
  const { low, high } = rangeOf(misses);
  return { fit: whole, effects, misses, low, high };
}

// ---------- scoring

/** Which cases share a shock: those of a country, or those of a period. */
export type ShockBy = "country" | "period";
const shocksOf = (cases: readonly Case[], by: ShockBy): Shock[] => cases.map((entry) => entry[by]);

export type Misses = Readonly<Record<string, readonly number[]>>;
/** The two rivals. */
export const rivals = (cases: readonly Case[]): { readonly noChange: number[]; readonly sameTrend: number[] } => ({
  noChange: cases.map((entry) => Math.abs(entry.growth)), sameTrend: cases.map((entry) => Math.abs(entry.growth - entry.trend)) });

export const missesOf = (learned: Learned, cases: readonly Case[]): number[] =>
  cases.map((entry) => Math.abs(entry.growth - forecast(learned.fit, entry)));

export type Against = Skill & { readonly closer: "yes" | "within chance" | "no" };
const against = (own: readonly number[], rival: readonly number[], shocks: readonly Shock[]): Against => {
  const result = skill(own, rival, shocks);
  return { ...result, closer: result.better <= 0 ? "no" : result.better > result.standardError ? "yes" : "within chance" };
};

export type Score = {
  readonly version: Version;
  readonly miss: number;
  readonly missNoChange: number;
  readonly missSameTrend: number;
  readonly noChange: Against;
  readonly sameTrend: Against;
  /** Not counted: the same comparisons with errors over countries, and against version 4. */
  readonly byCountry: { readonly noChange: Against; readonly sameTrend: Against };
  readonly expectationOnly: Against | null;
  readonly held: number;
  readonly cases: number;
  readonly countries: number;
};

export function score(learned: Learned, expectationOnly: Learned, cases: readonly Case[], by: ShockBy): Score {
  const own = missesOf(learned, cases), { noChange, sameTrend } = rivals(cases), shocks = shocksOf(cases, by), countries = shocksOf(cases, "country");
  const held = cases.filter((entry) => {
    const off = entry.growth - forecast(learned.fit, entry);
    return off >= learned.low && off <= learned.high;
  }).length / cases.length;
  return {
    version: learned.fit.version, miss: average(own, shocks), missNoChange: average(noChange, shocks), missSameTrend: average(sameTrend, shocks),
    noChange: against(own, noChange, shocks), sameTrend: against(own, sameTrend, shocks),
    byCountry: { noChange: against(own, noChange, countries), sameTrend: against(own, sameTrend, countries) },
    expectationOnly: learned.fit.version === 4 ? null : against(own, missesOf(expectationOnly, cases), shocks),
    held, cases: cases.length, countries: countriesOf(cases).length };
}

/** By the letter: closer than both rivals by more than one standard error, and 70 to 90% of the ranges hold. */
export function verdict({ noChange, sameTrend, held }: Score): { readonly passed: boolean; readonly reasons: readonly string[] } {
  const reasons = [["no change", noChange] as const, ["the same trend", sameTrend] as const].flatMap(([name, { closer }]) =>
    closer === "yes" ? [] : [closer === "no" ? `not closer than "${name}"` : `closer than "${name}", but within chance`]);
  if (held < 0.7 || held > 0.9) reasons.push(`${(100 * held).toFixed(0)}% of the ranges held instead of 70 to 90%`);
  return { passed: reasons.length === 0, reasons };
}

/** Smallest miss in the choosing countries. All versions are compared with the same rival, so its miss does not change the order. */
export const choose = (scores: readonly Score[]): Version => scores.toSorted((a, b) => a.miss - b.miss || b.version - a.version)[0]!.version;

/** Use helps only if the chosen version has an effect of use and is closer than the expectation alone by more than one standard error. */
export const useHelps = ({ expectationOnly }: Score): boolean => expectationOnly?.closer === "yes";
