// Pensions by single age on 1 July, from the stock statistics of the ministry (BMAS): number and average monthly amount.
// node data/facts/de-pensioners/extract/stock-by-age.mjs   writes   stock-by-age.csv
// 2012 to 2016 are printed for West and East, 2021 to 2025 for Germany. 2017 to 2020 exist only as scanned pages.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pdf, pdfRows, sheet, workbook } from "./read.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../stock-by-age.csv");
const BMAS = "https://www.bmas.de/SharedDocs/Downloads/DE";
const KINDS = ["disability", "old", "widowed"];
const number = (text) => text === undefined || text === "-" ? 0 : Number(text.replace(/ /g, "").replace(",", "."));

/** Values of chosen columns by age, plus the printed total. "15+16" adds two columns. Every row has a cell in every column, "-" where there is nothing. */
function printedTable(file, page, columns) {
  const rows = pdfRows(file, page), head = rows.findIndex((r) => r.length > 6 && r.every((c, i) => Number(c.text) === Number(r[0].text) + i));
  const names = rows[head].map((c) => c.text), age = names[0] === "1" ? 0 : names.length - 1; // the second page of the women's tables has the age on the right
  const byAge = {};
  for (const row of rows.slice(head + 1).filter((r) => r.length === names.length)) {
    const label = row[age].text, key = /^\d\d$/.test(label) ? label : { "100u.älter": "100", insgesamt: "total", "o.Angabe": "unknown" }[label];
    if (key) byAge[key] = columns.map((n) => n.split("+").reduce((sum, c) => sum + number(row[names.indexOf(c)].text), 0));
  }
  return byAge;
}

/** Pages of the tables for the general pension insurance: counts and amounts for men (one page) and women (two pages). */
const firstPages = { "DE-W": { 2012: 27, 2013: 26, 2014: 25, 2015: 25, 2016: 25 }, "DE-E": { 2012: 137, 2013: 136, 2014: 135, 2015: 135, 2016: 135 } };

function printed(file, first, sex) {
  // Small and large widows' pensions are added up: their printed sum lost a digit on one page (East, men, 2012, age 31).
  const both = (page, widowed) => {
    if (sex === "men") return printedTable(file, page, ["3", "7", widowed[0]]);
    const own = printedTable(file, page + 1, ["3", "7"]), survivors = printedTable(file, page + 2, [widowed[1]]);
    return Object.fromEntries(Object.keys(own).map((age) => [age, [...own[age], ...survivors[age]]]));
  };
  return { numbers: both(first, ["15+16", "16+17"]), amounts: both(first + 18, ["14", "15"]) };
}

function fromWorkbook(file, sex) {
  const numbers = {}, amounts = {}, word = { men: "Männer", women: "Frauen" }[sex];
  const key = (age) => /^\d\d$/.test(age) ? age : /^100/.test(age) ? "100" : age === "Insgesamt" ? "total" : /^ohne/.test(age) ? "unknown" : undefined;
  const read = (name, who, columns, at) => {
    for (const r of sheet(file, name)) {
      const age = r[0] === "Allgemeine Rentenversicherung" && r[1] === who && key(r[2]);
      if (age) columns.forEach((c, i) => { ((r[3] === "Anzahl" ? numbers : amounts)[age] ??= [0, 0, 0])[at + i] = Number(r[c] ?? 0); });
    }
  };
  read("Tabelle_3", word, [5, 9], 0);
  read("Tabelle_4", "Männer und Frauen", [sex === "men" ? 8 : 5], 2);
  return { numbers, amounts };
}

/** The ages must add up to the printed total, and so must number times amount. */
function check(where, { numbers, amounts }) {
  KINDS.forEach((kind, k) => {
    const ages = Object.keys(numbers).filter((a) => a !== "total"), count = ages.reduce((s, a) => s + numbers[a][k], 0);
    const mean = ages.reduce((s, a) => s + numbers[a][k] * (amounts[a]?.[k] ?? 0), 0) / count;
    if (count !== numbers.total[k] || Math.abs(mean - amounts.total[k]) > 0.02) throw new Error(`${where} ${kind}: ${count} and ${mean.toFixed(2)}, printed ${numbers.total[k]} and ${amounts.total[k]}`);
  });
}

const lines = [`date,place,sex,age,${KINDS.flatMap((k) => [k, `${k}_amount`]).join(",")}`];
function add(year, place, sex, table) {
  check(`${year} ${place} ${sex}`, table);
  for (const age of Object.keys(table.numbers).filter((a) => /^\d+$/.test(a)).map(Number).sort((a, b) => a - b)) {
    const n = table.numbers[age], pay = table.amounts[age] ?? [0, 0, 0];
    if (n.some((x) => x > 0)) lines.push([`${year}-07-01`, place, sex, age, ...n.flatMap((x, k) => [x, x ? Math.round(pay[k] * 100) / 100 : ""])].join(","));
  }
}

for (const year of [2012, 2013, 2014, 2015, 2016]) {
  const file = await pdf(`${BMAS}/Publikationen/Rentenbestandsstatistik-${year}.pdf?__blob=publicationFile&v=2`);
  for (const place of ["DE-W", "DE-E"]) for (const sex of ["men", "women"]) add(year, place, sex, printed(file, firstPages[place][year], sex));
}
for (const [year, name] of [[2021, "rentenbestandsstatistik-07-2021-xlsx.xlsx?__blob=publicationFile&v=8"], [2022, "rentenbestandsstatistik-07-2022-xlsx.xlsx?__blob=publicationFile&v=2"],
  [2023, "rentenbestandsstatistik-07-2023-xlsx.xlsx?__blob=publicationFile&v=2"], [2024, "rentenbestandsstatistik-07-2024-xlsx.xlsx?__blob=publicationFile&v=2"],
  [2025, "gesamtuebersicht-der-rentenbestandsstatistik-2025.xlsx?__blob=publicationFile&v=3"]]) {
  const file = await workbook(`${BMAS}/Rente/${name}`, `rentenbestandsstatistik-${year}.xlsx`);
  for (const sex of ["men", "women"]) add(year, "DE", sex, fromWorkbook(file, sex));
}
writeFileSync(OUT, `${lines.join("\n")}\n`);
console.log(`${lines.length - 1} rows`);
