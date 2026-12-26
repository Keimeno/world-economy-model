// The old forecasts of the Federal Statistical Office next to ours, both against what came.
// Rule: replays/work/RULES.md, part C. Readings and results: OFFICE.md.
//   node replays/people/office.ts        prints the tables of OFFICE.md
import { readFileSync } from "node:fs";
import { peopleIn, readHistory, sum, type History, type PlaceFile } from "../../blocks/people/history.ts";
import { learn } from "../../blocks/people/learn.ts";
import { projectWithRanges } from "../../blocks/people/ranges.ts";
import type { People } from "../../blocks/people/types.ts";
import { onOneBase } from "../../blocks/work/one-base.ts";

const read = (name: string): string => readFileSync(new URL(`../../data/facts/people/${name}`, import.meta.url), "utf8");
export const file: PlaceFile & { readonly totals: { readonly netMigration: Readonly<Record<string, number>> } } = JSON.parse(read("DE.json"));
export const history: History = readHistory(file);

/** The office counts on 31 December, we on 1 January of the next year. `year` is the one the office names. */
type Printed = { readonly edition: string; readonly published: string; readonly base: string; readonly variant: string; readonly year: number;
  readonly figure: string; readonly from: number; readonly to: number; readonly sex: string; readonly persons: number };

/** The first eleven columns hold no quotes. An open age group ends at Infinity. */
export const printed: readonly Printed[] = read("office-old.csv").trim().split("\n").slice(1).map((line) => {
  const [edition, published, base, variant, , year, figure, from, to, sex, persons] = line.split(",") as [string, string, string, string, ...string[]];
  return { edition, published, base, variant, year: Number(year), figure: figure!, from: Number(from || 0), to: to ? Number(to) : Infinity, sex: sex!,
    persons: Number(persons) };
});

/** The middle: one variant or the average of two. Reasons for the 9th, the 13th and its update, which name none: OFFICE.md, section 1. */
export const MIDDLE: Readonly<Record<string, readonly string[]>> =
  { 9: ["1", "2"], 10: ["5"], 11: ["1-W1", "1-W2"], 12: ["1-W1", "1-W2"], 13: ["1", "2"], "13-2017": ["2-A"], 14: ["2"], 15: ["2"] };
export const EDITIONS = ["9", "10", "11", "12", "13", "13-2017", "14", "15"] as const;
const NAMES_NO_MIDDLE = ["9", "13", "13-2017"];
export const AHEAD = [5, 10, 15, 20];

const rowOf = (edition: string) => printed.find((p) => p.edition === edition)!;
export const startOf = (edition: string): number => Number(rowOf(edition).base.slice(0, 4)) + 1;

// ---- the office ----

const mean = (list: readonly number[]): number => sum(list) / list.length;
const byKey = Map.groupBy(printed.filter((p) => p.sex === "all"), (p) => [p.edition, p.variant, p.figure, p.year].join(" "));

/** People of these ages on 31 December of `year`: the printed group, or its parts added up. Undefined if they are not printed. */
export function officePeople(edition: string, year: number, from: number, to: number): number | undefined {
  const each = MIDDLE[edition]!.map((variant) => {
    const rows = byKey.get([edition, variant, "people", year].join(" ")) ?? [];
    const whole = rows.find((r) => r.from === from && r.to === to);
    if (whole) return whole.persons;
    let next = from, all = 0;
    while (next <= to && next < Infinity) {
      const part = rows.find((r) => r.from === next && (r.to <= Math.min(to, next + 4) || (r.to === Infinity && to === Infinity)));
      if (!part) return undefined;
      all += part.persons;
      next = part.to + 1;
    }
    return all;
  });
  return each.every((n) => n !== undefined) ? mean(each) : undefined;
}

export function officeMigration(edition: string, year: number): number | undefined {
  const each = MIDDLE[edition]!.map((variant) => byKey.get([edition, variant, "migration", year].join(" "))?.[0]?.persons);
  return each.every((n) => n !== undefined) ? mean(each) : undefined;
}

// ---- what came ----

const firstStart = startOf("9"), lastCount = Math.max(...history.people.keys());
/** As cases/de/work.ts does it: the census before that of 2011 was in 1987. */
const oneBase = onOneBase(history, firstStart, 1987);
const counted = peopleIn(history, firstStart, lastCount);
const inAges = ({ from, men, women }: People, year: number, first: number, last: number): number =>
  sum(men[year - from]!, first, Math.min(101, last + 1)) + sum(women[year - from]!, first, Math.min(101, last + 1));

/** Registered arrivals minus departures. By age they end in 2024; in 2025 births and deaths leave this over, and no census disturbs it. */
export function movedIn(year: number): number {
  const moves = history.moves.get(year);
  if (moves) return sum(moves.men) + sum(moves.women);
  if (year !== 2025) throw new Error(`no registered moves in ${year}`);
  return file.totals.netMigration[year]!;
}

/** The other count of the same thing: what births and deaths leave over. Only 2022 needs the registers, because of the census. */
const leftOver = (year: number): number => (history.breaks.has(year + 1) && year > 2010 ? movedIn(year) : file.totals.netMigration[year]!);

/** What births and deaths leave over if each census correction is spread over the years before it. */
function movedInOnOneBase(year: number): number {
  const died = history.deaths.get(year)!, all = (y: number) => inAges(oneBase, y, 0, 100);
  return all(year + 1) - all(year) - history.births.get(year)! + sum(died.men) + sum(died.women);
}

// ---- the comparison ----

export const FORECASTS = ["ours", "office", "both"] as const;
export type Name = (typeof FORECASTS)[number];
export type Three = Readonly<Record<Name, number>>;
const three = (make: (name: Name) => number): Three => ({ ours: make("ours"), office: make("office"), both: make("both") });

/**
 * `counted`: against the count as it is; only this decides. `spread`: against the count with the census corrections spread over the years before them.
 * `sameBase`: the starting people are corrected in the same way, so that only what happened after the start is compared.
 */
export const BASES = ["counted", "spread", "sameBase"] as const;
export type Base = (typeof BASES)[number];

export type Case = { readonly edition: string; readonly quantity: string; readonly start: number; readonly ahead: number; readonly forecast: Three;
  readonly came: number; readonly cameSpread: number;
  /** Forecast minus outcome: people as a share of the outcome, net migration in persons a year. */
  readonly miss: Readonly<Record<Base, Three>> };

type Group = { readonly name: string; readonly from: number; readonly to: number };
export const WORKING: Group = { name: "20 to 64", from: 20, to: 64 }, OLDER: Group = { name: "65 and older", from: 65, to: Infinity };
/** The only limits that the 9th edition prints. */
const TO_59: Group = { name: "20 to 59", from: 20, to: 59 }, FROM_60: Group = { name: "60 and older", from: 60, to: Infinity };
export const MIGRATION = "net migration";
export const QUANTITIES = [WORKING.name, OLDER.name, MIGRATION] as const;

const forecasts = new Map(EDITIONS.map((edition) => [edition as string, projectWithRanges(history, startOf(edition), startOf(edition) + 25).middle]));
export const ourPeople = (edition: string, ahead: number, { from, to }: Group): number => inAges(forecasts.get(edition)!, startOf(edition) + ahead, from, to);
/** The same every year. */
export function ourMigration(known: History, start: number): number {
  const { men, women } = learn(known, start).middle.migration;
  return sum(men) + sum(women);
}

export function peopleCase(edition: string, ahead: number, group: Group): Case | undefined {
  const start = startOf(edition), year = start + ahead, office = officePeople(edition, year - 1, group.from, group.to);
  if (office === undefined || year > lastCount) return undefined;
  const ours = ourPeople(edition, ahead, group), forecast = { ours, office, both: (ours + office) / 2 };
  const came = inAges(counted, year, group.from, group.to), cameSpread = inAges(oneBase, year, group.from, group.to);
  // Those born in the same years, at the start.
  const born = [Math.max(0, group.from - ahead), group.to - ahead] as const, base = inAges(oneBase, start, ...born) / inAges(counted, start, ...born);
  const against = (outcome: number, times = 1) => three((name) => (forecast[name] * times) / outcome - 1);
  return { edition, quantity: group.name, start, ahead, forecast, came, cameSpread,
    miss: { counted: against(came), spread: against(cameSpread), sameBase: against(cameSpread, base) } };
}

/** Yearly average from the start up to the day `ahead` years later, over the years for which the edition has a number, the same for all. */
export function migrationCase(edition: string, ahead: number, movedBy = movedIn): Case | undefined {
  const start = startOf(edition), years = Array.from({ length: ahead }, (_, i) => start + i);
  if (start + ahead > lastCount) return undefined;
  const known = years.filter((year) => officeMigration(edition, year) !== undefined);
  if (known.length < ahead - 1) return undefined;
  const ours = ourMigration(history, start), office = mean(known.map((year) => officeMigration(edition, year)!));
  const forecast = { ours, office, both: (ours + office) / 2 };
  const came = mean(known.map((year) => movedBy(year))), cameSpread = mean(known.map(movedInOnOneBase)), spread = three((name) => forecast[name] - cameSpread);
  return { edition, quantity: MIGRATION, start, ahead, forecast, came, cameSpread,
    miss: { counted: three((name) => forecast[name] - came), spread, sameBase: spread } };
}

const present = <T>(list: readonly (T | undefined)[]): T[] => list.filter((x) => x !== undefined);
export const cases: readonly Case[] = EDITIONS.flatMap((edition) => AHEAD.flatMap((ahead) =>
  present([peopleCase(edition, ahead, WORKING), peopleCase(edition, ahead, OLDER), migrationCase(edition, ahead)])));

/** Printed and counted, but not at a distance that the rule names. They do not decide. */
export const beside: readonly Case[] = present([
  ...[13, 23].flatMap((ahead) => [peopleCase("9", ahead, TO_59), peopleCase("9", ahead, FROM_60)]),
  peopleCase("15", 4, WORKING), peopleCase("15", 4, OLDER), migrationCase("15", 4),
]);

const otherCount: readonly Case[] = EDITIONS.flatMap((edition) => present(AHEAD.map((ahead) => migrationCase(edition, ahead, leftOver))));

// ---- the choice ----

export type Choice = { readonly misses: Three; readonly best: Name; readonly chosen: Name; readonly better: number; readonly editions: number };

/** Average miss of each edition over its distances. */
export function perEdition(some: readonly Case[], base: Base = "counted"): Map<string, Three> {
  const average = (own: readonly Case[]) => three((name) => mean(own.map((c) => Math.abs(c.miss[base][name]))));
  return new Map([...Map.groupBy(some, (c) => c.edition)].map(([edition, own]) => [edition, average(own)]));
}

/** The smallest average miss wins, every edition counting once. Less than 5% better than the average of both: the average is taken. */
export function choose(some: readonly Case[], base: Base = "counted"): Choice {
  const each = [...perEdition(some, base).values()], misses = three((name) => mean(each.map((e) => e[name])));
  const best = FORECASTS.reduce((a, b) => (misses[b] < misses[a] ? b : a)), better = 1 - misses[best] / misses.both;
  return { misses, best, chosen: better < 0.05 ? "both" : best, better, editions: each.length };
}

export const of = (quantity: string, some: readonly Case[] = cases): Case[] => some.filter((c) => c.quantity === quantity);
/** With the 9th at its own age limits and the 15th after four years. */
const NEAREST: Readonly<Record<string, string>> = { [TO_59.name]: WORKING.name, [FROM_60.name]: OLDER.name };
export const withBeside: readonly Case[] = [...cases, ...beside.map((c) => ({ ...c, quantity: NEAREST[c.quantity] ?? c.quantity }))];

// ---- tables ----

const TITLES: Readonly<Record<Name, string>> = { ours: "ours", office: "the office's", both: "average of both" };
const table = (head: readonly string[], rows: readonly (readonly (string | number)[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");
const signed = (n: number, digits: number, unit = ""): string => `${n > 0 ? "+" : ""}${n.toFixed(digits)}${unit}`;
const isPeople = (quantity: string) => quantity !== MIGRATION;
const amount = (quantity: string, n: number) => (isPeople(quantity) ? (n / 1e6).toFixed(2) : String(Math.round(n / 1000)));
const missText = (quantity: string, n: number) => (isPeople(quantity) ? signed(100 * n, 1, "%") : signed(n / 1000, 0));
const size = (quantity: string, n: number) => (isPeople(quantity) ? `${(100 * n).toFixed(2)}%` : (n / 1000).toFixed(1));
const verdict = ({ chosen, best, better }: Choice) =>
  (chosen === best ? `**${TITLES[chosen]}**` : `**${TITLES[chosen]}** (${TITLES[best]} is only ${(100 * better).toFixed(1)}% better)`);

/** Millions of people, thousands of persons a year. */
export const caseTable = (some: readonly Case[]): string => table(
  ["Edition", "Years ahead", "1 January", "", "Ours", "Office", "Both", "Came", "Miss: ours", "office", "both", "Correction spread: ours", "office", "both"],
  some.map(({ edition, quantity, start, ahead, forecast, came, miss }) => [edition, ahead, start + ahead, quantity,
    ...FORECASTS.map((name) => amount(quantity, forecast[name])), amount(quantity, came),
    ...(["counted", "spread"] as const).flatMap((base) => FORECASTS.map((name) => missText(quantity, miss[base][name])))]));

export function editionTable(): string {
  return table(["Edition", "Published", "Start", "Its middle", "People, years ahead", "Net migration, years ahead"], EDITIONS.map((edition) => {
    const ahead = (quantity: string) => of(quantity).filter((c) => c.edition === edition).map((c) => c.ahead).join(", ") || "none";
    return [edition, rowOf(edition).published, `1 January ${startOf(edition)}`, MIDDLE[edition]!.join(" and "), ahead(WORKING.name), ahead(MIGRATION)];
  }));
}

export const perEditionTable = (): string => table(["", "Edition", ...FORECASTS.map((name) => TITLES[name])],
  QUANTITIES.flatMap((quantity) => [...perEdition(of(quantity))].map(([edition, misses]) =>
    [quantity, edition, ...FORECASTS.map((name) => size(quantity, misses[name]))])));

const BASE_NAMES: Readonly<Record<Base, string>> =
  { counted: "count as it is (**decides**)", spread: "correction spread, outcome only", sameBase: "correction spread, start and outcome" };
export const choiceTable = (): string => table(["", "Against", "Editions", ...FORECASTS.map((name) => TITLES[name]), "The rule takes"],
  QUANTITIES.flatMap((quantity) => BASES.filter((base) => isPeople(quantity) || base !== "sameBase").map((base) => {
    const choice = choose(of(quantity), base);
    return [quantity, BASE_NAMES[base], choice.editions, ...FORECASTS.map((name) => size(quantity, choice.misses[name])), verdict(choice)];
  })));

const line = (quantity: string, name: string, some: readonly Case[]) => {
  const choice = choose(some);
  return [quantity, name, ...FORECASTS.map((f) => size(quantity, choice.misses[f])), verdict(choice)];
};
export const withoutTable = (): string => table(["", "Editions", ...FORECASTS.map((name) => TITLES[name]), "The rule would take"],
  QUANTITIES.flatMap((quantity) => [
    ...[...perEdition(of(quantity)).keys()].map((edition) => line(quantity, `without ${edition}`, of(quantity).filter((c) => c.edition !== edition))),
    line(quantity, "without the three that name no middle", of(quantity).filter((c) => !NAMES_NO_MIDDLE.includes(c.edition))),
    line(quantity, "with the cases at other distances", of(quantity, withBeside)),
    ...(isPeople(quantity) ? [] : [line(quantity, "all, against what births and deaths leave over", otherCount)]),
  ]));

/** Which editions share a day of outcome, with their distance in years. */
export function overlapTable(): string {
  const days = [...Map.groupBy(of(WORKING.name), (c) => c.start + c.ahead)].sort(([a], [b]) => a - b);
  return table(["1 January", "Editions with people on this day (years ahead)"],
    days.map(([day, some]) => [day, some.map((c) => `${c.edition} (${c.ahead})`).join(", ")]));
}
/** Calendar years behind the averages of net migration, all editions' years added up, and the years that lie under one edition only. */
export function yearsShared(): { readonly years: number; readonly sum: number; readonly single: number } {
  const all = [...Map.groupBy(of(MIGRATION), (c) => c.edition).values()].flatMap((own) =>
    Array.from({ length: Math.max(...own.map((c) => c.ahead)) }, (_, i) => own[0]!.start + i));
  const times = [...Map.groupBy(all, (y) => y).values()];
  return { years: times.length, sum: all.length, single: times.filter((t) => t.length === 1).length };
}

export const tables = (): readonly string[] => [editionTable(), choiceTable(), perEditionTable(), ...QUANTITIES.map((quantity) => caseTable(of(quantity))),
  withoutTable(), caseTable(beside), overlapTable()];

if (import.meta.main) {
  console.log(tables().join("\n\n"));
  console.log("\n", yearsShared());
}
