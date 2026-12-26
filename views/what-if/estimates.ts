// Our answers next to official estimates of the same measures: node views/what-if/estimates.ts prints the tables of views/WHAT-IF.md.
import { readFileSync } from "node:fs";
import { openSources } from "../../cases/de/forecast.ts";
import { compare, type Compared, type Effect } from "./compare.ts";
import { cases } from "./papers.ts";

/** A gap up to this many points of the contribution rate counts as the same. */
export const SAME = 0.2;

const shown = (x: number | undefined, digits: number): string => {
  if (x === undefined) return "";
  const text = x.toFixed(digits);
  return Number(text) === 0 ? text.replace("-", "") : x > 0 ? `+${text}` : text;
};
const gap = ({ official, ours }: Compared["found"][number], step: number): number | undefined =>
  (official.rate === undefined ? undefined : Math.abs(ours[step]!.rate - official.rate));
const HAIR = 1e-9;
/** The first step that comes as close as SAME, 1 for the first; "open" if none does. */
export function closedBy(row: Compared["found"][number]): string {
  if (row.official.rate === undefined) return "no official rate";
  const step = row.ours.findIndex((_, i) => gap(row, i)! <= SAME + HAIR);
  return step === -1 ? "open" : step === 0 ? "yes" : `yes, step ${step + 1}`;
}

export function table(compared: readonly Compared[]): string {
  const lines = compared.flatMap(({ what, doc, steps, found }) => found.flatMap((row, i) => steps.map(({ name }, step) => {
    const first = step === 0, { year, official, ours } = row, when = typeof year === "number" ? year : `${year[0]}, ours ${year[1]}`;
    const of = (item: keyof Effect, digits: number) => `${first ? shown(official[item], 1) : ""} | ${shown(ours[step]![item], digits)}`;
    const measure = first && i === 0 ? [what, doc] : ["", ""], run = steps.length > 1 ? `${step + 1}. ${name}` : name;
    return `| ${[...measure, first ? when : "", run, of("rate", 2), of("level", 2), of("federal", 1), first ? closedBy(row) : ""].join(" | ")} |`;
  })));
  return ["| Measure | Paper | Year | Our run | Rate, paper | Rate, ours | Level, paper | Level, ours | Federal, paper | Federal, ours | Same? |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |", ...lines].join("\n");
}

/** How many printed rates we meet at once, after further steps, or not. `large`: only those of at least 0.3 points; smaller ones are met too easily. */
export function counted(compared: readonly Compared[], large = false): { readonly met: number; readonly explained: number; readonly open: number } {
  const all = compared.flatMap(({ found }) => found)
    .filter(({ official: { rate } }) => rate !== undefined && (!large || Math.abs(rate) >= 0.3 - HAIR)).map(closedBy);
  const open = all.filter((x) => x === "open").length, met = all.filter((x) => x === "yes").length;
  return { met, open, explained: all.length - open - met };
}

/** The questions about pensions, in the order of WHAT-IF.md. */
const ANSWERED = [
  "reform-2026", "reform-2026-ages", "reform-2026-self-employed", "reform-2026-with-key-points", "retirement-age-follows-life", "retirement-age-68",
  "retirement-age-69", "full-pension-only-at-regular-age",
  "civil-servants-join", "self-employed-join", "pensions-follow-prices", "ageing-weight-half", "level-48-until-2040",
  "level-48-for-good", "level-48-for-good-paid-by-contributions", "no-guaranteed-level", "contribution-rate-at-most-20", "federal-money-10-billion",
  "five-points-more-at-work-60-to-66", "migration-100000-lower",
];

/**
 * Differences from the saved answers: rate (average of five years), level and federal money in 2040 and 2060. Middle and range are those of the draws: one run
 * alone depends on the year in which the rate happens to take a step.
 */
export function answers(): string {
  const lines = ANSWERED.map((name) => {
    const text = readFileSync(new URL(`${name}.md`, import.meta.url), "utf8"), title = /^# (.*)$/m.exec(text)![1]!;
    const cell = (item: string, year: number) => {
      const from = text.indexOf(`**${item}**`), row = text.slice(from).split("\n").find((line) => line.startsWith(`| ${year} |`));
      if (from === -1) throw new Error(`${name}.md has no ${item}`);
      // No table under an item means that nothing changed in any year.
      if (!row || text.slice(from, text.indexOf(row, from)).includes("No difference in any year")) return "0";
      const [, , , , , middle, range] = row.split("|").map((x) => x.trim());
      return `${middle} (${range})`;
    };
    const cells = ["Contribution rate, average of the last five years", "Pension level", "All payments to the pension insurance"]
      .flatMap((item) => [2040, 2060].map((year) => cell(item, year)));
    return `| [${title}](what-if/${name}.md) | ${cells.join(" | ")} |`;
  });
  return ["| Question | Rate 2040 | Rate 2060 | Level 2040 | Level 2060 | Federal money 2040 | Federal money 2060 |",
    "| --- | --- | --- | --- | --- | --- | --- |", ...lines].join("\n");
}

if (import.meta.main) {
  const sources = openSources(), compared = cases(sources).map((one) => compare(sources, one));
  console.log(`${answers()}\n\n${table(compared)}`);
  console.error("rates met at once, met after further steps, open:", counted(compared), "of at least 0.3 points:", counted(compared, true));
}
