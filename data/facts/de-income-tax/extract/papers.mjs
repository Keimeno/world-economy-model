// Writes ../figures/law.csv, money.csv and children.csv, and compares ../estimates.csv, whole-laws.csv and rules-of-thumb.csv with the pages they name.
//   node papers.mjs
// Tables that a page holds as text are read from it. Single values from laws are listed here and looked up on their page.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";
import { readCsv } from "../../../../tools/notes.mjs";

const FOLDER = join(import.meta.dirname, "..");
const documents = new Map(readCsv(readFileSync(join(FOLDER, "documents/papers.csv"), "utf8")).map(({ doc, url }) => [doc, url]));
const textOf = async (doc, page) => (await pages(documents.get(doc))).find((p) => p.page === Number(page))?.text ?? "";
const german = (text) => Number(text.replace(/\./g, "").replace(",", "."));
const problems = [], rows = { law: [], money: [], children: [] };
const add = (file, doc, figure, about, value, unit, page, note = "", variant = "actual") =>
  rows[file].push([doc, figure, "DE", variant, about, value, unit, page, note].join(","));

// --- The curve, from the table of the finance ministry ---
const YEARLY = "euros a year", SHARE = "share";
const FIRST = 2013, LAST = 2023; // from 2024 on: rules/de/tax/law.json
{
  const page = 27, text = await textOf("bmf-2026", page), lines = text.split("\n");
  const years = [...lines.find((line) => line.startsWith("Tarif '07")).matchAll(/'(\d\d)/g)].map((m) => 2000 + Number(m[1]));
  const at = (start, nth) => lines.filter((line) => line.startsWith(start))[nth].slice(start.length).trim().split(/ +/);
  const bis = (nth) => at("bis ... €", nth), curve = [
    ["basic_allowance", at("Grundfreibetrag €", 0), YEARLY], ["second_zone_from", bis(1), YEARLY], ["top_rate_from", bis(2), YEARLY],
    ["highest_rate_from", bis(4), YEARLY], ["lowest_income_tax_rate", at("- Steuersatz ab ... %", 1), SHARE],
    ["second_zone_rate", at("- Endsteuersatz %", 0), SHARE], ["top_rate", at("- Steuersatz %", 0), SHARE], ["highest_rate", at("- Steuersatz %", 1), SHARE],
  ];
  for (const [figure, cells, unit] of curve) {
    if (cells.length !== years.length) throw new Error(`${figure}: ${cells.length} cells for ${years.length} years: ${cells}`);
    years.forEach((year, i) => {
      if (year >= FIRST && year <= LAST) add("law", "bmf-2026", figure, year, unit === SHARE ? Number((german(cells[i]) / 100).toFixed(4)) : german(cells[i]), unit, page);
    });
  }
}
// The amount taken off in the zone of the top rate is not used in the calculation: it checks the corners.
for (const page of [31, 32, 33]) {
  let year;
  for (const line of (await textOf("bmf-2026", page)).split("\n")) {
    year = Number(/^\d+\. Einkommensteuertarif (\d{4})/.exec(line)?.[1] ?? year);
    const off = /ESt = 0,42 \* zvE - ([\d.,]+?)[;.]?$/.exec(line)?.[1];
    if (off && year >= FIRST && year <= LAST) add("law", "bmf-2026", "curve_taken_off_top", year, german(off), YEARLY, page);
  }
}

// --- Single values of laws: figure, year from which it holds, value, unit, document, page, how the page writes it ---
const LAW = [
  ["work_expenses_flat", 2010, 920, YEARLY, "btd-17-5125", 0, "920 Euro"], ["work_expenses_flat", 2011, 1000, YEARLY, "btd-17-5125", 0, "1 000 Euro"],
  ["work_expenses_flat", 2022, 1200, YEARLY, "bmf-2026", 63, "1.200"], ["work_expenses_flat", 2023, 1230, YEARLY, "bmf-2026", 63, "1.230"],
  ["single_parent_tax_relief", 2014, 1308, YEARLY, "btd-18-5244", 0, "1 308"], ["single_parent_tax_relief", 2015, 1908, YEARLY, "btd-18-5244", 7, "1 908 Euro"],
  ["single_parent_tax_relief", 2020, 4008, YEARLY, "btd-19-20058", 17, "4.008"], ["single_parent_tax_relief", 2023, 4260, YEARLY, "bmf-2026", 64, "4.260"],
  ["solidarity_rate", 2013, 0.055, SHARE, "bmf-2026", 65, "5,5 %"],
  ["solidarity_free_tax", 2019, 972, YEARLY, "btd-19-14103", 10, "972€"], ["solidarity_free_tax", 2020, 972, YEARLY, "bmf-2026", 65, "972"],
  ["solidarity_free_tax", 2021, 16956, YEARLY, "bmf-2026", 65, "16.956"], ["solidarity_free_tax", 2023, 17543, YEARLY, "bmf-2026", 65, "17.543"],
  ["solidarity_phase_in", 2019, 0.2, SHARE, "bmf-2026", 65, "bis 2020 20 %"], ["solidarity_phase_in", 2021, 0.119, SHARE, "bmf-2026", 65, "11,9 %"],
  ["child_tax_allowance", 2014, 7008, YEARLY, "btd-18-4649", 14, "7.008"], ["child_tax_allowance", 2015, 7152, YEARLY, "btd-18-4649", 14, "7.152"],
  ["child_tax_allowance", 2016, 7248, YEARLY, "btd-18-4649", 14, "7.248"], ["child_tax_allowance", 2017, 7356, YEARLY, "btd-18-10506", 89, "7.356"],
  ["child_tax_allowance", 2018, 7428, YEARLY, "btd-18-10506", 90, "7.428"], ["child_tax_allowance", 2019, 7620, YEARLY, "btd-19-5583", 19, "7.620"],
  ["child_tax_allowance", 2020, 7812, YEARLY, "bmf-2026", 56, "7.812"], ["child_tax_allowance", 2021, 8388, YEARLY, "bmf-2026", 56, "8.388"],
  ["child_tax_allowance", 2022, 8548, YEARLY, "bmf-2026", 56, "8.548"], ["child_tax_allowance", 2023, 8952, YEARLY, "bmf-2026", 56, "8.952"],
  ["child_care_allowance", 2010, 2640, YEARLY, "bmf-2026", 56, "2.640"], ["child_care_allowance", 2021, 2928, YEARLY, "bmf-2026", 56, "2.928"],
];
for (const [figure, from, value, unit, doc, printed, words] of LAW) {
  const all = await pages(documents.get(doc)), squeezed = (text) => text.replace(/\s+/g, " ").replace(/ €/g, "€");
  const found = all.find((p) => (printed === 0 || p.page === printed) && squeezed(p.text).includes(words));
  if (!found) problems.push(`${figure} ${from}: "${words}" is not on page ${printed || "any"} of ${doc}`);
  add("law", doc, figure, from, value, unit, found?.page ?? printed);
}

// --- Child benefit by the order of the children, and how many children there are ---
const ORDERS = ["first", "second", "third", "fourth"];
{
  const text = (await textOf("ba-2022", 26)).split("\n").concat((await textOf("ba-2022", 25)).split("\n"));
  for (const line of text) {
    const [, month, year, ...euros] = /^1\.([17])\.(20\d\d) (\d{3}) (\d{3}) (\d{3}) (\d{3})( |$)/.exec(line) ?? [];
    if (!year || Number(year) < 2010 || Number(euros[0]) < 184) continue;
    ORDERS.forEach((order, i) => add("children", "ba-2022", "child_benefit", year, euros[i], "euros a month", Number(year) >= 2013 ? 26 : 25,
      month === "7" ? "from 1 July" : "", `${order} child`));
  }
}
{
  const page = 56, lines = (await textOf("bmf-2026", page)).split("\n"), years = lines.find((line) => /^2000 2005/.test(line)).split(" ").map(Number);
  const cells = (start) => lines.find((line) => line.startsWith(start)).slice(start.length).trim().split(/ +/).map(german);
  const COUNTS = [["erste Kinder", "first child"], ["zweite Kinder", "second child"], ["dritte Kinder", "third child"], ["vierte und weitere Kinder", "fourth child"],
    ["Kinder insgesamt", "all children"]];
  const RATES = [["1. Kind", "first child"], ["2. Kind", "second child"], ["3. Kind", "third child"], ["ab dem 4. Kind", "fourth child"]];
  years.forEach((year, i) => {
    if (year < 2010) return;
    for (const [start, variant] of COUNTS) add("children", "bmf-2026", "child_benefit_children", year, cells(start)[i], "thousand children", page, "estimate of Fraunhofer FIT", variant);
    if (year >= 2020) for (const [start, variant] of RATES) add("children", "bmf-2026", "child_benefit", year, cells(start)[i], "euros a month", page, "", variant);
    add("children", "bmf-2026", "child_benefit_paid", year, cells("- Kindergeld1")[i], "million euros", page, "estimate of Fraunhofer FIT", "actual");
  });
}

// --- Tax money. Page 12 is a picture, so its rows were typed from it and are checked by its own sums ---
const YEARS = [2010, 2015, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];
const MONEY = {
  wage_tax: [127904, 178891, 209286, 218407, 227205, 236227, 248920, 262100, 275850, 292100],
  assessed_income_tax: [31179, 48580, 58982, 72342, 77411, 73388, 74845, 79400, 81950, 85200],
  dividend_tax: [12982, 17945, 21498, 27394, 32602, 36442, 34023, 31850, 31450, 31950],
  interest_tax: [8709, 8259, 6763, 10029, 6559, 8362, 19267, 24200, 21050, 19050],
  corporation_tax: [12041, 19583, 24268, 42124, 46334, 44852, 39758, 39000, 40750, 41150],
  solidarity_surcharge: [11713, 15930, 18676, 11028, 11978, 12239, 12634, 13000, 13100, 13450],
};
/** Shared taxes: value added tax, the minimum tax and their printed sum. */
const REST = [180042, 209921, 219484, 250800, 284850, 291394, 302143, 311100, 322600, 334100], MINIMUM = [0, 0, 0, 0, 0, 0, 0, 0, 1000, 800];
const SHARED = [372857, 483178, 540282, 621097, 674961, 690665, 718956, 747650, 774650, 804350];
YEARS.forEach((year, i) => {
  const sum = Object.entries(MONEY).filter(([name]) => name !== "solidarity_surcharge").reduce((total, [, values]) => total + values[i], REST[i] + MINIMUM[i]);
  if (Math.abs(sum - SHARED[i]) > 3) problems.push(`shared taxes of ${year}: ${sum} instead of ${SHARED[i]}`);
  for (const [name, values] of Object.entries(MONEY)) add("money", "bmf-2026", name, year, values[i], "million euros", 12, year >= 2025 ? "official forecast of October 2025" : "");
});
for (const [year, volumes] of [[2020, [16050, 92]], [2021, [5789, 1317]], [2022, [6146, 1416]], [2023, [6153, 1407]]]) {
  const text = await textOf("bmf-2026", 65);
  for (const value of volumes) if (!text.includes(value < 1000 ? ` ${value} ` : value.toLocaleString("de"))) problems.push(`surcharge ${year}: ${value} not on page 65`);
  add("money", "bmf-2026", "surcharge_on_income_tax", year, volumes[0] + volumes[1], "million euros", 65, "estimate of Fraunhofer FIT; sum of those who pay all and those who pay a part");
}
{
  const page = 45, lines = (await textOf("bmf-2026", page)).split("\n"), years = lines.find((line) => /^2018 2020/.test(line)).split(" ");
  const cells = lines.find((line) => line.startsWith("Splittingeffekt1")).split(" ").slice(1).map(german);
  years.forEach((year, i) => add("money", "bmf-2026", "splitting_effect", year, cells[i], "million euros", page, "estimate of Fraunhofer FIT; with the surcharge"));
}

// --- Are the estimates on their pages? ---
for (const file of ["estimates.csv", "whole-laws.csv", "rules-of-thumb.csv"]) {
  for (const { id, doc, page, note, million_euros: million, billion_euros: billion } of readCsv(readFileSync(join(FOLDER, file), "utf8"))) {
    const text = (await textOf(doc, page)).replace(/\s+/g, " "), value = Math.abs(Number(million ?? billion));
    if (/page is a picture/.test(note)) continue;
    const spelled = million ? [value.toLocaleString("de"), String(value), value.toLocaleString("en").replace(",", " ")] : [value.toFixed(1).replace(".", ",")];
    if (id !== "whole-2015" && !spelled.some((word) => new RegExp(`[-–] ?${word}(?!\\d)|\\+ ${word}|/ - ${word}`).test(text))) problems.push(`${id}: ${value} is not on page ${page} of ${doc}`);
  }
}

for (const [file, lines] of Object.entries(rows)) writeFileSync(join(FOLDER, `figures/${file}.csv`), `doc,figure,place,variant,about,value,unit,page,note\n${lines.join("\n")}\n`);
console.log(problems.length ? problems.join("\n") : "every value was found on its page");
