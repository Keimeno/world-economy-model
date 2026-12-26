// Tidy tables for the wave "computers" from the November 2009 release of EU KLEMS.
//   sh experiments/technology-and-jobs/computers-fetch.sh && node experiments/technology-and-jobs/computers-build.ts
// A case is ten years long: use rises from 1995 to 2000, jobs are counted from 2000 to 2005. The five years before are 1995 to 2000.
import { split } from "../split.ts";
import { partOf, read, type Row, short, worldBank, write, writeCountries, writeOutcomes, yearly } from "./computers-robots-shared.ts";

const [first, middle, last] = [1995, 2000, 2005];
// The finest industries that do not overlap and have figures on computers in every country. P (private households) has none.
const crossing = ["A_B", "C", "D15_D16", "D17_D19", "D20", "D21_D22", "D23", "D24", "D25", "D26", "D27_D28", "D29", "D30_D33", "D34_D35", "D36_D37"];
const others = ["E", "F", "G50", "G51", "G52", "H", "I60_I63", "I64", "J", "K70", "K71_K74", "L", "M", "N", "O"];
const industries = [...crossing, ...others];
const letters = new Map(Object.entries({
  AUS: "AU", AUT: "AT", BEL: "BE", CZE: "CZ", DEU: "DE", DNK: "DK", ESP: "ES", FIN: "FI",
  FRA: "FR", GBR: "GB", HUN: "HU", IRL: "IE", ITA: "IT", JPN: "JP",
  NLD: "NL", SVN: "SI", SWE: "SE", USA: "US" }));

const wanted = new Set(["CAPIT_QPH", "EMP", "COMP", "H_EMPE"]), years = new Set([first, middle, last].map(String));
const figures = new Map<string, number>();
for (const row of read("euklems-2009/09I_output.csv")) {
  if (!wanted.has(row.var!) || !years.has(row.year!) || row.value === "" || row.value === "NA") continue;
  const key = `${row.iso3!.replace("USA-NAICS", "USA")} ${row.isic3} ${row.var} ${row.year}`, value = Number(row.value);
  if (figures.has(key) && figures.get(key) !== value) throw new Error(`two different figures for ${row.iso3} ${row.isic3} ${row.var}`);
  figures.set(key, value);
}
const get = (country: string, industry: string, name: string, year: number) => figures.get(`${country} ${industry} ${name} ${year}`);

const withComputers = [...figures.keys()].filter((key) => key.includes("CAPIT_QPH")).map((key) => key.split(" ")[0]!);
const countries = [...new Set(withComputers)].filter((country) => !/^EU/.test(country)).sort();
const parts = split("computers", countries);
writeCountries("computers", countries, parts, letters, first);

// Own currency into dollars of the same purchasing power, 1995: output in own currency divided by output in such dollars.
const money = worldBank("gdp_own_currency", "NY_GDP_MKTP_CN", first), dollars = worldBank("gdp_per_person_ppp", "NY_GDP_PCAP_PP_CD", first);
const people = worldBank("population_midyear", "SP_POP_TOTL", first);
const rate = (country: string) => {
  const place = letters.get(country)!, entries = [money, dollars, people].map((table) => table.get(place)!);
  if (entries.some((entry) => entry.year !== first)) throw new Error(`no exchange rate for ${country}`);
  return entries[0]!.value / (entries[1]!.value * entries[2]!.value);
};

const use: Row[] = [], outcomes: Row[] = [], dropped: string[] = [];
for (const country of countries) for (const industry of industries) {
  const before = get(country, industry, "CAPIT_QPH", first), after = get(country, industry, "CAPIT_QPH", middle);
  const jobs = [first, middle, last].map((year) => get(country, industry, "EMP", year));
  if (before === undefined || after === undefined || jobs.some((count) => !count || count <= 0)) { dropped.push(`${country} ${industry}`); continue; }
  const one = rate(country);
  use.push({ country, part: partOf(parts, country), industry, crosses_borders: crossing.includes(industry) ? "1" : "0", first_year: String(first),
    use_1995: short(before / one), use_2000: short(after / one), rise: short((after - before) / one),
    rise_logs_per_year: before > 0 && after > 0 ? short(yearly(before, after, middle - first)) : "" });
  const pay = [first, middle, last].map((year) => {
    const sum = get(country, industry, "COMP", year), hours = get(country, industry, "H_EMPE", year);
    return sum && hours ? sum / hours : undefined;
  });
  const paid = pay.every((value) => value !== undefined && value > 0) ? pay as number[] : undefined;
  outcomes.push({ country, industry, people_1995: short(jobs[0]!), people_2000: short(jobs[1]!), people_2005: short(jobs[2]!),
    jobs_growth_before: short(yearly(jobs[0]!, jobs[1]!, 5)), jobs_growth_after: short(yearly(jobs[1]!, jobs[2]!, 5)),
    pay_growth_before: paid ? short(yearly(paid[0]!, paid[1]!, 5)) : "", pay_growth_after: paid ? short(yearly(paid[1]!, paid[2]!, 5)) : "" });
}
write("computers-use.csv", use);
console.log(`computers-use.csv: ${use.length} rows, ${countries.length} countries, ${industries.length} industries; left out: ${dropped.join(", ") || "none"}`);
writeOutcomes("computers", outcomes, parts);

// Check: the industries, with private households, have to add up to all jobs. Locked countries are not checked.
const off = countries.filter((country) => partOf(parts, country) !== "locked").flatMap((country) => [first, middle, last].map((year) => {
  const sum = [...industries, "P"].reduce((total, industry) => total + (get(country, industry, "EMP", year) ?? 0), 0);
  return { country, year, gap: Math.abs(sum / get(country, "TOT", "EMP", year)! - 1) };
})).sort((a, b) => b.gap - a.gap);
console.log(`industries against all jobs, open countries: largest gap ${(off[0]!.gap * 100).toFixed(3)}% (${off[0]!.country} ${off[0]!.year})`);
