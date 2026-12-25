// Reads the pension reports of the German government, 2023 to 2026 (Rentenversicherungsbericht): closed years, 15 years of forecasts, assumptions.
//   node data/facts/de-pensions/extract/rvb-2023-2026.mjs          reads the reports and writes figures and documents of this group
//   node data/facts/de-pensions/extract/rvb-2023-2026.check.mjs    checks what was written
// A number is found by its table or by the words around it, never typed. A table with other years, columns or items than expected stops the script.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rvb-2023-2026", PAPERS = "https://dserver.bundestag.de/btd/";
const ENTERED = "2026-12-25", READER = "Claude Opus 5.6 (script)", CHECKER = "second reader 2026-12-25";
const ROUNDED = "rounded to 100 million", STEPS = ["low", "middle", "high"];
export const MIDDLE = "pay-middle/work-middle";
/** The nine columns of the big tables: pay (a) changes slowly, employment (b: 1, 2, 3) fast. */
export const NINE = STEPS.flatMap((pay) => STEPS.map((work) => `pay-${pay}/work-${work}`));
const PERCENT = -2, BILLION = 3; // how far the decimal point moves: 18,6 % is 0.186, 97,6 billion are 97600 million

// at: name and page of every table; the page is the one of the PDF, as the shared tool counts it.
// bills: drafts that the report counts as law (part B, section 3.1).
export const REPORTS = [
  {
    year: 2023, paper: "20/9400", published: "2023-11-30", assumed: "11 October 2023", url: `${PAPERS}20/094/2009400.pdf`,
    bills: ["Haushaltsfinanzierungsgesetz"],
    at: {
      accounts: ["B 1", 23], rates: ["B 7", 31], history: ["B 8", 32], totals: ["B 9", 34], federal: ["B 10", 35], economy: ["B 12", 37],
      insured: ["B 13", 38], pay: ["B 14", 39], ageing: ["B 16", 44], east: ["C 1", 50], income: ["annex 14", 98], spending: ["annex 15", 99],
    },
  },
  {
    year: 2024, paper: "20/14085", published: "2024-12-02", assumed: "9 October 2024", url: `${PAPERS}20/140/2014085.pdf`,
    bills: ["Rentenpaket II", "Haushaltsbegleitgesetz 2025", "Wachstumsinitiative"],
    at: {
      accounts: ["B 1", 26, 27], rates: ["B 7", 36], history: ["B 8", 37], totals: ["B 9", 38], federal: ["B 10", 40], economy: ["B 12", 42],
      insured: ["B 13", 43], pay: ["B 14", 44], income: ["annex 14", 98], spending: ["annex 15", 99],
    },
  },
  {
    year: 2025, paper: "21/3080", published: "2025-11-28", assumed: "8 October 2025", url: `${PAPERS}21/030/2103080.pdf`,
    bills: ["Rentenpaket 2025"],
    at: {
      accounts: ["B 1.1", 27], rates: ["B 2.1", 30], values: ["B 2.2", 31], levels: ["B 2.3", 33], history: ["B 2.4", 34], longIncome: ["B 2.5", 36],
      longSpending: ["B 2.6", 37], economy: ["B 3.1", 39], insured: ["B 3.2", 40], pay: ["B 3.3", 41], ageing: ["B 3.5", 47], floor: ["B 3.6", 48],
      income: ["annex A 5.1", 91], spending: ["annex A 5.2", 92],
    },
  },
  {
    year: 2026, paper: "21/9300", published: "2026-12-03", assumed: "8 October 2026", url: `${PAPERS}21/093/2109300.pdf`,
    bills: ["Haushaltsbegleitgesetz 2027", "Einkommenssteuerreformgesetz 2027", "Pflegeneuordnungsgesetz"],
    at: {
      accounts: ["B 1.1", 29], rates: ["B 2.1", 32], values: ["B 2.2", 33], levels: ["B 2.3", 34], history: ["B 2.4", 36], longIncome: ["B 2.5", 38],
      longSpending: ["B 2.6", 39], reserves: ["B 2.7", 40], economy: ["B 3.1", 42], insured: ["B 3.2", 43], pay: ["B 3.3", 44], ageing: ["B 3.5", 50],
      floor: ["B 3.6", 51], income: ["annex A 6.1", 94], spending: ["annex A 6.2", 95],
    },
  },
];

/** Table B 1 or B 1.1: start of the line, name here. */
export const ACCOUNTS = [
  [/^Beitragseinnahmen insgesamt/, "income_contributions"],
  [/^Pflichtbeiträge \(inkl/, "income_compulsory"],
  [/^Beiträge der BA für Arbeitslosengeld/, "income_unemployed"],
  [/^Beiträge für Kindererziehungszeiten/, "income_children"],
  [/^sonst(\.|ige) Beitragseinnahmen/, "income_other_contributions"],
  [/^Allgemeiner und zusätzliche Bundeszuschüsse/, "income_federal"],
  [/^Erstattungen Haltelinie/, "income_floor_refund"],
  [/^Erstattungen sogenannte „Mütterrente III“/, "income_mothers_refund"],
  [/^(weitere Erstattungen|Erstattung) aus öffentlichen Mitteln/, "income_other_refunds"],
  [/^Erstattung in Wanderversicherung von KnRV/, "income_from_miners"],
  [/^Vermögenserträge/, "income_interest"],
  [/^sonstige Einnahmen/, "income_other"],
  [/^Einnahmen insgesamt/, "income_total"],
  [/^Rentenausgaben/, "spending_pensions"],
  [/^Zuschüsse zur Krankenversicherung der Rentner/, "spending_health"],
  [/^Leistungen zur Teilhabe/, "spending_rehab"],
  [/^Erstattung in Wanderversicherung an KnRV/, "spending_to_miners"],
  [/^Wanderungsausgleich/, "spending_miners_balance"],
  [/^KLG-Leistungen/, "spending_klg"],
  [/^Beitragserstattungen/, "spending_refunds"],
  [/^Verwaltungs- und Verfahrenskosten/, "spending_admin"],
  [/^Sonstige Ausgaben/, "spending_other"],
  [/^Ausgaben insgesamt/, "spending_total"],
  [/^Einnahmen [–-] Ausgaben/, "balance"],
  [/^Nachhaltigkeitsrücklage zum Jahresende/, "reserve"],
  [/^Änderung gegenüber Vorjahr/, "reserve_change"],
  [/^Eine Monatsausgabe/, "month_own_spending"],
  [/^Nachhaltigkeitsrücklage in Monatsausgaben/, "reserve_months"],
];
/** The two annex tables: last words before the numbers, name here. Two items are printed only since 2025. */
const CLOSED = {
  income: [
    ["Beiträge", "income_contributions"], ["Bundeszuschuss\\*\\*\\)(?: , davon:)?", "income_federal"], ["allgemeiner und zur KnV", "income_federal_general"],
    ["zusätzlicher Bundeszuschuss", "income_federal_additional_raised"], ["Wanderversicherung von der KnRV", "income_from_miners"],
    ["(?:von Versorgungsdienststellen|öffentlichen Mitteln\\*\\*\\*\\))", "income_other_refunds"], ["Vermögenserträge", "income_interest"],
    ["für Auffüllbeträge\\)", "income_other"], ["Einnahmen insgesamt", "income_total"],
  ],
  spending: [
    ["Renten\\*\\*\\)", "spending_pensions"], ["Krankenversicherung der Rentner", "spending_health"], ["zusätzliche Leistungen", "spending_rehab"],
    ["Wanderversicherung an die KnRV", "spending_to_miners"], ["§ 223 \\(6\\) SGB VI", "spending_miners_balance"], ["KLG-Leistungen", "spending_klg"],
    ["Beitragserstattungen", "spending_refunds"], ["Verwaltungs- und Verfahrenskosten", "spending_admin"], ["Sonstige Ausgaben", "spending_other"],
    ["Ausgaben insgesamt", "spending_total"], ["Einnahmen weniger Ausgaben", "balance"], ["Nachhaltigkeitsrücklage\\*\\*\\*\\)", "reserve"],
  ],
};
const SINCE_2025 = ["income_federal_general", "income_federal_additional_raised"];
export const LONG_INCOME = ["income_contributions", "income_federal", "income_floor_refund", "income_mothers_refund", "income_interest_refunds_other", "income_total"];
export const LONG_SPENDING = ["spending_pensions", "spending_health", "spending_rehab", "spending_to_miners_all", "spending_admin", "spending_klg_refunds_other",
  "spending_total"];

const NUMBER = /^[+-]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?%?$/;
const flat = (text) => text.replace(/[\0\ufffc]/g, " ").replace(/\s+/g, " ");
export const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const july = (year) => `${year}-07-01`;
/** One value for the whole country since `from`; before that the tables show the western one. */
const oneSince = (from, year) => (year >= from ? "DE" : "DE-W");

/** "1.234,5" as a plain number with the digits as printed, the decimal point moved by some places. */
export function plain(text, move = 0) {
  if (!NUMBER.test(text)) throw new Error(`not a number: ${text}`);
  const [whole, part = ""] = text.replace(/[^\d,]/g, "").split(","), after = Math.max(0, part.length - move);
  const digits = (whole + part).padEnd(whole.length + Math.max(part.length, move), "0").padStart(after + 1, "0"), cut = digits.length - after;
  const value = `${digits.slice(0, cut).replace(/^0+(?=\d)/, "")}${after ? "." : ""}${digits.slice(cut)}`;
  return text.startsWith("-") && /[1-9]/.test(value) ? `-${value}` : value;
}

/** A report with its pages. The front page must show the number and the date we name. */
export async function open(report) {
  const doc = { ...report, end: report.year + 14, pages: await pages(report.url), rows: [] };
  const front = flat(textOf(doc, 1)), date = report.published.split("-").reverse().join(".");
  if (!front.includes(`Drucksache ${report.paper}`) || !front.includes(date)) throw new Error(`rvb-${report.year}: another paper or date`);
  return doc;
}
export const textOf = (doc, page) => doc.pages.find((p) => p.page === page).text;

/** Text of a table's page from its title on. The title is the last place that names the table. */
export function table(doc, key) {
  const [name, page] = doc.at[key], text = textOf(doc, page), start = text.lastIndexOf(`Übersicht ${name} `);
  if (start < 0) throw new Error(`rvb-${doc.year}: no table ${name} on page ${page}`);
  return { name: `table ${name}`, page, text: text.slice(start) };
}

/** Lines that start with a year, { 2026: ["18,6", ...] }, exactly the years and columns expected. */
export function years(text, from, to, columns) {
  const lines = text.split("\n").map((line) => line.replace(/ %/g, "%").trim().split(/\s+/));
  const rows = lines.filter(([year, ...cells]) => /^(19|20)\d\d$/.test(year) && cells.length === columns && cells.every((c) => NUMBER.test(c)));
  const found = String(rows.map((r) => r[0]));
  if (found !== String(range(from, to))) throw new Error(`years ${found} instead of ${from} to ${to}, ${columns} columns`);
  return Object.fromEntries(rows.map(([year, ...cells]) => [year, cells]));
}
/** The same for tables with a second line in brackets below each year: 18 numbers, first those without brackets. */
export const pairs = (text, from, to) => years(text.replace(/\n\(/g, " (").replace(/[()]/g, ""), from, to, 18);

/** Looks for a sentence in the whole report. Where it stands more than once, all places must agree. */
export function said(doc, ...pattern) {
  const words = new RegExp(pattern.join(""), "g");
  const hits = doc.pages.flatMap(({ page, text }) => [...flat(text).matchAll(words)].map((m) => ({ page, found: m.slice(1) })));
  const answers = new Set(hits.map((h) => h.found.join(" ")));
  if (answers.size !== 1) throw new Error(`rvb-${doc.year}: ${answers.size} answers to ${words}`);
  return hits[0];
}

function add(doc, page, note, figure, about, value, { variant = MIDDLE, place = "DE" } = {}) {
  doc.rows.push({ doc: `rvb-${doc.year}`, figure, place, variant, about: String(about), value, page, note });
}
const has = (doc, figure, about, variant) =>
  doc.rows.some((r) => r.figure === figure && r.about === String(about) && r.variant === variant && r.place === "DE");

/** Table B 1 or B 1.1: five years, one item per line. Every line with five numbers must be known. The rate is read from the table of variants. */
export function accounts(doc, places = doc.at.accounts.slice(1), known = ACCOUNTS) {
  const out = [];
  for (const page of places) for (const line of textOf(doc, page).split("Durch die gesetzliche Zuordnung")[0].split("\n")) {
    const [, label, cells] = /^(\D.*?)((?: [+-]?[\d.,]+){5})$/.exec(line.trim()) ?? [];
    if (!label || /^(Jahr|Beitragssatz in)/.test(label)) continue;
    const figure = known.find(([start]) => start.test(label))?.[1];
    if (!figure || out.some((o) => o.figure === figure)) throw new Error(`rvb-${doc.year}: item unknown or twice: ${label}`);
    out.push({ figure, page, cells: cells.trim().split(" ") });
  }
  return out;
}

/** Stops unless the nine columns run: pay low, middle, high, and within each employment 1 = low, 2 = middle, 3 = high. */
function inOrder(text) {
  const line = flat(text), pay = line.match(/\b(untere|mittlere|obere)(?= Lohn)/g).slice(0, 9).filter((w, i, all) => w !== all[i - 1]);
  const fine = String(pay).startsWith("untere,mittlere,obere") && / 1 2 3 1 2 3 1 2 3 /.test(line);
  if (!fine || !/1 = niedrige, 2 = mittlere, 3 = höhere Beschäftigung/.test(line)) throw new Error("columns in another order");
}

/** Tables with nine variants, one figure per cell or two, the second in brackets below the first. */
function nine(doc, key, ...figures) {
  const { name, page, text } = table(doc, key);
  inOrder(text);
  const rows = figures.length === 2 ? pairs(text, doc.year, doc.end) : years(text, doc.year, doc.end, 9);
  for (const [year, cells] of Object.entries(rows)) figures.forEach(({ figure, move, about = String, note = "" }, f) => NINE.forEach((variant, i) => {
    if (!has(doc, figure, about(year), variant)) add(doc, page, name + note, figure, about(year), plain(cells[9 * f + i], move), { variant });
  }));
}

/** Long tables in billions. Years that the table in millions already covers are skipped here and compared in the check. */
function long(doc, key, figures, variants = [MIDDLE]) {
  const { name, page, text } = table(doc, key), wide = figures.length, rows = years(text, doc.year, doc.end, wide * variants.length);
  for (const [year, cells] of Object.entries(rows)) variants.forEach((variant, v) => figures.forEach((figure, f) => {
    if (!figure || has(doc, figure, year, variant)) return;
    add(doc, page, `${name}; ${ROUNDED}`, figure, year, plain(cells[v * wide + f], BILLION), { variant });
  }));
}

/** Contribution rate, pension of 45 points and pension level of the middle variant since 2008. Until 2024 thousands are set apart by a blank. */
export const historyRows = (doc) => years(table(doc, "history").text.replace(/ (\d) (\d{3})(?= )/g, " $1.$2"), 2008, doc.end, 6);
function history(doc) {
  const { name, page } = table(doc, "history");
  for (const [year, [rate, , level]] of Object.entries(historyRows(doc))) {
    const past = year < doc.year, variant = past ? "actual" : MIDDLE;
    if (past) add(doc, page, name, "contribution_rate", year, plain(rate, PERCENT), { variant });
    if (past || !doc.at.levels) add(doc, page, name, "level_before_tax", year, plain(level, PERCENT), { variant });
  }
}

/** Yearly growth of pay and jobs, and the unemployed. The first year is over, the others are assumptions. */
function economy(doc) {
  const places = doc.year < 2025 ? ["DE-W", "DE-E"] : ["DE"];
  const columns = {
    economy: [["pay_growth", "DE", PERCENT], ["employees_growth", "DE", PERCENT], ["unemployed", "DE", 0]],
    insured: ["insured_pay_growth", "insured_employees_growth"].flatMap((figure) => places.map((place) => [figure, place, PERCENT])),
  };
  for (const key of ["economy", "insured"]) {
    const { name, page, text } = table(doc, key), rows = years(text, doc.year - 1, doc.year + 4, columns[key].length);
    for (const [year, cells] of Object.entries(rows)) cells.forEach((cell, i) => {
      const [figure, place, move] = columns[key][i], zero = /^-[0,]+$/.test(cell) ? `; printed as ${cell}` : "";
      add(doc, page, name + zero, figure, year, plain(cell, move), { place, variant: year < doc.year ? "actual" : MIDDLE });
    });
  }
}

/** Average pay and income limit by year; until 2024 the same table also holds the pension values of the middle variant. */
function pay(doc) {
  const { name, page, text } = table(doc, "pay"), old = doc.year < 2025;
  const headed = (from, year) => (doc.year === 2023 && year >= from ? "; table is headed western Länder, one value for the country by then" : "");
  const footnote = (year) => (year <= 2025 && [2024, 2025].includes(doc.year) ? "; footnote: for the western Länder" : "");
  for (const [year, cells] of Object.entries(years(text, doc.year, doc.end, old ? 5 : 2))) {
    const provisional = `${name}; provisional value of the year, section 69 (2)${headed(2026, year)}${footnote(year)}`;
    add(doc, page, provisional, "average_pay", year, plain(cells[0]), { place: oneSince(2026, year) });
    add(doc, page, name + headed(2025, year), "ceiling", year, plain(cells[old ? 3 : 1]), { place: oneSince(2025, year) });
    if (!old) continue;
    add(doc, page, name + headed(2024, year), "pension_value", july(year), plain(cells[1]), { place: oneSince(2024, year) });
    add(doc, page, name + headed(2024, year), "pension_increase", july(year), plain(cells[2], PERCENT), { place: oneSince(2024, year) });
  }
}

/** Contributors, pensioners, their ratio, and the factor that follows from the two years before. */
function ageing(doc) {
  const { name, page, text } = table(doc, "ageing"), figures = ["equivalent_contributors", "equivalent_pensioners", "pensioners_per_contributor", "ageing_factor"];
  for (const [year, cells] of Object.entries(years(text, doc.year, doc.end, 4))) {
    cells.forEach((cell, i) => add(doc, page, name, figures[i], i === 3 ? july(year) : year, plain(cell)));
  }
}

/** Table B 3.6: values with and without the guaranteed level. Since 2026 it also holds averages of the year and the start in 2025. */
export function floorRows(doc) {
  const { text } = table(doc, "floor"), wide = doc.year === 2026, start = wide ? Object.entries(years(text, 2025, 2025, 3)) : [];
  return [...start, ...Object.entries(years(text, 2026, 2031, wide ? 5 : 3))].map(([year, c]) => (c.length === 5
    ? { year, value: c[0], average: c[1], other: c[2], otherAverage: c[3], gap: c[4] } : { year, value: c[0], other: c[1], gap: c[2] }));
}
function withoutFloor(doc) {
  const { name, page } = table(doc, "floor"), note = `${name}; average of the year, 0 if the value without the floor is higher`;
  for (const { year, other, gap } of floorRows(doc)) {
    add(doc, page, name, "pension_value_without_floor", july(year), plain(other));
    add(doc, page, note, "floor_gap", year, plain(gap, PERCENT));
  }
}

/** Only in 2023: pension values in West and East since 2017. */
function eastAndWest(doc) {
  const { name, page, text } = table(doc, "east"), lines = [...text.matchAll(/^01\.07\.(\d{4}) ([\d,]+) ([\d,]+) [\d,]+$/gm)];
  if (String(lines.map((l) => l[1])) !== String(range(2017, 2023))) throw new Error("pension values for the East: other years");
  for (const [, year, ...values] of lines) for (const [i, place] of ["DE-W", "DE-E"].entries()) {
    add(doc, page, name, "pension_value", july(year), plain(values[i]), { variant: "actual", place });
  }
}

/** Results of the three years before the report, general pension insurance only: the first three of nine columns. */
function closed(doc) {
  const cell = "(?:-?[\\d.]+|-)", before = range(doc.year - 3, doc.year - 1).join(" ");
  for (const key of ["income", "spending"]) {
    const [name, page] = doc.at[key], text = flat(textOf(doc, page));
    if (!text.includes(`${before} ${before} ${before}`)) throw new Error(`rvb-${doc.year}: other years on page ${page}`);
    for (const [words, figure] of CLOSED[key]) {
      if (doc.year < 2025 && SINCE_2025.includes(figure)) continue;
      const found = [...text.matchAll(new RegExp(`(?<=^| )${words} (${cell}(?: ${cell}){8})(?= \\D)`, "g"))];
      if (found.length !== 1) throw new Error(`rvb-${doc.year}: ${found.length} lines for ${words}`);
      found[0][1].split(" ").slice(0, 3).forEach((c, i) => add(doc, page, name, figure, doc.year - 3 + i, plain(c), { variant: "actual" }));
    }
  }
}

/** Sentences on the last closed year: parts of the federal money, contributions for children, reserve in months. */
function closedInWords(doc) {
  const year = doc.year - 1, amount = "(?:gut |rund |knapp )?([\\d,]+) Mrd\\. Euro", actual = { variant: "actual" };
  const put = (figure, { page, found }, i = 0) => add(doc, page, `text; ${ROUNDED}`, figure, year, plain(found[i], BILLION), actual);
  const parts = said(doc, `zusätzliche Bundeszuschuss[^.]* betrug ${amount}\\. Weitere ${amount} flossen`);
  put("income_federal_additional", parts);
  put("income_federal_raised", parts, 1);
  put("income_children", said(doc, `Kindererziehungszeiten in Höhe von ${amount}\\) und rund`));
  if (doc.year < 2025) put("income_federal_general", said(doc, `allgemeine Bundeszuschuss lag im Jahre ${year} mit ${amount}`));
  const months = said(doc, `Im Jahr ${year} waren es (?:noch )?[\\d,]+ Mrd\\. Euro \\(([\\d,]+) Monatsausgaben\\)`);
  add(doc, months.page, "text", "reserve_months", year, plain(months.found[0]), actual);
}

/** The parts of the federal money in the report's own year, section 213 (2) to (4). Until 2025 the East had a subsidy of its own. */
function federalInWords(doc) {
  const { year } = doc, amount = "(?:rund|knapp) ([\\d,]+) Mrd\\. Euro", find = (words) => said(doc, words, amount);
  const put = (figure, { page, found }) => add(doc, page, `text; ${ROUNDED}`, figure, year, plain(found[0], BILLION));
  const general = find(`Für das Jahr ${year} beläuft sich der allgemeine Bundeszuschuss(?: in den alten Ländern)? auf `);
  if (year === 2026) put("income_federal_general", general);
  else {
    const west = plain(general.found[0]), east = plain(find(`Im Jahr ${year} beträgt er `).found[0]), both = ((Number(west) + Number(east)) * 1000).toFixed(0);
    add(doc, general.page, `worked out: West ${west} plus East ${east} billion in the text`, "income_federal_general", year, both);
  }
  put("income_federal_additional", find(`Für das Jahr ${year} beträgt er `));
  put("income_federal_raised", find(`Diese Mittel betragen im Jahr ${year}2? `)); // the report of 2023 prints "20232"
  if (year === 2023) put("income_children", find(`Diese Beiträge werden sich in Deutschland im Jahr ${year} auf `));
}

/** Pay after the medium term, and the year in between that the same working group still covers. */
function payInWords(doc) {
  const later = said(doc, "Ab dem Jahr (\\d{4}) wird (?:dann )?in der mittleren Variante bei der Entgeltentwicklung ",
    "eine Zuwachsrate von ([\\d,]+) (?:%|Prozent) pro Jahr");
  const between = {
    2024: "Für die Folgejahre wird von einem Zuwachs von ([\\d,]+) % ausgegangen",
    2025: "Bis zum Jahr 2030 wird von einer Lohnentwicklung von ([\\d,]+) % ausgegangen",
    2026: "Danach wird bis zum Ende des Vorausberechnungszeitraums ein Zuwachs von ([\\d,]+) % unterstellt",
  }[doc.year];
  const jobs = { // the text gives the year after the table only in 2023 and 2024; later it says "less than 0.1"
    2023: "Danach wird bis zum Jahr 2028 mit einem jahresdurchschnittlichen Rückgang von (-[\\d,]+) Prozent",
    2024: "Danach wird bis zum Jahr 2029 nur noch mit einem leichten jahresdurchschnittlichen Zuwachs von ([\\d,]+) % gerechnet",
  }[doc.year];
  if (jobs) {
    const { page, found } = said(doc, jobs);
    add(doc, page, "text; average of the last years up to this one", "employees_growth", doc.year + 5, plain(found[0], PERCENT));
  }
  const [from, rate] = later.found;
  if (Number(from) !== doc.year + (between ? 6 : 5)) throw new Error(`rvb-${doc.year}: the long run starts in ${from}`);
  if (between) {
    const { page, found } = said(doc, between);
    add(doc, page, "text", "pay_growth", doc.year + 5, plain(found[0], PERCENT));
  }
  for (const year of range(Number(from), doc.end)) add(doc, later.page, "text; one rate for all years", "pay_growth", year, plain(rate, PERCENT));
}

/** Low and high variants: the text gives only their distance from the middle one, one point for pay and half a point for jobs. */
function otherVariants(doc) {
  const first = doc.year + 1, last = doc.year + 4;
  const low = said(doc, "unteren Variante werden die Zuwachsraten der mittleren Variante ab dem Jahr (\\d{4}) um einen Prozentpunkt vermindert");
  const high = said(doc, "Zuwachsraten der mittleren Variante ebenfalls ab dem Jahr (\\d{4}) um einen Prozentpunkt erhöht");
  const jobs = said(doc, "vom Jahr (\\d{4}) an aus der Minderung bzw\\. Erhöhung der Zuwachsraten der Beschäftigung der mittleren Variante um 0,5 Prozentpunkte");
  const back = said(doc, "Nach (\\d{4}) wird die Spreizung bis (\\d{4}) zurückgeführt");
  const found = [low, high, jobs, back].flatMap((s) => s.found);
  if (String(found) !== String([first, first, first, last, doc.end])) throw new Error(`rvb-${doc.year}: variants apply to other years: ${found}`);
  const shift = (figure, year, variant, by, page, note) => {
    const middle = Number(doc.rows.find((r) => r.figure === figure && r.variant === MIDDLE && r.about === String(year)).value);
    add(doc, page, `worked out: middle ${by < 0 ? "minus" : "plus"} ${note}`, figure, year, (middle + by).toFixed(3), { variant });
  };
  for (const year of range(first, doc.end)) for (const [step, sign] of [["low", -1], ["high", 1]]) {
    shift("pay_growth", year, `pay-${step}/work-middle`, sign * 0.01, low.page, "one point, rule in the text; same for all variants of employment");
    if (year > last) continue;
    shift("employees_growth", year, `pay-middle/work-${step}`, sign * 0.005, jobs.page, `half a point until ${last}, less and less until ${doc.end}, rule in the text`);
  }
}

/** Employees at the start and the end, life expectancy, births, migration. */
function peopleInWords(doc) {
  const start = said(doc, "ausgehend von rund ([\\d,]+) Mio\\. Beschäftigten im Basisjahr (\\d{4}), dass die Beschäftigung in den Modellrechnungen bis zum Jahr (\\d{4})");
  if (String(start.found.slice(1)) !== String([doc.year, doc.end])) throw new Error(`rvb-${doc.year}: employees for other years`);
  const rounded = "text; rounded to 100 thousand";
  add(doc, start.page, rounded, "employees_level", doc.year, plain(start.found[0], 3));
  for (const [i, word] of ["niedrigerer", "mittlerer", "höherer"].entries()) {
    if (doc.year === 2026 && word === "höherer") { said(doc, "bei höherer Beschäftigungsentwicklung (stabil) bleibt"); continue; } // no number printed
    const { page, found } = said(doc, `bei ${word} Beschäftigungsentwicklung um rund [\\d,]+ Mio\\. auf rund ([\\d,]+) Mio\\.`);
    add(doc, page, `${rounded}; same for all variants of pay`, "employees_level", doc.end, plain(found[0], 3), { variant: `pay-middle/work-${STEPS[i]}` });
  }
  const life = said(doc, "Lebens-?erwartung (?:der )?65-Jährige[rn]+ beträgt (?:zum Ende des Vorausberechnungszeitraums|im Jahr 2035) ",
    "bei Männern (?:etwa )?([\\d,]+) Jahre und bei Frauen (?:etwa )?([\\d,]+) Jahre");
  ["men", "women"].forEach((sex, i) => add(doc, life.page, "text", `life_expectancy_65_${sex}`, doc.year === 2023 ? 2035 : doc.end, plain(life.found[i])));
  const births = said(doc, "Geburtenziffer ", doc.year < 2026 ? "wird langfristig bei ([\\d,]+) konstant gehalten"
    : "steigt nach einem leichten Absinken in den Jahren 2025 und 2026 bis zum Ende des Vorausberechnungszeitraums graduell auf ([\\d,]+) Kinder");
  const slowly = { 2025: "; reached by 2035 (page 41)", 2026: "; reached at the end, after a small fall in 2025 and 2026" }[doc.year] ?? "";
  add(doc, births.page, `text; long-run value${slowly}`, "children_per_woman_assumed", doc.end, plain(births.found[0]));
  const moving = said(doc, doc.year === 2026 ? "Wanderungssaldos bis zum Jahr 2030 auf " : "langfristiger Wanderungssaldo in Höhe von ", "([\\d.]+) Personen jährlich");
  const reached = said(doc, { 2023: "Bis (2033) soll die Nettomigration", 2024: "soll die Nettozuwanderung bis (2033)", 2025: "Ab (2033) soll die Nettozuwanderung",
    2026: "soll ab 2026 die Nettozuwanderung bis (2030)" }[doc.year]);
  add(doc, moving.page, `text; reached in ${reached.found[0]} (page ${reached.page})`, "net_migration_assumed", doc.end, plain(moving.found[0]));
}

/** Only in 2024: results without the bills, the additional health contribution, and the capital fund (Generationenkapital) that total income contains. */
function without2024(doc) {
  const { page, found: [now, ...then] } = said(doc, "bleibt der Beitragssatz in der mittleren Variante bis zum Jahr 2027 beim aktuellen Wert von ([\\d,]+) % stabil\\. ",
    "Danach steigt er zunächst auf ([\\d,]+) % im Jahr 2028 und ([\\d,]+) % im Jahr 2030\\. ",
    "Zum Ende des Vorausberechnungszeitraums im Jahr 2038 liegt er bei ([\\d,]+) %");
  const note = "text; law in force only, without bills passed by the cabinet";
  for (const year of range(2024, 2027)) add(doc, page, note, "contribution_rate_without_bills", year, plain(now, PERCENT));
  [2028, 2030, 2038].forEach((year, i) => add(doc, page, note, "contribution_rate_without_bills", year, plain(then[i], PERCENT)));
  const level = said(doc, "sinkt das Sicherungsniveau vor Steuern hingegen bis zum Jahr 2038 auf ([\\d,]+) % ab");
  add(doc, level.page, note, "level_without_bills", 2038, plain(level.found[0], PERCENT));
  const health = said(doc, "Anhebung des rechnerischen Zusatzbeitragssatzes der gesetzlichen Krankenversicherung um 0,8 Prozentpunkte auf ([\\d,]+) Prozent");
  const without = "text of the Sozialbeirat; the report leaves out the rise of care insurance by 0.2 points in 2025";
  add(doc, health.page, without, "health_extra_rate", 2025, plain(health.found[0], PERCENT));
  const fund = said(doc, "ab dem Jahr 2036 Erträge des Generationenkapitals in Höhe von (\\d+) Mrd\\. Euro jährlich");
  for (const year of range(2036, doc.end)) add(doc, fund.page, "text; part of total income in table B 9", "income_capital_fund", year, plain(fund.found[0], BILLION));
}

function readAll(doc) {
  const { at, year } = doc;
  for (const { figure, page, cells } of accounts(doc)) cells.forEach((cell, i) => add(doc, page, `table ${at.accounts[0]}`, figure, year + i, plain(cell)));
  nine(doc, "rates", { figure: "contribution_rate", move: PERCENT });
  if (at.values) nine(doc, "values", { figure: "pension_value", about: july }, { figure: "pension_increase", move: PERCENT, about: july });
  if (at.levels) nine(doc, "levels", { figure: "level_before_tax", move: PERCENT });
  if (at.reserves) nine(doc, "reserves", { figure: "reserve", move: BILLION, note: "; rounded to 10 million" }, { figure: "reserve_months" });
  if (at.longIncome) long(doc, "longIncome", LONG_INCOME);
  if (at.longSpending) long(doc, "longSpending", LONG_SPENDING);
  if (at.totals) long(doc, "totals", ["income_total", "spending_total", "reserve"], STEPS.map((work) => `pay-middle/work-${work}`));
  if (at.federal) long(doc, "federal", ["", "", "balance", "", "", "income_federal", ""]);
  for (const read of [history, economy, pay, closed, closedInWords, federalInWords, payInWords, otherVariants, peopleInWords]) read(doc);
  if (at.ageing) ageing(doc);
  if (at.floor) withoutFloor(doc);
  if (at.east) eastAndWest(doc);
  if (year === 2024) without2024(doc);
  return doc.rows;
}

/** Title for the list of documents. The date of the assumptions and the names of the bills must also stand in the report. */
function titleOf(doc) {
  const [day, month, year] = doc.assumed.split(" "), text = flat(doc.pages.map((p) => p.text).join(" "));
  said(doc, `Vorausschätzungen“ vom (${day}\\. ${month.replace("October", "Oktober")} ${year}) (?:zugrunde|\\(vgl|\\(vergleiche)`);
  for (const bill of doc.bills) if (!new RegExp(bill.replace(/gesetz\b/, "gesetz(?:es)?")).test(text)) throw new Error(`rvb-${doc.year}: no bill ${bill}`);
  return `Rentenversicherungsbericht ${doc.year}, Bundestag paper ${doc.paper}${/Vorabfassung/.test(text) ? ", advance version" : ""}; economic assumptions of `
    + `${doc.assumed}; law in force plus bills passed by the cabinet (${doc.bills.join(", ")})`;
}

const cell = (x) => (/[",\n]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
const csv = (head, rows) => `${[head, ...rows].map((r) => r.map(cell).join(",")).join("\n")}\n`;
const namesIn = (file) => readFileSync(join(HOME, file), "utf8").trim().split("\n").slice(1).map((line) => line.split(",").slice(0, 2));

if (import.meta.main) {
  const units = Object.fromEntries(readdirSync(HOME).filter((file) => /^names.*\.csv$/.test(file)).flatMap(namesIn)), docs = [], rows = [];
  for (const report of REPORTS) {
    const doc = await open(report);
    docs.push([`rvb-${doc.year}`, titleOf(doc), doc.published, ENTERED, doc.url, "as published then", READER, CHECKER]);
    rows.push(...readAll(doc));
    console.log(`rvb-${doc.year}: ${doc.rows.length} figures`);
  }
  const keys = rows.map((r) => [r.doc, r.figure, r.place, r.variant, r.about].join(" ")), twice = keys.filter((k, i) => keys.indexOf(k) !== i);
  const unnamed = rows.filter((r) => !units[r.figure]).map((r) => r.figure);
  if (twice.length || unnamed.length) throw new Error(`twice: ${twice.join("; ")}; without a name: ${[...new Set(unnamed)]}`);
  writeFileSync(join(HOME, "figures", `${GROUP}.csv`), csv(["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"],
    rows.map((r) => [r.doc, r.figure, r.place, r.variant, r.about, r.value, units[r.figure], r.page, r.note])));
  writeFileSync(join(HOME, "documents", `${GROUP}.csv`), csv(["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"], docs));
  console.log(`${rows.length} figures written`);
}
