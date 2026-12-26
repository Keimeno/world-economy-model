// Prints the answer to a question about German pensions or German taxes and writes it to views/what-if/<file>.md.
//   node views/what-if.ts questions/de/retirement-age-68.json          500 draws, about half a minute; taxes take no time
//   node views/what-if.ts questions/de/retirement-age-68.json 50       fewer draws, printed only
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { openSources } from "../cases/de/forecast.ts";
import { answerHouseholds, typeOf, type HouseholdAnswer, type HomeOutcome } from "../cases/de/households.ts";
import { answer, partsOf, read, type Answer, type Outcome, type Unit } from "../cases/de/what-if.ts";
import type { CheckedChange, Question } from "../packages/questions/index.ts";
import type { Range } from "../packages/runner/index.ts";

const DRAWS = 500, SEED = 1;
/** Less than this and a table shows no difference. */
const NOTHING = 1e-9;

type Shape = { readonly times: number; readonly digits: number; readonly after: string };
const SHAPES: Readonly<Record<Unit, Shape>> = {
  "share": { times: 100, digits: 1, after: "%" },
  "euros a month": { times: 1, digits: 0, after: "" },
  "billion euros a year": { times: 1, digits: 1, after: "" },
  "index, 2026 is 1": { times: 100, digits: 1, after: "" },
  "years": { times: 1, digits: 2, after: "" },
  "euros": { times: 1, digits: 0, after: "" },
  "years of average pay": { times: 1, digits: 2, after: "" },
};
const UNIT_NAMES: Partial<Readonly<Record<Unit, string>>> = { "share": "%, differences in points", "index, 2026 is 1": "2026 = 100" };

/** Differences get one digit more than levels, because they are small. */
const number = (x: number, { times, digits }: Shape, more = 0): string => {
  const shown = (x * times).toLocaleString("en-US", { minimumFractionDigits: digits + more, maximumFractionDigits: digits + more });
  return /^-[0.,]*$/.test(shown) ? shown.slice(1) : shown;
};
export const level = (x: number, unit: Unit): string => number(x, SHAPES[unit]) + SHAPES[unit].after;
const difference = (x: number, unit: Unit): string => {
  const shape = SHAPES[unit], shown = number(x, shape, shape.digits === 0 || shape.digits === 2 ? 0 : 1);
  return /[1-9]/.test(shown) && x > 0 ? `+${shown}` : shown;
};
const range = ({ low, high }: Range, unit: Unit): string => `${difference(low, unit)} to ${difference(high, unit)}`;

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.map(inCell).join(" | ")} |`).join("\n");
/** Reasons and sources are written by people: a line or a new line in them must not break the table. */
const inCell = (text: string): string => text.replace(/\s*\n\s*/g, " ").replaceAll("|", "\\|");

const deciding = ({ decides }: Outcome): string => decides.map(({ about, link }) => `${about} (${link > 0 ? "+" : "-"})`).join("; ") || "none clearly";
const COLUMNS = ["Today's law", "With the change", "Difference", "Middle of the draws", "Range, drawn separately", "Range, moving together", "What decides"];
const cells = (o: Outcome): string[] =>
  [level(o.before, o.unit), level(o.after, o.unit), difference(o.change, o.unit), difference(o.apart.middle, o.unit),
    range(o.apart, o.unit), range(o.together, o.unit), deciding(o)];

const byName = (outcomes: readonly Outcome[]) => [...Map.groupBy(outcomes, ({ name, unit }) => `${name}|${unit}`).values()];
const isStill = (o: Outcome): boolean => [o.change, o.apart.low, o.apart.high, o.together.low, o.together.high].every((x) => Math.abs(x) < NOTHING);

function yearlyTables(outcomes: readonly Outcome[]): string[] {
  return [...Map.groupBy(outcomes.filter(({ year }) => year !== undefined), ({ group }) => group)].flatMap(([group, members]) => [
    `## ${group[0]!.toUpperCase()}${group.slice(1)}`,
    ...byName(members).flatMap((rows) => [titleOf(rows[0]!), rows.every(isStill) ? "No difference in any year or draw."
      : table(["Year", ...COLUMNS], rows.map((o) => [String(o.year), ...cells(o)]))]),
  ]);
}
const titleOf = ({ name, unit }: Outcome): string => `**${name[0]!.toUpperCase()}${name.slice(1)}** (${UNIT_NAMES[unit] ?? unit})`;

function lifeTables(outcomes: readonly Outcome[]): string[] {
  const lives = outcomes.filter(({ life }) => life !== undefined);
  if (lives.length === 0) return [];
  return ["## Typical lives", LIVES_TEXT, ...byName(lives).flatMap((rows) => [titleOf(rows[0]!), rows.every(isStill)
    ? `The same in all lives and draws${rows.every(({ before }) => before === rows[0]!.before) ? `: ${level(rows[0]!.before, rows[0]!.unit)}` : ""}.`
    : table(["Born", "Pay", ...COLUMNS], rows.map((o) => [String(o.life!.birthYear), o.life!.name, ...cells(o)]))])];
}
const LIVES_TEXT = `Everybody starts work at 22, works without a gap and retires at the regular age of the law in the run. What is paid in are the
contributions of employee and employer together. What comes back is the gross old-age pension, on average over how long people live who reach the pension age.
Sums in euros are in prices of 2026; in years of average pay, 1 is what somebody with average pay earns in a year.`;

const valueOf = (x: number | "none"): string => (x === "none" ? "no rule" : x.toLocaleString("en-US"));
function changeRow({ lever, from, to, reading, unit, starts, fullFrom, ends, moves, source }: CheckedChange): string[] {
  const read = reading ? `${valueOf(reading.low)} / ${valueOf(reading.middle)} / ${valueOf(reading.high)} (a reading: ${reading.reason})` : valueOf(to);
  const goes = moves === "not given" ? ", how it goes on is not given" : moves ? `, goes on ${moves}` : "";
  const when = fullFrom === starts ? starts : `${starts}, in full from ${fullFrom}`;
  return [lever.replaceAll("_", " "), valueOf(from), read, `${unit}${goes}`, when, ends ?? "for good", source];
}

const changeTable = (changes: readonly CheckedChange[]): string =>
  table(["What changes", "From", "To", "Unit", "Starts", "Ends", "Source"], changes.map(changeRow));

/** The answer as a page. It holds no day of its own: the question names the day of the law. */
export function page({ question, draws, seed, outcomes, notes, notCounted, grades, grade }: Answer): string {
  const { id, changes, sources, known, until } = question;
  return [
    `# ${question.question}`,
    `Question ${id}. Law known on ${known}, with the bills the pension report of 2026 counts, carried on until ${until}. **These are differences between two
calculations with the same assumptions, not forecasts.** Grade: **${grade}** (reasons below).`,
    changeTable(changes),
    `Money is in prices of 2026. The columns "today's law" and "with the change" show the run in which nothing uncertain surprises. The ranges of the difference
hold in 8 of 10 of ${draws} draws (seed ${seed}): once with every uncertain value drawn on its own, once with those of a theme moving together. A plus behind
what decides means that a higher value makes the difference larger (or less negative), a minus the opposite.`,
    `The contribution rate moves in steps of 0.1 points, and only when the reserve leaves its limits. In a single year up to 0.3 points can come from that
timing alone, so read the average of five years.`,
    `**For small changes read the middle of the draws.** The difference is that of one run, and there a single step of 0.1 points shortly before the guaranteed
level ends in 2031 can move the level and the federal money for good. In the draws, each kept apart from the others, such chance evens out.`,
    ...yearlyTables(outcomes), ...lifeTables(outcomes),
    ...ending({ notes, notCounted, grades }, sources),
  ].join("\n\n") + "\n";
}
const list = (lines: readonly string[]): string => lines.map((line) => `- ${line}`).join("\n");
const ending = ({ notes, notCounted, grades }: Pick<Answer, "notes" | "notCounted" | "grades">, sources: Question["sources"]): string[] => [
  "## What the calculation takes for granted", list(notes),
  "## Not counted", list(notCounted),
  "## Grade", table(["Part", "Mark", "Why"], grades.map(({ part, mark, why }) => [part, mark, why])),
  ...(Object.keys(sources).length > 0
    ? ["## Sources", list(Object.entries(sources).map(([key, { what, published, url }]) => `${key}: [${what}](${url}), ${published}`))] : []),
];

/** What a change of tax law does to households. A question that also changes pensions gets this page after the other one. */
export function householdPage({ question, lawOf, outcomes, notes, notCounted, grades, grade }: HouseholdAnswer): string {
  const { id, changes, sources, known } = question;
  return [
    `# ${question.question}`,
    `Question ${id}. Income after tax and contributions of households of employees without children, by the law of ${lawOf} as it was known on ${known}
and with the changes. **These are differences between two calculations with the same pay, not forecasts.** Grade: **${grade}** (reasons below).`,
    changeTable(changes),
    ...[...Map.groupBy(outcomes, ({ year }) => year)].flatMap(([year, rows]) => [`## Income in euros a year, with what holds in ${year}`, homeTable(rows)]),
    ...ending({ notes, notCounted, grades }, sources),
  ].join("\n\n") + "\n";
}

function homeTable(rows: readonly HomeOutcome[]): string {
  const vague = rows.some(({ ranges }) => ranges !== undefined);
  const ranged = vague ? ["Range, drawn separately", "Range, moving together"] : [];
  return table(["Household", "Pay", "Without the change", "With the change", "Difference", ...ranged],
    rows.map(({ home, before, after, change, ranges }) => [typeOf(home), level(home.pay, "euros"), level(before, "euros"), level(after, "euros"),
      difference(change, "euros"), ...(ranges ? [range(ranges.apart, "euros"), range(ranges.together, "euros")] : [])]));
}

if (import.meta.main) {
  const [file, count] = process.argv.slice(2);
  if (!file) throw new Error("which question? node views/what-if.ts questions/de/retirement-age-68.json");
  const result = read(JSON.parse(readFileSync(file, "utf8")));
  if (!result.ok) {
    console.error(`${file} is refused:\n${result.reasons.map(({ rule, text }) => `- rule ${rule}: ${text}`).join("\n")}`);
    process.exit(1);
  }
  const parts = partsOf(result.question.changes), options = { draws: Number(count ?? DRAWS), seed: SEED };
  const text = [
    ...(parts.has("pensions") ? [page(answer(result.question, openSources(), options))] : []),
    ...(parts.has("households") ? [householdPage(answerHouseholds(result.question, options))] : []),
  ].join("\n");
  console.log(text);
  if (count === undefined) {
    const folder = new URL("what-if/", import.meta.url);
    mkdirSync(folder, { recursive: true });
    writeFileSync(new URL(`${basename(file, ".json")}.md`, folder), text);
  }
}
