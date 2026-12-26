// Paired-run policy reform view for Germany's pension system: one lever at a time and combined.
// Prints the tables of PENSION-REFORMS.md:   node views/pension-reforms.ts
import { readFileSync } from "node:fs";
import { openSources, type Sources } from "../cases/de/forecast.ts";
import { evaluateReform, interactionOf, REFORMS, REPORTED, type MetricDiff, type ReformResult } from "../cases/de/reforms.ts";

export const DRAWS = 30, SEED = 20261226;

export type NamedResult = { readonly name: string; readonly result: ReformResult };

export function runAll(sources: Sources, n = DRAWS, seed = SEED): NamedResult[] {
  return Object.entries(REFORMS).map(([name, reform]) => ({ name, result: evaluateReform(sources, reform, { n, seed }) }));
}

const signed = (x: number, digits: number): string => {
  const rounded = Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x;
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(digits)}`;
};

const ppRange = ({ apart, together }: MetricDiff): string =>
  `${signed(100 * apart.middle, 1)} (${signed(100 * apart.low, 1)} to ${signed(100 * apart.high, 1)}; `
  + `linked ${signed(100 * together.low, 1)} to ${signed(100 * together.high, 1)})`;

const euroRange = ({ apart, together }: MetricDiff): string =>
  `${signed(apart.middle, 0)} (${signed(apart.low, 0)} to ${signed(apart.high, 0)}; `
  + `linked ${signed(together.low, 0)} to ${signed(together.high, 0)})`;

export function effectTable(results: readonly NamedResult[], year: (typeof REPORTED)[number]): string {
  const head = [
    "Reform",
    "Rate, pp",
    "Level, pp",
    "Federal money, pp of pay",
    "Worker net, €/mo (2026)",
    "Pensioner net, €/mo (2026)",
    "Main driver (rate)",
  ];
  const rows = results.map(({ name, result }) => {
    const row = result.byYear[year]!;
    return [
      name,
      ppRange(row.rate),
      ppRange(row.level),
      ppRange(row.federal),
      euroRange(row.workerNet),
      euroRange(row.pensionerNet),
      row.rate.driver,
    ];
  });
  return [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

export function interactionTable(sources: Sources): string {
  const floor = REFORMS["Keep 48% floor permanently (§ 291b)"]!;
  const age69 = REFORMS["Retirement age to 69 (+1 mo/cohort from 1965)"]!;
  const combined = REFORMS["Combined: 48% floor + retirement age to 69"]!;
  const head = ["Year", "Metric", "Combined", "Sum of single levers", "Interaction"];
  const rows = REPORTED.flatMap((year) => {
    const inter = interactionOf(sources, combined, [floor, age69], year);
    const pp = (label: string, item: { readonly combined: number; readonly sumOfParts: number; readonly interaction: number }) =>
      [String(year), label, signed(100 * item.combined, 2), signed(100 * item.sumOfParts, 2), signed(100 * item.interaction, 2)];
    const eur = (label: string, item: { readonly combined: number; readonly sumOfParts: number; readonly interaction: number }) =>
      [String(year), label, signed(item.combined, 0), signed(item.sumOfParts, 0), signed(item.interaction, 0)];
    return [
      pp("Contribution rate, pp", inter.rate),
      pp("Pension level, pp", inter.level),
      pp("Federal money, pp of pay", inter.federal),
      eur("Pensioner net, €/mo (2026)", inter.pensionerNet),
    ];
  });
  return [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

/** The questions of WHAT-IF.md that ask for the same as a reform here. */
const SAME_QUESTION: Readonly<Record<string, string>> = {
  "Keep 48% floor permanently (§ 291b)": "level-48-for-good",
  "Retirement age to 69 (+1 mo/cohort from 1965)": "retirement-age-69",
  "Cap contribution rate at 20% (§ 287 (2))": "contribution-rate-at-most-20",
  "100,000 more net migrants a year": "migration-100000-lower",
};

/** Middle and range of the draws, single years, next to the saved answers in views/what-if/. */
export function comparisonTable(results: readonly NamedResult[]): string {
  const head = ["Reform", "Year", "Rate here, pp", "Rate in WHAT-IF.md, pp", "Level here, pp", "Level in WHAT-IF.md, pp"];
  const short = ({ apart }: MetricDiff) => `${signed(100 * apart.middle, 1)} (${signed(100 * apart.low, 1)} to ${signed(100 * apart.high, 1)})`;
  const rows = Object.entries(SAME_QUESTION).flatMap(([name, question]) => {
    const { byYear } = results.find((one) => one.name === name)!.result;
    const text = readFileSync(new URL(`what-if/${question}.md`, import.meta.url), "utf8");
    const there = (item: string, year: number): string => {
      const row = text.slice(text.indexOf(`**${item}** (`)).split("\n").find((line) => line.startsWith(`| ${year} |`));
      if (!row) throw new Error(`${question}.md has no ${item} for ${year}`);
      const [, , , , , middle, range] = row.split("|").map((cell) => cell.trim());
      return `${middle} (${range})`;
    };
    return REPORTED.map((year) => [`[${name}](what-if/${question}.md)`, String(year),
      short(byYear[year]!.rate), there("Contribution rate", year), short(byYear[year]!.level), there("Pension level", year)]);
  });
  return [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

if (import.meta.main) {
  const sources = openSources(), all = runAll(sources);
  for (const year of REPORTED) {
    console.log(`\n## ${year}\n`);
    console.log(effectTable(all, year));
  }
  console.log(`\n## Next to WHAT-IF.md\n\n${comparisonTable(all)}`);
  console.log("\n## Interaction\n");
  console.log(interactionTable(sources));
}
