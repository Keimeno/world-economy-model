// Turns the tables of this folder into cases. The outcomes of locked countries are opened only if the caller holds a key, and only score.ts makes one.
import { readFileSync } from "node:fs";
import type { Case, ShockBy, Version } from "./technology.ts";

export type Wave = "computers" | "robots" | "ai";
export type Part = "learn" | "choose" | "locked";
/** One outcome of a wave: its cases by part. `locked` is empty as long as the locked file is closed. */
export type Table = { readonly learn: readonly Case[]; readonly choose: readonly Case[]; readonly locked: readonly Case[] };
export type Data = {
  /** The test: outcomes that are scored. */
  readonly scored: Readonly<Record<string, Table>>;
  /** Shown, not counted. */
  readonly shown: Readonly<Record<string, Table>>;
  readonly useNames: readonly string[];
  readonly versions: readonly Version[];
  /** Cases of one country, or (robots) of one period, share a shock and count as one. */
  readonly by: ShockBy;
};

type Row = Readonly<Record<string, string>>;
const here = import.meta.dirname;
const read = (file: string): Row[] => {
  const [head, ...lines] = readFileSync(`${here}/${file}`, "utf8").trim().split("\n"), names = head!.split(",");
  return lines.map((line) => {
    const cells = line.split(",");
    if (cells.length !== names.length) throw new Error(`${file}: a line with ${cells.length} instead of ${names.length} cells`);
    return Object.fromEntries(names.map((name, i) => [name, cells[i]!]));
  });
};
const outcomes = (wave: Wave, withLocked: boolean): Row[] => [...read(`${wave}-outcomes.csv`), ...(withLocked ? read(`${wave}-locked-outcomes.csv`) : [])];

function number(row: Row | undefined, column: string): number {
  const text = row?.[column];
  if (text === undefined || text === "" || !Number.isFinite(Number(text))) {
    throw new Error(`no figure for ${column} in ${[row?.country, row?.industry, row?.start, row?.year].filter(Boolean).join(" ") || "a missing row"}`);
  }
  return Number(text);
}
const yearly = (from: number, to: number, years: number) => Math.log(to / from) / years;
const index = (rows: readonly Row[], ...columns: string[]) => new Map(rows.map((row) => [columns.map((column) => row[column]).join(" "), row]));
const table = (cases: readonly (Case & { readonly part: string })[]): Table => {
  const of = (part: Part) => cases.filter((entry) => entry.part === part).map(({ part: _, ...entry }) => entry);
  return { learn: of("learn"), choose: of("choose"), locked: of("locked") };
};
type Parted = Case & { readonly part: string };

/** Growth of pay compared inside a country: the average of its industries is taken out of outcome and trend, so "rest of the country" falls away. */
function insideCountry(cases: readonly Parted[]): Parted[] {
  return cases.map(({ rest: _, ...entry }) => {
    const own = cases.filter((other) => other.country === entry.country);
    const mean = (of: (x: Case) => number) => own.reduce((sum, x) => sum + of(x), 0) / own.length;
    return { ...entry, growth: entry.growth - mean((x) => x.growth), trend: entry.trend - mean((x) => x.trend) };
  });
}

function computers(withLocked: boolean): Data {
  const countries = index(read("computers-countries.csv"), "country"), use = index(read("computers-use.csv"), "country", "industry");
  const rows = outcomes("computers", withLocked), jobs: Parted[] = [], pay: Parted[] = [];
  for (const row of rows) {
    const { country, industry } = row as { country: string; industry: string }, used = use.get(`${country} ${industry}`), place = countries.get(country);
    const others = (year: number) => rows.filter((other) => other.country === country && other.industry !== industry)
      .reduce((sum, other) => sum + number(other, `people_${year}`), 0);
    const entry = { country, industry, period: "2000 to 2005", part: used!.part!, use: [number(used, "rise")],
      crossesBorders: number(used, "crosses_borders") === 1, richer: number(place, "richer_half") === 1 };
    jobs.push({ ...entry, growth: yearly(number(row, "people_2000"), number(row, "people_2005"), 5),
      trend: yearly(number(row, "people_1995"), number(row, "people_2000"), 5), rest: yearly(others(2000), others(2005), 5) });
    if (row.pay_growth_before && row.pay_growth_after) pay.push({ ...entry, growth: number(row, "pay_growth_after"), trend: number(row, "pay_growth_before") });
  }
  return { scored: { jobs: table(jobs) }, shown: { "pay per hour": table(insideCountry(pay)) },
    useNames: ["rise in use (dollars per hour)"], versions: [1, 2, 3, 4], by: "country" };
}

function robots(withLocked: boolean): Data {
  const countries = index(read("robots-countries.csv"), "country"), use = index(read("robots-use.csv"), "country", "start");
  const factories: Parted[] = [], all: Parted[] = [], sellers = new Set<Parted>();
  for (const row of outcomes("robots", withLocked)) {
    const country = row.country!, start = number(row, "start"), used = use.get(`${country} ${start}`), place = countries.get(country);
    // Dollars per 1,000 workers become 100 dollars per worker.
    const entry = { country, period: `${start + 5} to ${start + 10}`, part: used!.part!, use: [number(used, "rise") / 100_000], crossesBorders: true,
      richer: number(place, "richer_half") === 1 };
    const others = (when: string) => number(row, `all_${when}`) - number(row, `factories_${when}`);
    const pair: Parted[] = [
      { ...entry, industry: "factories", growth: number(row, "factories_growth_after"), trend: number(row, "factories_growth_before"),
        rest: yearly(others("middle"), others("end"), 5) },
      { ...entry, industry: "all", growth: number(row, "all_growth_after"), trend: number(row, "all_growth_before") }];
    factories.push(pair[0]!);
    all.push(pair[1]!);
    if (number(used, "sells_more_than_it_buys") === 1) for (const one of pair) sellers.add(one);
  }
  const buyers = (cases: readonly Parted[]) => table(cases.filter((entry) => !sellers.has(entry)));
  return { scored: { "factory workers": buyers(factories), "all jobs": buyers(all) },
    shown: { "factory workers, with countries that sell more robots than they buy": table(factories),
      "all jobs, with countries that sell more robots than they buy": table(all) },
    // Version 2 is the same as version 1 here: factories are the only industry that is measured, and they trade across borders.
    useNames: ["rise in use (100 dollars per factory worker)"], versions: [1, 3, 4], by: "period" };
}

function ai(withLocked: boolean): Data {
  const use = index(read("ai-use.csv").filter((row) => row.table === "isoc_eb_ain2" && row.classification === "NACE 2"), "country", "industry", "year");
  const figures = index(outcomes("ai", withLocked), "country", "industry", "year"), jobs: Parted[] = [], pay: Parted[] = [];
  for (const place of read("ai-countries.csv")) {
    const country = place.country!;
    if (place.part === "locked" && !withLocked) continue;
    for (const industry of place.industries!.split(" ")) {
      const people = (year: number, of = industry) => number(figures.get(`${country} ${of} ${year}`), "people");
      const others = (year: number) => people(year, "TOTAL") - people(year);
      const firms = (year: number) => number(use.get(`${country} ${industry} ${year}`), "share_of_firms");
      const entry = { country, industry, period: "2021 to 2025", part: place.part!, use: [firms(2021), firms(2023) - firms(2021)],
        crossesBorders: industry === "C" || industry === "J", richer: place.half === "richer" };
      jobs.push({ ...entry, growth: yearly(people(2021), people(2025), 4), trend: yearly(people(2014), people(2019), 5),
        rest: yearly(others(2021), others(2025), 4) });
      const row = (year: number) => figures.get(`${country} ${industry} ${year}`);
      const hasPay = (year: number) => Boolean(row(year)?.pay_million_own_currency && row(year)?.employee_hours);
      const perHour = (year: number) => number(row(year), "pay_million_own_currency") / number(row(year), "employee_hours");
      if (![2014, 2019, 2021, 2025].every(hasPay)) continue;
      pay.push({ ...entry, growth: yearly(perHour(2021), perHour(2025), 4), trend: yearly(perHour(2014), perHour(2019), 5) });
    }
  }
  const breaks = new Set(["FR", "SE", "PL"]);
  return { scored: { jobs: table(jobs) },
    shown: { "without France, Sweden and Poland (breaks in the survey)": table(jobs.filter((entry) => !breaks.has(entry.country))),
      "pay per hour": table(insideCountry(pay)) },
    useNames: ["firms with AI in 2021 (points)", "rise 2021 to 2023 (points)"], versions: [1, 2, 3, 4], by: "country" };
}

export const load = (wave: Wave, withLocked: boolean): Data => ({ computers, robots, ai })[wave](withLocked);
