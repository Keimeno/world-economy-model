// Prints the tables of README.md: node blocks/work/results.ts
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import { projectWithRanges } from "../people/ranges.ts";
import { contributors } from "./contributors.ts";
import { rates, SETTINGS, type Settings } from "./rates.ts";
import { AHEAD, bias, counted, held, mean, miss, replay, STARTS, type Case, type LawKnown } from "./replay.ts";
import { abroad, count, employees, germanHistory, history, official, payOf, people } from "./test-data.ts";

const percent = (x: number, digits = 1): string => (100 * x).toFixed(digits);
export const germanLaw: LawKnown = (year) => lawKnownOn(`${year}-12-31`).retirementAge;
const pay = payOf(2003), germany = { people, history, pay }, came = (year: number) => counted(employees, pay, year);

export const germanCases = (settings?: Settings, law = germanLaw): Case[] =>
  AHEAD.flatMap((ahead) => STARTS.map((start) => replay(germany, came, law, start, ahead, settings)));

/** Everybody counts the same abroad: there is no pay by age for these countries. */
const same = { men: new Float64Array(101).fill(1), women: new Float64Array(101).fill(1) }, at65: LawKnown = () => () => 65 * 12;
/** Starts with ten known years before them, so that every trend length meets the same cases. */
export function abroadCases(settings: Settings): Case[] {
  return abroad().flatMap((place) => {
    const { shares } = place.history, has = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i).every((y) => shares.has(y));
    const total = (year: number) => ["men", "women"].reduce((sum, sex) => sum + place.employees.get(year)![sex as "men"].reduce((a, b) => a + b, 0), 0);
    return AHEAD.flatMap((ahead) =>
      [...shares.keys()].filter((y) => has(y - 10, y + ahead)).map((start) => replay({ ...place, pay: same }, total, at65, start, ahead, settings)));
  });
}
const at = (cases: readonly Case[], ahead: number) => cases.filter((c) => c.ahead === ahead);
export const TREND_YEARS = [5, 8, 10] as const, TREND_KEPT = [0.8, 0.9, 0.95] as const;
/** Average miss over the four horizons: the number by which the rule was chosen. */
export const choice = (cases: readonly Case[], of: "rule" | "stays" = "rule"): number => mean(AHEAD.map((ahead) => miss(at(cases, ahead), of)));

const own = (year: number) => came(year) / came(2005),
  theirs = (year: number, kind: "printed" | "corrected") => official.get(year)![kind] / official.get(2005)![kind];

function printIndex(): void {
  console.log("Official and own index, 2005 = 100\nyear: printed, corrected, own | change over the year: corrected, own, difference | on unemployment benefit, million");
  for (const year of official.keys()) {
    const change = year === 2005 ? [0, 0] as const : [theirs(year, "corrected") / theirs(year - 1, "corrected") - 1, own(year) / own(year - 1) - 1] as const;
    const benefit = count("ba-benefit-2026", "drawing_benefit_year", year, "both", "all") / 1e6;
    console.log(year, percent(theirs(year, "printed")), percent(theirs(year, "corrected")), percent(own(year)), "|", ...change.map((x) => percent(x)),
      percent(change[1] - change[0]), "|", benefit.toFixed(2));
  }
  console.log(2025, "own", percent(own(2025)), "with pay levels of 2024",
    percent(counted(employees, payOf(2024), 2025) / counted(employees, payOf(2024), 2005)));
}

/** The gap to the official index, 2005 to 2017, in the insurance's own figures. */
export function gap(): { readonly heads: number; readonly pay: number; readonly others: number; readonly official: number } {
  const of = (year: number) => {
    const parts = ["DE-W", "DE-E"].map((place) => {
      const [people, pay] = ["insured_employees_in_year",
        "insured_pay_in_year"].map((figure) => count("drv-series-2019", figure, year, "both", "all", place)) as [number, number];
      return { people, sum: people * pay };
    });
    const people = parts[0]!.people + parts[1]!.people, sum = parts[0]!.sum + parts[1]!.sum;
    return { people, pay: sum / people / count("btd-21-8020", "average_pay", year, "both", "all"), all: (official.get(year)!.insuredPay * 1e6) / sum };
  };
  const then = of(2005), now = of(2017);
  return { heads: now.people / then.people - 1, pay: now.pay / then.pay - 1, others: now.all / then.all - 1, official: theirs(2017, "corrected") - 1 };
}

function printAbroad(): void {
  console.log("\n34 other countries, average miss in % after", AHEAD.join(", "), "years, and the average of the four");
  TREND_YEARS.forEach((trendYears, i) => TREND_KEPT.forEach((trendKept, k) => {
    const cases = abroadCases({ trendYears, trendKept }),
      line = (of: "rule" | "stays") => [...AHEAD.map((h) => percent(miss(at(cases, h), of), 2)), "|", percent(choice(cases, of), 2)];
    if (i + k === 0) console.log("stays as it is", ...line("stays"), "| cases", ...AHEAD.map((h) => at(cases, h).length));
    console.log(trendYears, trendKept, ...line("rule"), "| in range", ...AHEAD.map((h) => percent(held(at(cases, h)), 0)));
  }));
}

function printGermany(): void {
  console.log("\nGermany, starts 2005 to 2014\nyears ahead: miss rule, stays | mean miss with sign | in range | width of range");
  const cases = germanCases(), signs = (c: readonly Case[]) =>
    c.map((x) => `${x.start}: ${percent(x.rule / x.came - 1)} / ${percent(x.stays / x.came - 1)}`).join(", ");
  for (const h of AHEAD) {
    const c = at(cases, h);
    console.log(h, percent(miss(c, "rule"), 2), percent(miss(c, "stays"), 2), "|", percent(bias(c, "rule"), 2), percent(bias(c, "stays"), 2), "|",
      percent(held(c), 0), "|", percent(mean(c.map((x) => (x.high - x.low) / x.rule))));
    console.log("  ", signs(c));
  }
  console.log("against the official contributors at final average pay");
  for (const h of AHEAD) {
    const c = at(cases, h).filter((x) => official.has(x.start + h)).map((x) =>
      ({ ...x, came: official.get(x.start + h)!.corrected / official.get(x.start)!.corrected }));
    console.log(h, `(${c.length})`, percent(miss(c, "rule"), 2), percent(miss(c, "stays"), 2), "|", percent(bias(c, "rule"), 2),
      percent(bias(c, "stays"), 2), "|", percent(held(c), 0));
  }
  const old = at(germanCases(SETTINGS, at65), 10), withLaw = at(cases, 10);
  console.log("rising retirement age adds after 10 years:", withLaw.map((c, i) => `${c.start}: ${percent(c.rule - old[i]!.rule, 2)}`).join(", "));
}

function printNext(): void {
  const start = 2025, to = 2040, outlook = rates(history, start, germanLaw(start)), future = projectWithRanges(germanHistory, start, to).middle;
  const [low, middle, high, stays] = [outlook.at(-1), outlook.middle, outlook.at(1),
    () => outlook.middle(start)].map((r) => contributors(future, r, payOf(2024)));
  console.log(`\nFrom ${start}, people as in the middle of the block people: index low, middle, high, stays`);
  for (let year = start; year <= to; year += year < 2030 ? 1 : 5) console.log(year, ...[low, middle, high, stays].map((x) => percent(x![year - start]!)));
}

if (import.meta.main) {
  printIndex();
  console.log("gap 2005 to 2017", Object.entries(gap()).map(([k, v]) => `${k} ${percent(v)}`).join(", "));
  printAbroad();
  printGermany();
  printNext();
}
