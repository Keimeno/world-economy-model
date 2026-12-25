// Prints the tables of blocks/work/README.md: node replays/work/results.ts
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import { contributors } from "../../blocks/work/contributors.ts";
import { rates, SETTINGS } from "../../blocks/work/rates.ts";
import { AHEAD, bias, counted, held, mean, miss, type Case } from "../../blocks/work/replay.ts";
import { count, employees, gap, germanCases, germanHistory, germanLaw, history, official, paidEmployees, payOf } from "../../cases/de/work.ts";
import { abroadCases, at, at65, choice, TREND_KEPT, TREND_YEARS } from "./abroad.ts";

const percent = (x: number, digits = 1): string => (100 * x).toFixed(digits);

const own = (year: number) => paidEmployees(year) / paidEmployees(2005),
  theirs = (year: number, kind: "printed" | "corrected") => official.get(year)![kind] / official.get(2005)![kind];

function printIndex(): void {
  console.log("Official and own index, 2005 = 100");
  console.log("year: printed, corrected, own | change over the year: corrected, own, difference | on unemployment benefit, million");
  for (const year of official.keys()) {
    const change = year === 2005 ? [0, 0] as const : [theirs(year, "corrected") / theirs(year - 1, "corrected") - 1, own(year) / own(year - 1) - 1] as const;
    const benefit = count("ba-benefit-2026", "drawing_benefit_year", year, "both", "all") / 1e6;
    console.log(year, percent(theirs(year, "printed")), percent(theirs(year, "corrected")), percent(own(year)), "|", ...change.map((x) => percent(x)),
      percent(change[1] - change[0]), "|", benefit.toFixed(2));
  }
  console.log(2025, "own", percent(own(2025)), "with pay levels of 2024",
    percent(counted(employees, payOf(2024), 2025) / counted(employees, payOf(2024), 2005)));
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

printIndex();
console.log("gap 2005 to 2017", Object.entries(gap()).map(([k, v]) => `${k} ${percent(v)}`).join(", "));
printAbroad();
printGermany();
printNext();
