// Tidy tables for the wave "robots": robots bought abroad less robots sold abroad per 1,000 factory workers, and people at work.
//   python3 -I experiments/technology-and-jobs/robots-fetch.py && node experiments/technology-and-jobs/robots-build.ts
// A case is ten years long and starts in 1996, 2001 or 2006: use rises in the first five years, jobs are counted over the next five.
import { readFileSync } from "node:fs";
import { split } from "../split.ts";
import { here, partOf, read, type Row, short, worldBank, write, writeCountries, writeOutcomes, yearly } from "./computers-robots-shared.ts";

const starts = [1996, 2001, 2006];
type Trade = { reporterCode: number; flowCode: string; primaryValue: number; period: string };
type Report = { reporterCode: number; reporterISO: string; classificationCode: string };
const load = (name: string) => JSON.parse(readFileSync(`${here}/data/robots/${name}.json`, "utf8"));

// The code 8479.50 exists since the customs list of 1996 (H1). Reports in the list of 1992 (H0) do not have it, so such a year is missing.
// A country that reported a year in a list with the code, but shows no robots, bought or sold none. 58 is Belgium with Luxembourg (until 1998).
const reported = new Map<string, { bought: number; sold: number; line: boolean }>();
for (let year = 1996; year <= 2019; year++) {
  const trade: Trade[] = load(`trade-${year}`).data, reports: Report[] = load(`available-${year}`).data;
  for (const report of reports) {
    if (report.classificationCode === "H0" || report.reporterCode === 58) continue;
    const own = trade.filter((row) => row.reporterCode === report.reporterCode);
    const sum = (flow: string) => own.filter((row) => row.flowCode === flow).reduce((total, row) => total + row.primaryValue, 0);
    reported.set(`${report.reporterISO} ${year}`, { bought: sum("M"), sold: sum("X"), line: own.some((row) => row.flowCode === "M") });
  }
}

// People at work in thousands: yearly estimates of the ILO. They count only where a survey was reported within two years,
// so that no case rests on the ILO's model alone.
const people = new Map<string, number>(), surveyed = new Set<string>();
for (const row of read("robots/ilo-EMP_2EMP_SEX_ECO_NB_A.csv")) {
  if (row.obs_value) people.set(`${row.ref_area} ${row.classif1!.replace("ECO_AGGREGATE_", "")} ${row.time}`, Number(row.obs_value));
}
const surveyRows = read("robots/ilo-EMP_TEMP_SEX_ECO_NB_A.csv").filter((row) => row.classif1 === "ECO_AGGREGATE_MAN" && Number(row.obs_value));
for (const row of surveyRows) surveyed.add(`${row.ref_area} ${row.time}`);
const near = (country: string, year: number) => [0, -1, 1, -2, 2].some((shift) => surveyed.has(`${country} ${year + shift}`));

const letters = new Map<string, string>(load("reporters").results.map((entry: Record<string, string>) =>
  [entry.reporterCodeIsoAlpha3, entry.reporterCodeIsoAlpha2]));
// Version 3 needs output per person. Countries for which the World Bank has none are left out.
const output = worldBank("gdp_per_person_ppp", "NY_GDP_PCAP_PP_CD", 1996);
const names = [...new Set([...reported.keys()].map((key) => key.split(" ")[0]!))].filter((name) => output.has(letters.get(name) ?? "")).sort();
type Case = { country: string; start: number; rise: number; bought: number; empty: number; factories: number[]; all: number[] };
const cases: Case[] = [];
for (const country of names) for (const start of starts) {
  const years = [start, start + 5, start + 10], flows = [1, 2, 3, 4, 5].map((step) => reported.get(`${country} ${start + step}`));
  const factories = years.map((year) => people.get(`${country} MAN ${year}`));
  const all = years.map((year) => people.get(`${country} TOTAL ${year}`));
  if (flows.some((flow) => !flow) || [...factories, ...all].some((count) => !count) || !years.every((year) => near(country, year))) continue;
  const sum = (name: "bought" | "sold") => flows.reduce((total, flow) => total + flow![name], 0), workers = factories[0]!; // thousands
  cases.push({ country, start, rise: (sum("bought") - sum("sold")) / workers, bought: sum("bought") / workers,
    empty: flows.filter((flow) => !flow!.line).length, factories: factories as number[], all: all as number[] });
}

const countries = [...new Set(cases.map((entry) => entry.country))];
const parts = split("robots", countries);
writeCountries("robots", countries, parts, letters, 1996);
write("robots-use.csv", cases.map(({ country, start, rise, bought, empty }) => ({
  country, part: partOf(parts, country), start: String(start), rise: short(rise), bought_only: short(bought),
  sells_more_than_it_buys: rise < 0 ? "1" : "0", years_without_purchases: String(empty) })));
for (const start of starts) {
  const of = cases.filter((entry) => entry.start === start);
  const count = (part: string) => of.filter((entry) => partOf(parts, entry.country) === part && entry.rise >= 0).length;
  const sellers = of.filter((entry) => entry.rise < 0).length;
  console.log(`start ${start}: ${of.length} cases, ${sellers} sell more than they buy; usable: learn ${count("learn")}, choose ${count("choose")}, ` +
    `locked ${count("locked")}`);
}
writeOutcomes("robots", cases.map(({ country, start, factories, all }): Row => ({ country, start: String(start),
  factories_start: short(factories[0]!), factories_middle: short(factories[1]!), factories_end: short(factories[2]!),
  all_start: short(all[0]!), all_middle: short(all[1]!), all_end: short(all[2]!),
  factories_growth_before: short(yearly(factories[0]!, factories[1]!, 5)), factories_growth_after: short(yearly(factories[1]!, factories[2]!, 5)),
  all_growth_before: short(yearly(all[0]!, all[1]!, 5)), all_growth_after: short(yearly(all[1]!, all[2]!, 5)) })), parts);

// Check: the ILO's estimates against the surveys of the same year, factory workers, open countries only.
const gaps: number[] = [], pace: number[] = [], surveys = new Map<string, number>();
const open = new Set([...parts.learn, ...parts.choose]);
for (const row of surveyRows) surveys.set(`${row.ref_area} ${row.source} ${row.time}`, Number(row.obs_value));
for (const row of surveyRows) {
  const estimate = people.get(`${row.ref_area} MAN ${row.time}`);
  if (open.has(row.ref_area!) && estimate) {
    gaps.push(Math.abs(estimate / Number(row.obs_value) - 1));
    // Same survey five years earlier: how far apart are the two growth rates, whichever way?
    const now = Number(row.obs_value), before = surveys.get(`${row.ref_area} ${row.source} ${Number(row.time) - 5}`);
    const earlier = people.get(`${row.ref_area} MAN ${Number(row.time) - 5}`);
    if (before && earlier) pace.push(Math.abs(yearly(before, now, 5) - yearly(earlier, estimate, 5)));
  }
}
gaps.sort((a, b) => a - b);
pace.sort((a, b) => a - b);
const at = (list: number[], share: number) => (list[Math.floor(list.length * share)]! * 100).toFixed(2);
console.log(`estimates against ${gaps.length} surveys, open countries: middle gap ${at(gaps, 0.5)}%, nine in ten below ${at(gaps, 0.9)}%`);
console.log(`five-year growth against ${pace.length} pairs of surveys, points a year: middle gap ${at(pace, 0.5)}, nine in ten below ${at(pace, 0.9)}`);
