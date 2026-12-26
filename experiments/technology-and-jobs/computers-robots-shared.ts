// Shared by computers-build.ts and robots-build.ts: reading and writing tables, figures of the World Bank, and the wall in front of the locked outcomes.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type { Parts } from "../split.ts";

export const here = import.meta.dirname;
export type Row = Record<string, string>;

/** Reads a table with commas and quotation marks. Line breaks inside quotation marks do not occur in these sources. */
export function read(path: string): Row[] {
  const lines = readFileSync(`${here}/data/${path}`, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const cells = (line: string) => line.includes('"')
    ? [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((found) => found[1]!.replace(/^"|"$/g, "").replaceAll('""', '"'))
    : line.split(",");
  const names = cells(lines[0]!);
  return lines.slice(1).map((line) => { const values = cells(line); return Object.fromEntries(names.map((name, i) => [name, values[i] ?? ""])); });
}

export const short = (value: number) => Number(value.toPrecision(6)).toString();
/** Growth in logs, per year. */
export const yearly = (from: number, to: number, years: number) => Math.log(to / from) / years;

export function write(file: string, rows: readonly Row[]): void {
  const names = Object.keys(rows[0]!);
  writeFileSync(`${here}/${file}`, [names.join(","), ...rows.map((row) => names.map((name) => row[name]).join(","))].join("\n") + "\n");
}

/** Outcomes of locked countries go into a file of their own. Only the number of rows is printed. */
export function writeOutcomes(wave: string, rows: readonly Row[], parts: Parts): void {
  const locked = new Set(parts.locked);
  const open = rows.filter((row) => !locked.has(row.country!)), closed = rows.filter((row) => locked.has(row.country!));
  write(`${wave}-outcomes.csv`, open);
  write(`${wave}-locked-outcomes.csv`, closed);
  console.log(`${wave}-outcomes.csv: ${open.length} rows; ${wave}-locked-outcomes.csv: ${closed.length} rows`);
}

/** World Bank figures of data/model.db by country code of two letters: the value of the year, or else of the first later year that has one. */
export function worldBank(measure: string, source: string, year: number): Map<string, { value: number; year: number }> {
  const query = `select place, year, value from figures where measure='${measure}' and source='worldbank/${source}'
    and year>=${year} and value is not null order by year`;
  const out = new Map<string, { value: number; year: number }>();
  const answer = execFileSync("sqlite3", ["-readonly", "-json", `${here}/../../data/model.db`, query], { encoding: "utf8", maxBuffer: 1e8 });
  for (const row of JSON.parse(answer)) {
    if (!out.has(row.place)) out.set(row.place, { value: row.value, year: row.year });
  }
  return out;
}

export const partOf = (parts: Parts, country: string) => parts.learn.includes(country) ? "learn" : parts.choose.includes(country) ? "choose" : "locked";

/** One row per country: its part, output per person in the first year, and whether it is in the richer half of this wave. */
export function writeCountries(wave: string, countries: readonly string[], parts: Parts, letters: ReadonlyMap<string, string>,
  year: number): void {
  const output = worldBank("gdp_per_person_ppp", "NY_GDP_PCAP_PP_CD", year);
  const known = countries.map((country) => ({ country, output: output.get(letters.get(country)!) }));
  const missing = known.filter((entry) => !entry.output).map((entry) => entry.country);
  if (missing.length) throw new Error(`no output per person for ${missing}`);
  const order = known.toSorted((a, b) => b.output!.value - a.output!.value);
  const richer = new Set(order.slice(0, Math.ceil(order.length / 2)).map((entry) => entry.country));
  write(`${wave}-countries.csv`, known.map(({ country, output: found }) => ({
    country, part: partOf(parts, country), output_per_person_dollars: short(found!.value), year: String(found!.year),
    richer_half: richer.has(country) ? "1" : "0" })));
  for (const part of ["learn", "choose", "locked"] as const) console.log(`${part}: ${parts[part].length} ${parts[part].toSorted().join(" ")}`);
}
