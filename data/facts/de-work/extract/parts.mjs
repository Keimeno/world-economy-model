// The parts of the gap between our index of contributors and the official one, year by year, as printed.
//   node data/facts/de-work/extract/parts.mjs   writes   parts.csv
// Office files (Excel) are kept in PARTS_RAW, or in a folder for temporary files; their checksums are below. They have no pages: the sheet stands in the
// column page. No figure is typed: all are read by this script. Where two editions print the same year, the newer one is taken for the kinds of insured people.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";
import { pdf, pdfRows, sheet } from "../../de-pensioners/extract/read.mjs";
import { FOLDER, save, table } from "./read.mjs";

const RAW = process.env.PARTS_RAW ?? join(tmpdir(), "de-work-parts");
const list = (name) => readCsv(readFileSync(join(FOLDER, name), "utf8"));
const url = Object.fromEntries([...list("documents.csv"), ...list("parts.documents.csv")].map((row) => [row.doc, row.url]));
/** The files read on 26 December 2026. Some addresses always hold the newest issue. */
const SHA = {
  "iab-hours-2026": "7c63cc04650b29410dcbd9a3f0e5bc7b1293373261a21263a3337ad26ae04f4e",
  "iab-hours-sex-2024": "a2a7231fcd3cb1d12a3627d7194547ddbbb04d0d73fad13b793513ebdfb57770",
  "destatis-accounts-2026": "66423e87902482986b77abbc314c820025be8346538f8b704927d81cf05dadb2",
  "states-accounts-2026": "884303753af5b044e343b6b81b6a3cf5028d1edb954165ba288bd052e955f974",
  "ba-features-2026": "c3ad82288a872f5a3e791be030d507af3f9d4bf945c220058e13b9e2fedfef96",
  "ba-features-west-2026": "2dbc934b6f948f6c22b06ecc5f0c0348ac686c469ba98ebad1f0886701804766",
  "ba-features-east-2026": "d039bcd486ca1892c15be44cb95667a372928e47baf312d8e82d9a5c88928967",
  "ba-short-time-2026": "6dcdcef0448e79f105192fc51c03537a2cefafec426d61098a20d11a58ae5682",
};
const PERSONS = "persons", MILLION = "million euros", HOURS = "hours a year", SHARE = "share", EUROS = "euros a year", FIRST = 1999, LAST = 2025;
const rows = [], failed = [];
const add = (doc, date, place, sex, figure, value, unit, page, age = "all") => {
  if (!Number.isFinite(value)) throw new Error(`${doc} ${date} ${place} ${sex} ${figure}: ${value}`);
  rows.push([doc, date, place, sex, age, figure, value, unit, page]);
};
const check = (ok, words) => { if (!ok) failed.push(words); };
const near = (a, b, by) => Math.abs(a - b) <= by;
const amount = (text) => Number(text.replace(/[ .€]/g, "").replace(",", "."));
const round = (value, digits = 0) => Number(value.toFixed(digits));
const inYears = (year) => year >= FIRST && year <= LAST;
const isNumber = (cell) => cell !== undefined && cell !== "" && Number.isFinite(Number(cell));
const textOf = async (doc, page) => (await pages(url[doc])).find((p) => p.page === page).text;

async function office(doc) {
  const file = join(RAW, `${doc}.xlsx`);
  if (!existsSync(file)) {
    const answer = await fetch(url[doc], { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } });
    if (!answer.ok) throw new Error(`${doc}: status ${answer.status}`);
    mkdirSync(RAW, { recursive: true });
    writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  if (createHash("sha256").update(readFileSync(file)).digest("hex") !== SHA[doc]) console.warn(`${doc}: not the file these figures were read from`);
  return file;
}

// ---- 1. Contributions of the general pension insurance

/**
 * Monthly papers of the supervising office: every edition prints two years. A year is taken from the edition after it. Its final result is printed until
 * 2009 only, later the months add up to the year. The edition of 2011 repeats the final result of 2009 by mistake, so a final result far off is not used.
 * A yearly total has to be the total up to November plus December. Two are not, though their months are in order: compulsory contributions of 2023 in the
 * edition of 2024, and those of the employment agency of 2021 in both editions (4,341.9 printed, 4,281.9 + 289.0 = 4,570.9). They are taken as misprints.
 */
async function byMonth() {
  const names = ["contributions_all", "contributions_compulsory", "contributions_unemployed"], editions = new Map();
  for (let edition = 2002; edition <= 2026; edition += 1) {
    const lines = (await textOf(`bas-months-${edition}`, 1)).split("\n").map((line) => line.trim());
    const cells = (line) => line.match(/\d[\d.]*,\d/g)?.map(amount) ?? [];
    const months = lines.filter((line) => /^(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember) /.test(line)).map(cells);
    if (months.length !== 24) throw new Error(`bas-months-${edition}: ${months.length} lines`);
    const sums = names.map((_, i) => months.slice(0, 12).reduce((sum, m) => sum + m[edition === 2026 && m.length === 3 ? i : 2 * i], 0));
    const last = months[23].length === 3 ? months[23] : names.map((_, i) => months[23][2 * i]);
    const step = names.map((_, i) => { // November so far plus December
      const at = (m) => m[edition === 2026 && m.length === 3 ? i : 2 * i];
      return at(months[22]) + at(months[11]);
    });
    const second = months[23].length === 3 ? undefined : names.map((_, i) => months[23][2 * i + 1]);
    sums.forEach((sum, i) => check(near(sum, last[i], 1.5),
      `bas-months-${edition}: ${names[i]} of the year before, months ${sum.toFixed(1)}, total ${last[i]}`));
    const final = cells(lines.find((line) => /^endg\. Jahresergebnis/.test(line)) ?? "");
    editions.set(edition, { last, second, final, step });
  }
  for (let year = 2001; year <= LAST; year += 1) {
    const next = editions.get(year + 1), own = editions.get(year);
    const usable = (values) => values.length === 3 && names.every((_, i) => near(values[i] / next.last[i], 1, 0.006)) ? values : undefined;
    const half = (final, side) => final.length === 6 ? names.map((_, i) => final[2 * i + side]) : [];
    const found = [[usable(next.final.length === 3 ? next.final : half(next.final, 0)), year + 1], [usable(half(own?.final ?? [], 1)), year],
      [next.last, year + 1]].find(([values]) => values);
    names.forEach((name, i) => {
      const misprint = found[0] === next.last && !near(next.last[i], next.step[i], 1.5), before = misprint && near(own.second[i], next.step[i], 1.5);
      const value = before ? own.second[i] : misprint ? round(next.step[i], 1) : found[0][i];
      add(`bas-months-${before ? year : found[1]}`, `${year}-12-31`, "DE", "both", name, value, MILLION, 1);
    });
  }
}

/** Final result of all contributions, West and East apart until 2003. The other papers are checked against it. */
async function finalTotals() {
  const doc = "drv-series-2019", seen = new Map();
  let place;
  for (const line of pdfRows(await pdf(url[doc]), 241).map((row) => row.map((cell) => cell.text))) {
    place = { "Alte Bundesländer": "DE-W", "Neue Bundesländer": "DE-E", Deutschland: "DE" }[line.join(" ")] ?? place;
    if (!place || !/^\d{4}$/.test(line[0]) || !inYears(Number(line[0]))) continue;
    seen.set(`${place}|${line[0]}`, amount(line[2]));
    add(doc, `${line[0]}-12-31`, place, "both", "contributions_all", amount(line[2]), MILLION, 241);
  }
  for (let year = 1999; year <= 2003; year += 1) {
    check(near(seen.get(`DE-W|${year}`) + seen.get(`DE-E|${year}`), seen.get(`DE|${year}`), 2), `contributions ${year}: West and East do not add up`);
  }
}

async function children() {
  const doc = "btd-21-1298", text = await textOf(doc, 5);
  const found = [...text.slice(text.indexOf("Beiträge für Kindererziehungszeiten")).matchAll(/^((?:19|20)\d\d) (\d{1,2}\.\d{3})$/gm)];
  check(found.length === 26, `children: ${found.length} years`);
  for (const [, year, value] of found) add(doc, `${year}-12-31`, "DE", "both", "contributions_children", amount(value), MILLION, 5);
}

/** What the care insurance pays for people who care at home: nearly all of it pension contributions. Private insurers are not in it. */
async function carers() {
  const doc = "bmg-care-money-2025";
  for (const page of [1, 2, 3]) {
    const text = await textOf(doc, page), years = /^20\d\d(?: 20\d\d)+$|^19\d\d(?: \d{4})+$/m.exec(text)[0].split(" ");
    const values = /^Soziale Sicherung der Pflegepersonen ([\d, ]+)$/m.exec(text)[1].trim().split(" ");
    if (years.length !== values.length) throw new Error(`care money, page ${page}`);
    years.forEach((year, i) => inYears(Number(year)) && add(doc, `${year}-12-31`, "DE", "both", "care_insurance_for_carers", round(amount(values[i]) * 1000),
      MILLION, page));
  }
  const facts = "bmg-care-facts-2026";
  for (const [, year, during, , billion] of (await textOf(facts, 18)).matchAll(/^(20\d\d) ([\d.]+) ([\d.]+) (\d,\d)$/gm)) {
    add(facts, `${year}-12-31`, "DE", "both", "insured_carers_in_year", amount(during), PERSONS, 18);
    add(facts, `${year}-12-31`, "DE", "both", "contributions_carers_rounded", round(amount(billion) * 1000), MILLION, 18);
  }
}

/** What employers pay for small jobs in firms, as a share of the pay. In private households it is 5% since April 2003. */
async function smallJobRates() {
  const doc = "btd-19-27860", text = (await textOf(doc, 8)).replace(/\s+/g, " ");
  const first = /ab dem 1\. April 1999 verpflichtet, .{0,160}zunächst in Höhe von 10 bzw\. (\d+) Prozent/.exec(text);
  const later = /Seit 1\. Juli 2006 .{0,160}bzw\. (\d+) Prozent zur Rentenversicherung/.exec(text);
  add(doc, "1999-04-01", "DE", "both", "small_jobs_employer_rate", Number(first[1]) / 100, SHARE, 8);
  add(doc, "2006-07-01", "DE", "both", "small_jobs_employer_rate", Number(later[1]) / 100, SHARE, 8);
}

/** The only full list by kind that could be opened: the accounts of 2024. */
async function accounts2024() {
  const doc = "bmas-accounts-2024", text = (await textOf(doc, 75)).replace(/\nArbeit \(siehe/, " Arbeit (siehe");
  const value = (code) => {
    const line = new RegExp(`^${code} [\\s\\S]*?(-|\\d[\\d.]*) (?:-|\\d[\\d.]*) (?:-|\\d[\\d.]*)$`, "m").exec(text);
    return line[1] === "-" ? 0 : amount(line[1]) / 1000;
  };
  const names = { 200: "over_collectors", 201: "artists", 202: "craftsmen", 203: "paid_directly", 204: "service", 206: "sick_pay", 207: "injury_pay",
    208: "sick_pay_xiv", 209: "transition_pay_xiv", 210: "voluntary", 220: "added_later", 222: "carers", 223: "children", 224: "unemployed",
    225: "basic_support", 226: "transition_pay", 23: "other" };
  for (const [code, name] of Object.entries(names)) {
    add(doc, "2024-12-31", "DE", "both", `contributions_2024_${name}`, round(value(code), 3), MILLION, 75);
  }
  const sum = (from, to) => Object.keys(names).filter((c) => c >= from && c <= to).reduce((total, c) => total + value(c), 0);
  check(near(sum(200, 209), value(20), 0.01), "accounts of 2024: compulsory contributions do not add up");
  check(near(sum(220, 226), value(22), 0.01), "accounts of 2024: other compulsory contributions do not add up");
  add(doc, "2024-12-31", "DE", "both", "contributions_all", round(value(20) + value(21) + value(22) + value(23), 3), MILLION, 75);
}

// ---- 2. Insured people by kind on 31 December, without pensioners

const insured = new Map();
/** The first source of a figure is kept; a later one is only compared. */
function person(doc, year, place, sex, figure, value, page) {
  const key = [year, place, sex, figure].join("|"), before = insured.get(key);
  if (before !== undefined) return check(before === value, `${key}: ${before}, but ${value} in ${doc}`);
  insured.set(key, value);
  add(doc, `${year}-12-31`, place, sex, figure, value, PERSONS, page);
}
const COUNT = /^\d{1,3}(\.\d{3})*$/, isCount = (text) => COUNT.test(text) || /^[-–]+$/.test(text), countOf = (text) => COUNT.test(text) ? amount(text) : 0;
/** Kinds in the order of the table. Small jobs come twice: with own contributions among the compulsory, without them further down. */
const KINDS = [[/^Aktiv Versicherte/, "insured_active"], [/^(und zwar )?Pflichtversicherte(?! am)/, "insured_compulsory"],
  [/^(vers\.)?.*pflichtig Beschäftigte/, "insured_employees"], [/Altersteilzeit/, "insured_part_time_before_pension"],
  [/^(versicherungsfreie )?(geringfügig )?Beschäftigte|^Geringfügig Beschäfti|^- Beschäftigte/, "small"], [/SGB III$/, "insured_unemployed"],
  [/SGB II$/, "insured_basic_support"], [/sonstige Leistungsempfänger/, "insured_other_benefits"],
  [/Pflegepersonen/, "insured_carers"], [/^Selbständige/, "insured_self_employed"],
  [/^freiwillig Versicherte(?! am)/i, "insured_voluntary"],
  [/^Anrechnungszeitversicherte(?! am)|^\*{4}\)$|SGB II\)$/, "insured_gap_time"], [/^Versicherte insgesamt/, "insured_all"]];

/** One table of a pension report: every line has as many numbers as `columns` ([year, place, sex]), taken from the right. */
async function kinds(doc, page, columns) {
  const sums = new Map();
  let voluntary = false, employees = false;
  for (const row of pdfRows(await pdf(url[doc]), page)) {
    const cells = row.map((cell) => cell.text), numbers = [];
    while (cells.length && isCount(cells.at(-1)) && numbers.length < columns.length) numbers.unshift(cells.pop());
    while (cells.length && isCount(cells.at(-1))) cells.pop(); // columns of the old branches
    const name = cells.join(" "), found = numbers.length === columns.length && KINDS.find(([words]) => words.test(name))?.[1];
    if (!found || / am 31\.12\./.test(name)) continue; // the year before stands below in the old tables
    if (found === "insured_voluntary") voluntary = true;
    if (found === "insured_employees") employees = true;
    const early = employees ? "insured_small_jobs_own" : "insured_employees"; // the first line of employees is all of them, however it is worded
    employees ||= found === "small";
    const figure = found !== "small" ? found : voluntary ? "insured_small_jobs_flat" : early;
    numbers.forEach((text, i) => {
      person(doc, ...columns[i], figure, countOf(text), page);
      sums.set([...columns[i], figure].join("|"), countOf(text));
    });
  }
  return sums;
}
const both = (sums, doc, year, page) => { // old tables print men and women only
  for (const [key, men] of [...sums]) if (key.split("|")[2] === "men") {
    person(doc, year, "DE", "both", key.split("|")[3], men + sums.get(key.replace("|men|", "|women|")), page);
  }
};
const SEXES = ["both", "men", "women"];

async function insuredByKind() {
  await kinds("rvb-2026", 61, [2023, 2024, 2025].flatMap((year) => SEXES.map((sex) => [year, "DE", sex])));
  const reports = { 2024: 59, 2023: 59, 2022: 60, 2021: 56, 2020: 57, 2019: 55, 2018: 53, 2017: 53, 2016: 59, 2015: 54, 2014: 55, 2013: 53, 2010: 44,
    2009: 42, 2008: 46, 2007: 46 };
  for (const [report, page] of Object.entries(reports).reverse()) {
    await kinds(`rvb-${report}`, page, ["DE-W", "DE-E", "DE"].flatMap((place) => SEXES.map((sex) => [report - 2, place, sex])));
  }
  for (const [report, page] of [[2006, 45], [2005, 45], [2004, 49], [2003, 13]]) {
    both(await kinds(`rvb-${report}`, page, [[report - 2, "DE", "men"], [report - 2, "DE", "women"]]), `rvb-${report}`, report - 2, page);
  }
  for (const [report, page] of [[2013, 52], [2008, 45], [2005, 44], [2003, 12]]) await overview(`rvb-${report}`, page);
}

/** The overview of three years, for the years without a table by kind and for West and East before 2005. */
async function overview(doc, page) {
  const figures = ["insured_all", "insured_active", "insured_compulsory", "insured_voluntary", "insured_small_jobs_flat", "insured_gap_time"];
  let place, sex = "both";
  for (const cells of pdfRows(await pdf(url[doc]), page).map((row) => row.map((cell) => cell.text))) {
    const line = cells.join(" ");
    sex = { "Männer und Frauen": "both", Männer: "men", Frauen: "women" }[line] ?? sex;
    place = { "Alte Länder": "DE-W", "Neue Länder": "DE-E", Deutschland: "DE" }[line] ?? place;
    if (place && /^\d{4}$/.test(cells[0]) && cells.length === 10 && cells.slice(1).every(isCount)) figures.forEach((figure, i) =>
      person(doc, Number(cells[0]), place, sex, figure, countOf(cells[i + 1]), page));
  }
}

/** The insurance's own book: kinds for 2000, 2009 and 2010, and everybody with a compulsory contribution at any time of the year. */
async function book() {
  const doc = "drv-series-2019", file = await pdf(url[doc]);
  const kindsOfBook = ["insured_compulsory", "insured_employees", "insured_part_time_before_pension", "insured_self_employed", "service",
    "insured_all_unemployed", "insured_other_benefits", "insured_carers"];
  const read = (page, figures, sexes) => {
    let place;
    for (const cells of pdfRows(file, page).map((row) => row.map((cell) => cell.text))) {
      place = { "Alte Bundesländer": "DE-W", "Neue Bundesländer": "DE-E", Deutschland: "DE" }[cells.join(" ")] ?? place;
      if (cells[1] === "1") cells.splice(1, 1); // mark of a footnote
      const year = Number(cells[0]);
      if (!place || !/^\d{4}$/.test(cells[0]) || !inYears(year) || cells.length <= figures.length) continue;
      figures.forEach((figure, i) => figure !== "service" && person(doc, year, place, sexes[i] ?? sexes[0], figure, countOf(cells[i + 1]), page));
    }
  };
  [[29, "both"], [30, "men"], [31, "women"]].forEach(([page, sex]) => read(page, kindsOfBook, [sex]));
  read(32, ["insured_compulsory_in_year", "insured_compulsory_in_year", "insured_compulsory_in_year"], SEXES);
}

function insuredSums() {
  const at = (year, place, sex, figure) => insured.get([year, place, sex, figure].join("|"));
  for (const [key, value] of insured) {
    const [year, place, sex, figure] = key.split("|");
    const men = at(year, place, "men", figure), women = at(year, place, "women", figure);
    const west = at(year, "DE-W", sex, figure), east = at(year, "DE-E", sex, figure);
    if (sex === "both" && men !== undefined && women !== undefined) check(men + women === value, `${key}: men and women are ${men + women}, printed ${value}`);
    if (place === "DE" && west !== undefined && east !== undefined) {
      check(west + east === value, `${key}: West and East are ${west + east}, printed ${value}`);
    }
  }
}

// ---- 3. Wages of the national accounts and pay near the income limit

async function nationalAccounts() {
  const doc = "destatis-accounts-2026", file = await office(doc);
  const read = (page, figures) => {
    const seen = new Set(); // the same years come again below, as growth
    for (const row of sheet(file, page)) {
      if (!/^\d{4}$/.test(row[0] ?? "") || !inYears(Number(row[0])) || seen.has(row[0])) continue;
      seen.add(row[0]);
      for (const [column, [figure, unit, times]] of Object.entries(figures)) if (isNumber(row[column])) add(doc, `${row[0]}-12-31`, "DE", "both", figure,
        round(row[column] * times), unit, page);
    }
  };
  read("2.1.8", { 3: ["wages_residents", MILLION, 1000] });
  read("2.1.10", { 1: ["wages_per_employee", EUROS, 1] });
  read("2.1.9", { 1: ["wages", MILLION, 1000], 2: ["wages_without_small_jobs", MILLION, 1000], 3: ["workers", PERSONS, 1000],
    4: ["workers_without_small_jobs", PERSONS, 1000], 5: ["workers_small_jobs", PERSONS, 1000] });
}

/** West without Berlin, East with Berlin, as the Federal Employment Agency divides. The pension insurance counts West Berlin to the West. */
async function stateAccounts() {
  const doc = "states-accounts-2026", file = await office(doc);
  for (const [page, figure, unit, times] of [["2.1", "wages", MILLION, 1], ["3.", "wages_without_small_jobs", MILLION, 1], ["9.1", "workers", PERSONS, 1000],
    ["10.", "workers_without_small_jobs", PERSONS, 1000]]) {
    const all = sheet(file, page), head = all[2].map((cell) => (cell ?? "").replace(/_x000D_|\s+/g, " ").replace(/ +/g, " ").trim()), seen = new Set();
    const west = head.indexOf("Westdeutschland ohne Berlin"), east = head.indexOf("Ostdeutschland mit Berlin"), whole = head.indexOf("Deutschland");
    for (const row of all) { // the same years come again below, as growth and as shares
      if (!/^\d{4}$/.test(row[0] ?? "") || !inYears(Number(row[0])) || seen.has(row[0]) || !isNumber(row[west])) continue;
      seen.add(row[0]);
      check(near(Number(row[west]) + Number(row[east]), Number(row[whole]), 2), `${doc} ${page} ${row[0]}: West and East do not add up`);
      add(doc, `${row[0]}-12-31`, "DE-W", "both", figure, round(row[west] * times), unit, page);
      add(doc, `${row[0]}-12-31`, "DE-E", "both", figure, round(row[east] * times), unit, page);
    }
  }
}

/** Full-time employees whose pay class begins at or above the income limit. For all of Germany the limit of the East is used, so take West and East. */
async function nearLimit() {
  const doc = "btd-20-3836", all = pdfRows(await pdf(url[doc]), 94).map((row) => row.map((cell) => cell.text));
  const sums = [];
  let year;
  for (const cells of all) {
    if (/^20\d\d$/.test(cells[0]) && cells[1] === "Westdeutschland") year = cells.shift();
    const place = { Westdeutschland: "DE-W", Ostdeutschland: "DE-E" }[cells[0]];
    if (cells[0] === "Deutschland") sums.push(amount(cells.at(-3)));
    if (!place || !/,\d$/.test(cells.at(-1))) continue;
    const [people, above, percent] = cells.slice(-3).map(amount);
    check(near((above / people) * 100, percent, 0.051), `${doc} ${year} ${place}: share`);
    if (place === "DE-E") check(near(rows.at(-3)[6] + people, sums.at(-1), 5000), `${doc} ${year}: West and East do not add up`);
    add(doc, `${year}-12-31`, place, "both", "full_time_with_pay", people, PERSONS, 94);
    add(doc, `${year}-12-31`, place, "both", "full_time_at_limit", above, PERSONS, 94);
    add(doc, `${year}-12-31`, place, "both", "share_full_time_at_limit", round(above / people, 5), SHARE, 94);
  }
}

// ---- 4. Hours

async function hours() {
  const doc = "iab-hours-2026", page = "D barrierefrei", all = sheet(await office(doc), page);
  const row = (words, from = 0) => all.findIndex((r, i) => i >= from && words.test((r[0] ?? "").trim()));
  const real = row(/^Tatsächliche Arbeitszeit/), figures = [
    [row(/^Beschäftigte Arbeitnehmer/), "workers_hours_account", PERSONS, 1000], [row(/^Vollzeit$/), "workers_full_time", PERSONS, 1000],
    [row(/^Teilzeit$/), "workers_part_time", PERSONS, 1000],
    [row(/^Teilzeitquote/), "share_part_time", SHARE, 0.01, 5], [row(/^Mehrfachbeschäftigte/), "workers_with_second_job", PERSONS, 1000],
    [row(/^Arbeitszeit Voll- und Teilzeit/, real), "hours_main_job", HOURS, 1, 1], [row(/^Arbeitszeit Vollzeit/, real), "hours_full_time", HOURS, 1, 1],
    [row(/^Arbeitszeit Teilzeit/, real), "hours_part_time", HOURS, 1, 1], [row(/^Arbeitszeit einschl\. Nebenjobs/, real), "hours_with_second_jobs",
      HOURS, 1, 1],
    [row(/^Kurzarbeitseffekt/), "hours_lost_short_time_per_worker", HOURS, 1, 2]];
  all[2].forEach((cell, column) => {
    const year = all[1][column];
    if (!/^Jahr/.test(cell ?? "") || !inYears(Number(year))) return;
    for (const [i, figure, unit, times, digits] of figures) if (isNumber(all[i][column])) {
      add(doc, `${year}-12-31`, "DE", "both", figure, round(all[i][column] * times, digits), unit, page);
    }
    const [people, full, part] = figures.map(([i]) => Number(all[i][column]));
    check(near(full + part, people, 0.5), `${doc} ${year}: full and part time do not add up`);
  });
}

async function hoursBySex() {
  const doc = "iab-hours-sex-2024", file = await office(doc);
  const parts = [["Vollzeitbeschäftigte", "Personen", "workers_full_time", PERSONS, 1000],
    ["Vollzeitbeschäftigte", "Jahresarbeitszeit", "hours_full_time", HOURS, 1, 1], ["Teilzeitbeschäftigte", "Personen", "workers_part_time", PERSONS, 1000],
    ["Teilzeitbeschäftigte", "Jahresarbeitszeit", "hours_part_time", HOURS, 1, 1],
    ["Beschäftigte inkl. Mehfach", "Jahresarbeitszeit", "hours_with_second_jobs", HOURS, 1, 1], ["Teilzeitquoten", "Personen", "share_part_time",
      SHARE, 0.01, 4]];
  for (const [page, block, figure, unit, times, digits] of parts) {
    const all = sheet(file, page), head = all.find((r) => r.includes("1999")), start = all.findIndex((r) => (r[0] ?? "").trim() === block);
    if (![["Insges.", 0], ["Männer", 1], ["Frauen", 2]].every(([name, i]) => all[start + i][1] === name)) throw new Error(`${doc} ${page} ${block}`);
    head.forEach((year, column) => {
      if (!/^\d{4}$/.test(year ?? "") || !inYears(Number(year))) return;
      const [together, men, women] = [0, 1, 2].map((i) => Number(all[start + i][column]));
      if (block === "Personen" && times === 1000) check(near(men + women, together, 0.25), `${doc} ${page} ${year}: men and women do not add up`);
      add(doc, `${year}-12-31`, "DE", "men", figure, round(men * times, digits), unit, page);
      add(doc, `${year}-12-31`, "DE", "women", figure, round(women * times, digits), unit, page);
    });
  }
}

// ---- 5. Federal Employment Agency: 30 June of every year, by place of work

async function features() {
  const got = new Map();
  for (const [doc, place] of [["ba-features-2026", "DE"], ["ba-features-west-2026", "DE-W"], ["ba-features-east-2026", "DE-E"]]) {
    const file = await office(doc);
    for (const [page, figures] of [["Tab. 1", { 2: ["employees", "both"], 3: ["employees", "men"], 4: ["employees", "women"],
      5: ["employees_full_time", "both"], 6: ["employees_part_time", "both"] }],
      ["Tab. 2", { 2: ["trainees", "both"], 3: ["trainees", "men"], 4: ["trainees", "women"] }], ["Tab. 8", { 2: ["small_jobs_all", "both"] }],
      ["Tab. 9", { 2: ["small_jobs_only", "both"], 3: ["small_jobs_only", "men"], 4: ["small_jobs_only", "women"] }],
      ["Tab. 10", { 2: ["small_jobs_beside", "both"], 3: ["small_jobs_beside", "men"], 4: ["small_jobs_beside", "women"] }]]) {
      let year;
      for (const row of sheet(file, page).slice(10)) {
        if (/^\d{4}$/.test(row[0] ?? "")) year = row[0];
        if (row[1] !== "Juni") continue;
        for (const [column, [figure, sex]] of Object.entries(figures)) if (isNumber(row[column])) {
          got.set([year, place, sex, figure].join("|"), Number(row[column]));
          if (place !== "DE" || figure !== "employees") add(doc, `${year}-06-30`, place, sex, figure, Number(row[column]), PERSONS, page); // in counted.csv
        }
      }
    }
  }
  const counted = new Map(table("counted.csv").filter((r) => r.doc === "ba-age-2026" && r.age === "all")
    .map((r) => [`${r.date.slice(0, 4)}|DE|${r.sex}|employees`, Number(r.value)]));
  for (const [key, value] of counted) check(got.get(key) === value, `${key}: ${got.get(key)}, in counted.csv ${value}`);
  for (const [key, value] of got) {
    const [year, place, sex, figure] = key.split("|"), part = (p, s = sex, f = figure) => got.get([year, p, s, f].join("|"));
    if (place === "DE") { // a few people have no known place of work
      const rest = (value - part("DE-W") - part("DE-E")) / value;
      check(rest >= 0 && rest < 0.003, `${key}: ${(rest * 100).toFixed(2)}% are neither in the West nor in the East`);
    }
    if (sex === "both" && part(place, "men") !== undefined) check(part(place, "men") + part(place, "women") === value, `${key}: men and women do not add up`);
    if (figure === "small_jobs_all") {
      check(part(place, "both", "small_jobs_only") + part(place, "both", "small_jobs_beside") === value, `${key}: kinds do not add up`);
    }
  }
}

async function shortTime() {
  const doc = "ba-short-time-2026", page = "Kurzarbeit ab 1992";
  for (const row of sheet(await office(doc), page)) {
    const year = /^JD \/ JS (\d{4})/.exec(row[0] ?? "")?.[1];
    if (!year || !inYears(Number(year))) continue;
    check(near(Number(row[7]) + Number(row[8]), Number(row[4]), 0.01), `${doc} ${year}: men and women do not add up`);
    for (const [sex, column] of [["both", 4], ["men", 7], ["women", 8]]) {
      add(doc, `${year}-12-31`, "DE", sex, "short_time_workers_year", round(Number(row[column])), PERSONS, page);
    }
    add(doc, `${year}-12-31`, "DE", "both", "short_time_full_jobs_lost", round(Number(row[9])), PERSONS, page);
  }
}

await byMonth(); await finalTotals(); await children(); await carers(); await smallJobRates(); await accounts2024();
await insuredByKind(); await book(); insuredSums();
await nationalAccounts(); await stateAccounts(); await nearLimit();
await hours(); await hoursBySex(); await features(); await shortTime();
const keys = rows.map((row) => row.slice(0, 6).join("|"));
if (new Set(keys).size !== keys.length) throw new Error(`printed twice: ${keys.filter((key, i) => keys.indexOf(key) !== i).slice(0, 5)}`);
save("parts.csv", ["doc", "date", "place", "sex", "age", "figure", "value", "unit", "page"], rows);
console.log(failed.length ? `does not fit:\n  ${failed.join("\n  ")}` : "all printed sums fit");
