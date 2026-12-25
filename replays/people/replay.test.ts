// Scores the forecast on all past dates. The tables in README.md are compared with the result, so they cannot be out of date.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { average, hit, intervalScore, rangeOf, skill } from "../../packages/runner/index.ts";
import { readHistory, sum, type PlaceFile } from "../../blocks/people/history.ts";
import { projectWithRanges, type Count, type Range } from "../../blocks/people/ranges.ts";
import { AHEAD, casesOf, CHOSEN_UP_TO, counted, GROUPS, simpleMisses, simpleRule, STARTS, type Case } from "./replay.ts";

const folder = new URL("../../data/facts/people/", import.meta.url), readme = readFileSync(new URL("../../blocks/people/README.md", import.meta.url), "utf8");
const files = readdirSync(folder).filter((name) => name.endsWith(".json")).map((name): PlaceFile => JSON.parse(readFileSync(new URL(name, folder), "utf8")));
const germany = files.find((file) => file.place === "DE")!;

const all = files.flatMap((file) => casesOf(file));
/** France comes with and without its overseas areas. It counts once. */
const twice = (c: Case) => c.place === "FX" && all.some((other) => other.place === "FR" && other.start === c.start);
const cases = all.filter((c) => !twice(c)), misses = simpleMisses(files.filter((file) => file.place !== "FX"));

const PERIODS = [
  { name: `up to ${CHOSEN_UP_TO}`, within: (c: Case) => c.start <= CHOSEN_UP_TO },
  { name: "later", within: (c: Case) => c.start > CHOSEN_UP_TO },
];

/** The simple rule has no range of its own. It gets that of its misses everywhere, as known at the start, once there are 20 of them. */
function simpleRange(c: Case, group: number): Range | undefined {
  const seen = misses.filter((m) => m.ahead === c.ahead && m.known <= c.start).map((m) => m.factors[group]!), n = c.simple[group]!;
  if (seen.length < 20) return undefined;
  const { low, high } = rangeOf(seen);
  return { low: n * low, middle: n, high: n * high };
}

/** Everything as a share of what came. Countries with the same starting year share their shocks, so each starting year counts once. */
function row(some: readonly Case[], group: number) {
  const starts = some.map((c) => c.start), share = (c: Case, n: number) => n / c.came[group]!;
  const miss = (c: Case, n: number) => share(c, Math.abs(n - c.came[group]!));
  const score = (c: Case, range: Range) => share(c, intervalScore(range, c.came[group]!));
  const compared = some.flatMap((c) => {
    const range = simpleRange(c, group);
    return range ? [{ start: c.start, ours: score(c, c.apart[group]!), simple: score(c, range) }] : [];
  });
  const own = some.map((c) => miss(c, c.apart[group]!.middle)), simple = some.map((c) => miss(c, c.simple[group]!));
  const sameStarts = compared.map((c) => c.start);
  return {
    cases: some.length,
    own: average(own, starts),
    simple: average(simple, starts),
    better: skill(own, simple, starts),
    held: average(some.map((c) => hit(c.apart[group]!, c.came[group]!)), starts),
    heldTogether: average(some.map((c) => hit(c.together[group]!, c.came[group]!)), starts),
    score: average(compared.map((c) => c.ours), sameStarts),
    simpleScore: average(compared.map((c) => c.simple), sameStarts),
  };
}

const percent = (n: number, digits = 1) => `${(100 * n).toFixed(digits)}%`, millions = (n: number) => (n / 1e6).toFixed(1);
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]) =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");

const HEAD = ["Starts", "Age", "Years ahead", "Cases", "Miss", "Simple rule", "Held", "Held, together", "Range score", "Simple rule"];
function scoreTable(groups: readonly { name: string; ahead: string; some: readonly Case[]; group: number }[]): string {
  return table(HEAD, groups.map(({ name, ahead, some, group }) => {
    const r = row(some, group);
    const held = [r.held, r.heldTogether].map((n) => percent(n, 0));
    return [name, GROUPS[group]!, ahead, r.cases, percent(r.own), percent(r.simple), ...held, percent(r.score), percent(r.simpleScore)];
  }));
}

const inGroup = (from: number, to?: number): Count => ({ men, women }, i) => sum(men[i]!, from, to) + sum(women[i]!, from, to);
const GERMAN_GROUPS = [inGroup(20, 65), inGroup(65, 85), inGroup(85)];
const withRange = ({ low, middle, high }: Range) => `${millions(middle)} (${millions(low)} to ${millions(high)})`;

/** What fails is printed as it should stand in README.md. */
const inReadme = (text: string) => assert.ok(readme.includes(text), `README.md should hold this table:\n${text}\n`);

test("the simple rule is that of backtests/population/cohort.py", () => {
  // Printed by that script: aged 20 to 64 and 65 to 84 in 2025, forecast from 1995 on and from 2005 on.
  for (const [start, working, old] of [[1995, "55.3", "15.2"], [2005, "46.9", "15.6"]] as const) {
    const four = simpleRule(germany, start, 2025 - start)!;
    assert.deepEqual([millions(four[1]!), millions(four[2]!)], [working, old]);
  }
});

const allYears = (some: readonly Case[]) => scoreTable(PERIODS.flatMap(({ name, within }) =>
  GROUPS.map((_, group) => ({ name, ahead: "5 to 20", some: some.filter(within), group }))));
test("result over all years ahead", () => inReadme(allYears(cases)));
test("result for Germany alone", () => inReadme(allYears(cases.filter((c) => c.place === "DE"))));

test("result by years ahead", () => inReadme(scoreTable(PERIODS.flatMap(({ name, within }) => GROUPS.flatMap((_, group) =>
  AHEAD.map((ahead) => ({ name, ahead: String(ahead), some: cases.filter((c) => within(c) && c.ahead === ahead), group })))))));

test("better than the simple rule from 20 on, in both periods and for every number of years", () => {
  for (const { within } of PERIODS) for (const ahead of AHEAD) for (const group of [1, 2, 3]) {
    const { better } = row(cases.filter((c) => within(c) && c.ahead === ahead), group);
    assert.ok(better.better > 0, `${GROUPS[group]}, ${ahead} years: ${better.better}`);
  }
});

test("Germany, 10 and 20 years ahead", () => {
  const history = readHistory(germany), rows = STARTS.flatMap((start) => [10, 20].flatMap((ahead) => {
    const came = counted(germany, start + ahead);
    if (!came) return [];
    const { range } = projectWithRanges(history, start, start + ahead);
    const outcomes = [sum(came, 20, 65), sum(came, 65, 85), sum(came, 85)].map(millions);
    const cells = GERMAN_GROUPS.flatMap((count, i) => [withRange(range(count, ahead).apart), outcomes[i]!]);
    return [[start, start + ahead, ...cells]];
  }));
  inReadme(table(["From", "For", "20 to 64", "came", "65 to 84", "came", "85 and older", "came"], rows));
});

test("Germany from 2026 on", () => {
  const { range } = projectWithRanges(readHistory(germany), 2026, 2046);
  const perOld: Count = (people, i) => inGroup(20, 65)(people, i) / inGroup(65)(people, i);
  inReadme(table(["1 January", "20 to 64", "65 to 84", "85 and older", "20 to 64 per person from 65 on"], AHEAD.map((ahead) => {
    const { low, middle, high } = range(perOld, ahead).apart;
    const cells = GERMAN_GROUPS.map((count) => withRange(range(count, ahead).apart));
    return [2026 + ahead, ...cells, `${middle.toFixed(2)} (${low.toFixed(2)} to ${high.toFixed(2)})`];
  })));
});
