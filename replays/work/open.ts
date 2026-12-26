// The open part of RULES.md, part A: 26 versions on outcomes up to 2014, the choice by the written rule, and three kinds of range.   node replays/work/open.ts
import { casesOf, DECIDING, missOf, OPEN_UNTIL, places, RANGES, rangeRow, scoreOf, VERSIONS, type Case } from "./versions.ts";

export type Choice = { readonly version: string; readonly range: string };
const FIRST_OUTCOME = 1983;

export const openCases = (horizons: readonly number[] = DECIDING): Case[] => casesOf(places(OPEN_UNTIL), VERSIONS, FIRST_OUTCOME, OPEN_UNTIL, horizons);

/** The lowest score wins; the range with the lowest score, averaged over both horizons after division by that of the first kind. */
export function choose(cases: readonly Case[]): { readonly scores: readonly number[]; readonly choice: Choice } {
  const scores = VERSIONS.map((_, version) => scoreOf(cases, version, 0)), best = scores.indexOf(Math.min(...scores));
  const rows = DECIDING.map((ahead) => rangeRow(cases.filter((c) => c.ahead === ahead), best, cases));
  const ranges = RANGES.map((_, kind) => rows.reduce((sum, row) => sum + row.score[kind]! / row.score[0]!, 0) / rows.length);
  return { scores, choice: { version: VERSIONS[best]!.name, range: RANGES[ranges.indexOf(Math.min(...ranges))]! } };
}

const percent = (x: number, digits = 2): string => (100 * x).toFixed(digits);

if (import.meta.main) {
  const cases = openCases(), { scores, choice } = choose(cases);
  const [five, ten] = DECIDING.map((ahead) => cases.filter((c) => c.ahead === ahead));
  console.log(`cases after 5 years: ${five!.length}, after 10 years: ${ten!.length}, outcome years ${new Set(cases.map((c) => c.start + c.ahead)).size}`);
  VERSIONS.map((version, i) => ({ version, i })).sort((a, b) => scores[a.i]! - scores[b.i]!).forEach(({ version, i }) =>
    console.log(scores[i]!.toFixed(4), percent(missOf(five!, i)).padStart(6), percent(missOf(ten!, i)).padStart(6), version.name));
  console.log("choice:", choice);
  const chosen = VERSIONS.findIndex(({ name }) => name === choice.version);
  for (const ahead of DECIDING) {
    const row = rangeRow(cases.filter((c) => c.ahead === ahead), chosen, cases);
    console.log(`${ahead} years, ${row.cases} cases with all three ranges`);
    const cells = (kind: number) => ["score", percent(row.score[kind]!), "held", percent(row.held[kind]!, 0), "width", percent(row.width[kind]!)];
    RANGES.forEach((name, kind) => console.log(" ", ...cells(kind), name));
  }
}
