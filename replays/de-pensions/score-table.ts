// Scores forecasts against what came. Pure functions: whoever calls decides which reports and which outcomes may be looked at.
import { hit, intervalScore, rangeOf, skill, type Range, type Skill } from "../../packages/runner/index.ts";
import { TARGETS, type Outcomes, type Target } from "./outcomes.ts";
import type { Ranges, Said } from "./rivals.ts";

export type Forecast = {
  /** Name of a choice, or one of the rivals. */
  readonly method: string;
  readonly report: number;
  readonly published: string;
  /** The year of the report first. */
  readonly said: readonly Said[];
  readonly ranges: ReadonlyMap<number, Ranges>;
};

/** One forecast year of one target, with what came. */
export type Case = {
  readonly method: string;
  readonly report: number;
  readonly published: string;
  readonly target: Target;
  readonly year: number;
  readonly ahead: number;
  readonly said: number;
  /** What it says for the year of the report. */
  readonly now: number;
  readonly came: number;
  /** Day on which the outcome was printed. */
  readonly known: string;
  /** Pension value: share of what came. The others: points as a share. Above 0 means too high. */
  readonly miss: number;
  readonly range?: Range | undefined;
};

export const REPORT = "report", NO_CHANGE = "no change";
export const AHEAD = [1, 2, 5, 10] as const;
/** The two targets that decide. */
export const DECIDING = ["value", "covering"] as const;

/** Years after that of the report, up to `until`. */
export const casesOf = (forecasts: readonly Forecast[], outcomes: Outcomes, until: number): Case[] =>
  forecasts.flatMap(({ method, report, published, said, ranges }) => said.filter(({ year }) => year > report && year <= until).flatMap((then) =>
    TARGETS.flatMap((target): Case[] => {
      const outcome = outcomes[target].get(then.year);
      if (!outcome) return [];
      const { value: came, published: known } = outcome, miss = missOf(target, then[target], came);
      const range = ranges.get(then.year)?.[target];
      const { year } = then, now = said[0]![target];
      return [{ method, report, published, target, year, ahead: year - report, said: then[target], now, came, known, miss, range }];
    })));

const missOf = (target: Target, said: number, came: number): number => (target === "value" ? said / came - 1 : said - came);

const mean = (list: readonly number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;
/** Average distance from what came; undefined without cases. */
export const averageMiss = (cases: readonly Case[]): number | undefined => (cases.length ? mean(cases.map((c) => Math.abs(c.miss))) : undefined);

/** Neighbouring forecasts share their shocks, so two target years together count as one case when it is asked how sure a difference is. */
export const blockOf = ({ year }: Pick<Case, "year">): number => Math.floor(year / 2);

export type Score = {
  readonly method: string;
  /** Average miss of value and covering rate, each divided by that of the report. Below 1 is better than the report. */
  readonly together: number;
  /** The same if every block of two target years has the same weight, as in `better`. */
  readonly byBlocks: number;
  /** Compared with the report. */
  readonly better: Readonly<Record<(typeof DECIDING)[number], Skill>>;
  /** Average miss by years ahead; 0 stands for all years. */
  readonly misses: Readonly<Record<Target, ReadonlyMap<number, number | undefined>>>;
  /** For next year: miss of the rise of the pension value, in points. */
  readonly rise: number;
};

/** All methods on the same cases, best first. The report must be among them. */
export function scores(cases: readonly Case[]): Score[] {
  const methods = Map.groupBy(cases, (c) => c.method);
  const of = (method: string, target: Target) => methods.get(method)!.filter((c) => c.target === target);
  const key = (list: readonly Case[]) => list.map((c) => `${c.report} ${c.year}`).join();
  return [...methods.keys()].map((method): Score => {
    const compared = DECIDING.map((target) => {
      const [own, theirs] = [of(method, target), of(REPORT, target)];
      if (key(own) !== key(theirs)) throw new Error(`${method} and the report are not scored on the same cases`);
      return { ratio: averageMiss(own)! / averageMiss(theirs)!, better: skill(sizes(own), sizes(theirs), own.map(blockOf)) };
    });
    const [value, covering] = compared.map(({ better }) => better) as [Skill, Skill];
    const missesOf = (target: Target) => byAhead(of(method, target));
    const misses = { value: missesOf("value"), covering: missesOf("covering"), rate: missesOf("rate"), level: missesOf("level") };
    return {
      method, misses, better: { value, covering },
      together: mean(compared.map(({ ratio }) => ratio)),
      byBlocks: mean(compared.map(({ better }) => 1 - better.better)),
      rise: mean(of(method, "value").filter((c) => c.ahead === 1).map(riseMiss)),
    };
  }).sort((a, b) => a.together - b.together);
}

const sizes = (cases: readonly Case[]): number[] => cases.map((c) => Math.abs(c.miss));
const byAhead = (cases: readonly Case[]): Map<number, number | undefined> =>
  new Map([[0, averageMiss(cases)], ...AHEAD.map((ahead): [number, number | undefined] => [ahead, averageMiss(cases.filter((c) => c.ahead === ahead))])]);

/** Both rises start from the value of the report's year, which everybody knew. */
const riseMiss = ({ said, came, now }: Case): number => Math.abs(said - came) / now;

/** Fewer past misses than this say nothing about the tails (packages/runner/ranges.ts). */
const ENOUGH = 9;

/**
 * An 80% range from how far the same method was off in earlier reports, as far as anybody could know that on the day of this one. There are few of them, so
 * misses of all distances are pooled, taken to grow with the root of the years ahead, and counted to both sides. Undefined with too few.
 */
export function rangeFromMisses(cases: readonly Case[], now: Pick<Case, "method" | "target" | "report" | "published" | "ahead" | "said">): Range | undefined {
  const known = cases.filter((c) => c.method === now.method && c.target === now.target && c.report < now.report && c.known <= now.published);
  if (known.length < ENOUGH) return undefined;
  const perRoot = known.map((c) => Math.abs(c.miss) / Math.sqrt(c.ahead));
  const away = rangeOf([...perRoot, ...perRoot.map((x) => -x)]).high * Math.sqrt(now.ahead) * (now.target === "value" ? now.said : 1);
  return { low: now.said - away, middle: now.said, high: now.said + away };
}

export type RangeScore = { readonly cases: number; readonly score: number; readonly held: number; readonly width: number };

/** Width plus ten times the distance outside, in the units of `miss`. Undefined without cases. */
export function scoreRanges(cases: readonly Case[]): RangeScore | undefined {
  if (cases.length === 0) return undefined;
  const rated = cases.map(({ target, range, came }) => {
    if (!range) throw new Error("a case without a range cannot be scored");
    const unit = target === "value" ? came : 1;
    const scaled = { low: range.low / unit, middle: range.middle / unit, high: range.high / unit };
    return { score: intervalScore(scaled, came / unit), held: hit(range, came), width: scaled.high - scaled.low };
  });
  const of = (name: "score" | "held" | "width") => mean(rated.map((r) => r[name]));
  return { cases: cases.length, score: of("score"), held: of("held"), width: of("width") };
}
