// New pensions, stock and spending by year, from "Rentenversicherung in Zeitreihen", October 2019 (DRV-Schriften 22), as kept by the ministry (BMAS).
// node data/facts/de-pensioners/extract/time-series.mjs   writes   time-series.csv
// West Germany until 1991, Germany from 1992 on. The book prints only every fifth year before 2010 (stock: 2005).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pdf, pdfRows } from "./read.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../time-series.csv");
const URL = "https://www.bmas.de/SharedDocs/Downloads/DE/Rente/Kommission-Verlaesslicher-Generationenvertrag/deutsche-rentenversicherung-rentenversicherung-in-zeitreihen.pdf?__blob=publicationFile&v=1";

const CASES = "pensions", EUROS = "euros a month", YEARS = "years", POINTS = "points a year", SHARE = "share", MONTHS = "months", MILLIONS = "million euros";
const kinds = (what) => [what, `${what}_disability`, `${what}_old`];
const oldAge = (what, last) => ["regular", "45_years", "35_years", "handicapped", "unemployed", last].map((k) => `${what}_old_${k}`);
const startAges = ["to_49", "50_to_54", "55_to_59", "60", "61", "62", "63", "64", "65", "from_66"].map((a) => `new_start_${a}`);
const reduced = (kind) => [null, null, `new_${kind}_reduced_share`, `new_${kind}_reduced_months`, null, null, null];

/** Page of the PDF, sex, unit, and the figures in the order of the columns (null: not kept). */
const TABLES = [
  [64, "men", CASES, [...kinds("new"), ...oldAge("new", "miners")]], [65, "women", CASES, [...kinds("new"), ...oldAge("new", "women")]],
  [119, "men", EUROS, kinds("new_amount")], [120, "women", EUROS, kinds("new_amount")],
  [127, "men", YEARS, kinds("new_insured_years")], [128, "women", YEARS, kinds("new_insured_years")],
  [130, "men", POINTS, kinds("new_points_per_year")], [131, "women", POINTS, kinds("new_points_per_year")],
  [133, "both", YEARS, kinds("new_start_age").flatMap((k) => [`${k}|men`, `${k}|women`])],
  [135, "men", SHARE, startAges], [136, "women", SHARE, startAges],
  [85, "men", null, reduced("disability")], [86, "women", null, reduced("disability")], [88, "men", null, reduced("old")], [89, "women", null, reduced("old")],
  [181, "men", CASES, kinds("stock")], [182, "women", CASES, kinds("stock")],
  [193, "men", EUROS, kinds("stock_amount")], [194, "women", EUROS, kinds("stock_amount")],
  [186, "all", CASES, ["stock_survivors", "stock_widows", "stock_widowers", "stock_half_orphans", "stock_orphans", "stock_child_raising"]],
  [198, "all", EUROS, ["stock_amount_survivors", "stock_amount_widows", "stock_amount_widowers"]],
  [244, "all", MILLIONS, ["spending", "spending_disability", "spending_old", "spending_survivors", "spending_widowed", "spending_orphans"]],
];

/** "1.836.153" and "36,1%" as numbers; "x" and "-" stand for nothing printed. */
const number = (text) => /^\d/.test(text) ? Number(text.replace(/[.%]/g, "").replace(",", ".")) : undefined;

/** Lines of one table: { place, year, variant, cells }. Footnote marks behind the year are dropped. */
function lines(rows, columns) {
  let place = "DE-W";
  const out = [];
  for (const row of rows) {
    const text = row.map((c) => c.text);
    if (text[0] === "Neue") place = "DE-E";
    else if (text[0] === "Deutschland") place = "DE";
    const year = /^(19[6-9]\d|20[01]\d)(\*{0,2})$/.exec(text[0]);
    if (!year) continue;
    const cells = text.slice(1 + (/^[12]$/.test(text[1]) ? 1 : 0));
    if (cells.length >= columns) out.push({ place, year: Number(year[1]), variant: year[2] === "**" ? "without new mothers' pensions" : "", cells });
  }
  return out;
}

const file = await pdf(URL), found = [];
for (const [page, sex, unit, figures] of TABLES) {
  for (const line of lines(pdfRows(file, page), figures.length)) {
    const whole = page === 244 && line.year >= 1992 ? "DE" : line.place;
    if (whole === "DE-E" || (whole === "DE-W" && line.year >= 1992)) continue;
    figures.forEach((name, i) => {
      const value = name && number(line.cells[i]);
      if (value === undefined || value === null) return;
      const [figure, who = sex] = name.split("|"), share = /share$/.test(figure) || unit === SHARE;
      found.push({ figure, place: whole, sex: who, variant: line.variant, year: line.year, value: share ? Math.round(value * 10) / 1000 : value, unit: unit ?? (share ? SHARE : MONTHS), page });
    });
  }
}

const at = new Map(found.map((f) => [[f.figure, f.place, f.sex, f.variant, f.year].join("|"), f.value]));
if (at.size !== found.length) throw new Error("a figure appears twice");
/** Parts must add up to the printed total. */
function check(total, parts, tolerance) {
  for (const f of found.filter((x) => x.figure === total)) {
    const values = parts.map((p) => at.get([p, f.place, f.sex, f.variant, f.year].join("|"))).filter((x) => x !== undefined);
    if (Math.abs(values.reduce((a, b) => a + b, 0) - f.value) > tolerance) throw new Error(`${total} ${f.place} ${f.sex} ${f.year}: parts ${values.join(" + ")}, printed ${f.value}`);
  }
}
check("new", ["new_disability", "new_old"], 0);
check("new_old", [...oldAge("new", "miners"), "new_old_women"], 0);
check("stock", ["stock_disability", "stock_old"], 0);
check("stock_survivors", ["stock_widows", "stock_widowers", "stock_half_orphans", "stock_orphans", "stock_child_raising"], 0);
check("spending", ["spending_disability", "spending_old", "spending_survivors"], 2);
for (const f of found.filter((x) => x.figure === startAges[0])) {
  const sum = startAges.reduce((s, a) => s + (at.get([a, f.place, f.sex, f.variant, f.year].join("|")) ?? NaN), 0);
  if (!(Math.abs(sum - 1) < 0.0045)) throw new Error(`start ages ${f.sex} ${f.place} ${f.year} add up to ${sum}`);
}

const order = ["figure", "place", "sex", "variant", "year", "value", "unit", "page"];
writeFileSync(OUT, `${["doc", ...order].join(",")}\n${found.map((f) => ["drv-series-2019", ...order.map((k) => f[k])].join(",")).join("\n")}\n`);
console.log(`${found.length} figures`);
