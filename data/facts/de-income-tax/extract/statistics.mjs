// Reads the income tax statistics (EVAS 73111) into ../figures/classes-*.csv, expenses.csv and totals-by-year.csv.   node statistics.mjs
// Files from 2018 on are tables (xlsx, kept in data/raw/income-tax/), the older ones PDFs that tools/source.mjs keeps.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";
import { sheet } from "./xlsx.mjs";

const HERE = import.meta.dirname, RAW = join(HERE, "../../../raw/income-tax"), OUT = join(HERE, "../figures");
const DESTATIS = "https://www.destatis.de/DE/Themen/Staat/Steuern/Lohnsteuer-Einkommensteuer/Publikationen/Downloads-Lohn-und-Einkommenssteuern/";
const LIBRARY = "https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/";
export const PDFS = {
  2012: `${LIBRARY}DEHeft_derivate_00027085/2140710127004.pdf`, 2013: `${LIBRARY}DEHeft_derivate_00032417/2140710137004.pdf`,
  2014: `${LIBRARY}DEHeft_derivate_00035756/2140710147004.pdf`, 2015: "https://media.frag-den-staat.de/files/foi/421109/lohn-einkommensteuer-2140710157004.pdf",
  2016: `${LIBRARY}DEHeft_derivate_00057816/2140710167004_korrektur.pdf`, 2017: `${LIBRARY}DEHeft_derivate_00060706/2140710177004_KorrQ.pdf`,
};
const TABLES = [2018, 2019, 2020, 2021, 2022];
export const tableUrl = (year) => `${DESTATIS}statistischer-bericht-lohn-einkommensteuer-2140710${year % 100}7005.xlsx?__blob=publicationFile`;

const HEAD = "doc,figure,place,variant,about,value,unit,page,note";
const COUNT = "taxpayers", MONEY = "million euros";
const row = (doc, figure, variant, year, value, unit, page, note = "") => [doc, figure, "DE", variant, year, value, unit, page, note].join(",");
const write = (name, rows) => writeFileSync(join(OUT, name), `${HEAD}\n${rows.join("\n")}\n`);
const million = (euros) => String(Number((euros / 1e6).toFixed(3)));

// --- Tables from 2018 on ---

async function book(year) {
  mkdirSync(RAW, { recursive: true });
  const file = join(RAW, `lest-${year}.xlsx`);
  if (!existsSync(file)) {
    const answer = await fetch(tableUrl(year), { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" } });
    if (!answer.ok) throw new Error(`${tableUrl(year)}: status ${answer.status}`);
    writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  console.log(`${year} sha256 ${createHash("sha256").update(readFileSync(file)).digest("hex")}`);
  return file;
}

/** Beginning of the name in the table, and our two names: how many people, how much money. */
const BY_INCOME = [
  ["Zu versteuerndes Einkommen", "taxpayers", "taxable_income"], ["Tarifliche Einkommensteuer", "taxpayers_with_curve_tax", "curve_tax"],
  ["Steuerermäßigungen", "tax_reduction_taxpayers", "tax_reductions"], ["Festzusetzende Einkommensteuer", "taxpayers_with_tax", "tax_due"],
  ["Abzuziehende Freibeträge für Kinder", "child_allowance_taxpayers", "child_allowances"],
  ["Hinzuzurechnendes Kindergeld", "child_benefit_added_taxpayers", "child_benefit_added"],
  ["Abzüglich Entlastungsbetrag für Alleinerziehende", "single_parent_taxpayers", "single_parent_relief"],
  ["nichtselbstständige Arbeit positive Einkünfte", "employment_taxpayers", "employment_income"],
  ["Kapitalvermögen positive Einkünfte", "capital_income_taxpayers", "capital_income"],
  ["Abgeltungsteuer nach", "flat_capital_tax_taxpayers", "flat_capital_tax"],
];
const BY_PAY = [
  ["Bruttolohn", "pay_cases", "gross_pay"], ["Werbungskosten insgesamt", "work_expense_cases", "work_expenses"],
  ["Arbeitnehmer-Pauschbetrag", "flat_deduction_cases", "flat_deduction"], ["erhöhte Werbungskosten zusammen", "higher_expense_cases", "higher_expenses"],
  ["erhöhte Werbungskosten für Fahrten", "commuting_cases", "commuting"],
  ["Werbungskosten-Pauschbetrag für Versorgungsbezüge", "civil_pension_cases", "civil_pension_deduction"],
];
const named = (list, text) => list.find(([start]) => (start === "Bruttolohn" ? text === start : text.startsWith(start)));

/** "von 10 348 bis unter 12 500 EUR" as "10348 to 12500". */
function classOf(text) {
  const numbers = (text.match(/\d[\d ]*\d|\d/g) ?? []).map((n) => n.replace(/ /g, ""));
  if (/^insgesamt/i.test(text)) return "total";
  if (/^unter 0/.test(text)) return "below 0";
  return /oder mehr/.test(text) ? `${numbers[0]} and more` : `${numbers[0]} to ${numbers[1]}`;
}

async function fromTables() {
  const expenses = [];
  for (const year of TABLES) {
    const file = await book(year), doc = `lest-${year}`, rows = [];
    for (const [, , table, income, item, , people, money] of sheet(file, "csv-73111-02").slice(1)) {
      const names = named(BY_INCOME, item ?? "");
      if (!names || people === ".") continue; // a dot: the office may not print it, because it would show single people
      const variant = `${/Grund/.test(table) ? "alone" : "couple"} ${classOf(income)}`;
      rows.push(row(doc, names[1], variant, year, people, COUNT, "csv-73111-02"), row(doc, names[2], variant, year, million(money), MONEY, "csv-73111-02"));
    }
    write(`classes-${year}.csv`, rows);
    if (year < 2021) continue; // printed since 2021 only
    for (const [, , pay, item, , people, money] of sheet(file, "csv-73111-08").slice(1)) {
      const names = named(BY_PAY, item ?? "");
      if (!names) continue;
      const variant = `pay ${classOf(pay)}`;
      expenses.push(row(doc, names[1], variant, year, people, "cases", "csv-73111-08"), row(doc, names[2], variant, year, million(money), MONEY, "csv-73111-08"));
    }
  }
  write("expenses.csv", expenses);
}

// --- PDFs up to 2017 ---

const spaced = (n) => n.toLocaleString("en").replaceAll(",", " ");
const NUMBER = /^\d{1,3}( \d{3})*$/;
/** All ways to read "1 325 9 199 561 109" as so many numbers. A minus stands before a negative number, alone it means nothing. */
function readings(tokens, count) {
  if (count === 0) return tokens.length === 0 ? [[]] : [];
  const found = [];
  if (tokens[0] === "-" && tokens.length >= count) found.push(...readings(tokens.slice(1), count - 1).map((rest) => [0, ...rest]));
  const sign = tokens[0] === "-" ? 1 : 0;
  for (let n = 1; n <= 4 && sign + n <= tokens.length; n += 1) {
    const text = tokens.slice(sign, sign + n).join(" ");
    if (!NUMBER.test(text)) break;
    const value = Number(text.replace(/ /g, "")) * (sign ? -1 : 1);
    found.push(...readings(tokens.slice(sign + n), count - 1).map((rest) => [value, ...rest]));
  }
  return found;
}

/** Child allowances, taxable income, tax due, still to pay, to be paid back: people and 1,000 euros each. `leftPage`: the row there starts with the same people. */
function sensible([kids, allowances, people, income, taxed, tax, paying, toPay, returned, back], from, to, leftPage) {
  const mean = (income * 1000) / people, share = tax / Math.max(1, income), each = (allowances * 1000) / Math.max(1, kids);
  const inClass = from === undefined ? true : from < 0 ? mean < 0 : mean >= Math.max(0, from - 1) && mean <= to;
  return people > 0 && inClass && kids <= people && toPay >= 0 && back <= 0 && taxed <= people * 1.01 && tax >= 0 && paying <= people && returned <= people
    && (kids === 0 ? allowances === 0 : each > 2000 && each < 25000) && (income <= 0 || share < 0.6)
    && (from === undefined || from < 30000 || (taxed > people * 0.9 && share > 0.05))
    && [0, 1, -1, 2, -2, 3, -3].some((off) => leftPage.startsWith(`${(people + off).toLocaleString("en").replaceAll(",", " ")} `));
}

const totals = (rows) => rows[0].map((_, column) => rows.reduce((sum, numbers) => sum + numbers[column], 0));

/** One table on two pages: classes on the left one, the columns we need in the last block of the right one. */
function readTable(left, right, last) {
  const lines = left.replace(/(\d)- (?=\d)/g, "$1 - ").replaceAll(" oder mehr", "").split("\n"), begin = lines.findIndex((line) => /^1 < 0 /.test(line));
  const lower = Array.from({ length: 22 }, (_, i) => Number(/^\d+ ([\d ]+?) - /.exec(lines[begin + i + 1])[1].replace(/ /g, "")));
  const from = [-1, 0, ...lower.slice(1), last], to = [0, ...from.slice(2), Infinity];
  const rows = right.split("\n").filter((line) => /^[\d -]+ (1?\d|2[0-5])$/.test(line) && !/\.\.\./.test(line)).slice(-25).map((line) => line.trim().split(/ +/));
  if (rows.some((tokens, i) => Number(tokens.at(-1)) !== i + 1)) throw new Error(`rows out of order: ${rows.map((r) => r.at(-1))}`);
  const third = lines.findLastIndex((line) => /^1 < 0 /.test(line));
  const label = (i) => (i === 0 ? "1 < 0 " : i === 23 ? `24 ${spaced(last)} ` : i === 24 ? "25 zusammen " : `${i + 1} ${spaced(Math.max(1, from[i]))} - ${spaced(to[i])} `);
  const possible = rows.map((tokens, i) => {
    if (!lines[third + i].startsWith(label(i))) throw new Error(`left page, row ${i + 1}: ${lines[third + i]} does not start with ${label(i)}`);
    const people = lines[third + i].slice(label(i).length);
    return readings(tokens.slice(0, -1).flatMap((t) => t.split(/(?<=\d)(?=-)/)), 10).filter((numbers) => sensible(numbers, i < 24 ? from[i] : undefined, to[i], people));
  });
  const printed = possible.at(-1), chosen = settle(possible.slice(0, -1), printed);
  return { from, to, rows: chosen.rows, total: chosen.total };
}

/** Where a row can be read in more than one way, the printed totals decide. */
function settle(possible, printed) {
  const empty = possible.findIndex((list) => list.length === 0);
  if (empty >= 0 || printed.length === 0) throw new Error(`row ${empty + 1} cannot be read`);
  const middle = 10, ways = (lists) => lists.reduce((soFar, list) => soFar.flatMap((rows) => list.map((numbers) => [...rows, numbers])), [[]]);
  // People add up without rounding: so the lower half is looked up by its number of people with child allowances.
  const lower = Map.groupBy(ways(possible.slice(middle)).map((rows) => ({ rows, sum: totals(rows) })), ({ sum }) => sum[0]);
  const fits = printed.flatMap((total) => ways(possible.slice(0, middle)).flatMap((upper) => {
    const sum = totals(upper);
    return (lower.get(total[0] - sum[0]) ?? []).filter((rest) => total.every((all, i) => Math.abs(all - sum[i] - rest.sum[i]) <= (i % 2 ? 15 : 0)))
      .map((rest) => ({ rows: [...upper, ...rest.rows], total }));
  }));
  if (fits.length !== 1) throw new Error(`${fits.length} readings add up to the printed total`);
  return fits[0];
}

const FROM_PDF = [
  ["child_allowance_taxpayers", 0], ["child_allowances", 1], ["taxpayers", 2], ["taxable_income", 3], ["taxpayers_with_tax", 4], ["tax_due", 5],
];
async function fromPdf(year, url) {
  const all = await pages(url);
  // Tables by taxable income have the end of the first taxed zone as a limit, "250 731 - 375 000" or the like, and come last.
  const first = all.findIndex(({ text }) => /\n24 1 000 000 \d/.test(text) && /\n21 2\d\d (?!000)\d{3} ?-/.test(text));
  if (first < 0) throw new Error("no table by taxable income found");
  const doc = `lest-${year}`, rows = [];
  for (const [table, at, last] of [["alone", first, 1000000], ["couple", first + 2, 2000000]]) {
    const { from, to, rows: read, total } = readTable(all[at].text, all[at + 1].text, last), page = all[at + 1].page;
    const variants = [...from.map((low, i) => (low < 0 ? "below 0" : to[i] === Infinity ? `${low} and more` : `${low} to ${to[i]}`)), "total"];
    [...read, total].forEach((numbers, i) => FROM_PDF.forEach(([figure, c]) =>
      rows.push(row(doc, figure, `${table} ${variants[i]}`, year, c % 2 ? String(numbers[c] / 1000) : numbers[c], c % 2 ? MONEY : COUNT, page))));
  }
  write(`classes-${year}.csv`, rows);
}

// --- Main lines of all years ---

const LINES = [
  [/^= zu versteuerndes Einkommen/, "taxable_income"], [/^= tarifliche Einkommensteuer/, "curve_tax"], [/^- Steuerermäßigungen/, "tax_reductions"],
  [/^= festzusetzende/, "tax_due"], [/^- Kinderfreibetrag/, "child_allowances"], [/^\+ hinzuzurechnendes Kindergeld/, "child_benefit_added"],
  [/^- Entlastungsbetrag für Alleinerziehende/, "single_parent_relief"], [/^\+ nichtselbstständiger Arbeit/, "employment_income"],
];
function mainLines() {
  const rows = sheet(join(RAW, "lest-2022.xlsx"), "73111-07"), years = rows.find((cells) => cells[1] === "2014").slice(1, 10);
  write("totals-by-year.csv", LINES.flatMap(([start, figure]) => {
    const cells = rows.find(([name]) => start.test(name ?? ""));
    return years.map((year, i) => row("lest-2022", figure, "all taxpayers", year, String(Number((Number(cells[i + 1]) / 1000).toFixed(3))), MONEY, "73111-07"));
  }));
}

if (process.argv[1] === import.meta.filename) {
  if (!process.env.SHOW) await fromTables();
  if (!process.env.SHOW) mainLines();
  for (const [year, url] of Object.entries(PDFS)) await fromPdf(Number(year), url).catch((error) => console.log(`${year}: ${error.message}`));
}
