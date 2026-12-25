// Reads the pension reports of the German government of 2013 to 2016 and writes documents and figures of the group rvb-2013-2016.
//   node data/facts/de-pensions/extract/rvb-2013-2016.mjs && node data/facts/de-pensions/extract/rvb-2013-2016.check.mjs
// The text of these PDFs prints tables column by column, with some cells out of order. So every table has a plan that says to which column the next number belongs.
// Nothing is written if a plan does not fit or if a report prints one figure twice with different numbers. Sums and rises are checked by the second script.
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rvb-2013-2016", ENTERED = "2026-12-25", BTD = "https://dserver.bundestag.de/btd/18/";
const REPORTS = [
  { year: 2013, paper: "18/95", url: `${BTD}000/1800095.pdf`, published: "2013-11-20", assumptions: "23 October 2013", extra: "; second letter of 29 November with the council's opinion" },
  { year: 2014, paper: "18/3260", url: `${BTD}032/1803260.pdf`, published: "2014-11-20", assumptions: "14 October 2014", extra: "" },
  { year: 2015, paper: "18/6870", url: `${BTD}068/1806870.pdf`, published: "2015-11-30", assumptions: "14 October 2015", extra: "; includes bills passed by the cabinet" },
  { year: 2016, paper: "18/10570", url: `${BTD}105/1810570.pdf`, published: "2016-12-02", assumptions: "7 October 2016", extra: "; includes bills passed by the cabinet" },
];
const DEGREES = ["low", "middle", "high"], MIDDLE = "pay-middle/work-middle";
// The order of the columns in table B 7: pay variant outside, employment variant (1 low, 2 middle, 3 high) inside.
const NINE = DEGREES.flatMap((pay) => DEGREES.map((work) => `pay-${pay}/work-${work}`));

// ---------------------------------------------------------------- how numbers are printed

// The space in "700 220" belongs to the number only where the column holds large numbers.
const KINDS = { year: /20\d\d/, day: /01\.07\.20\d\d/, small: /\d{1,3}/, large: /-?\d{1,3} ?\d{3}/, decimal: /[-+]? ?\d{1,3},\d+/, dotted: /-?\d{1,3}(?:\.\d{3})*/ };
const PERCENT = 0.01, BILLION = 1000, ONE = 1;
/** A printed number, and half of its last digit: how far it may be from the exact value. */
function numberOf(printed, scale) {
  const decimals = printed.split(",")[1]?.length ?? 0, value = Number(printed.replace(/[ .+]/g, "").replace(",", "."));
  return { value: Number((value * scale).toFixed(6)) + 0, half: 0.5 * 10 ** -decimals * scale };
}

/** Reads numbers in the order of a plan such as "y5 a5 b5": five years, five numbers of column a, five of b. ">" skips to the next block of years. */
function read(text, plan, columns) {
  const found = Object.fromEntries(Object.keys(columns).map((name) => [name, []]));
  let at = 0;
  for (const [, skip, name, times] of plan.matchAll(/(>)|([a-z])(\d*)/g)) {
    if (skip) at += text.slice(at).search(/20\d\d 20\d\d /);
    for (let i = 0; i < (skip ? 0 : Number(times || 1)); i += 1) {
      const [kind] = columns[name], next = new RegExp(`(?:\\s|-(?!\\d))*(${KINDS[kind].source})(?![\\d,]|\\.\\d)`, "y");
      next.lastIndex = at;
      const hit = next.exec(text);
      if (!hit) throw new Error(`plan "${plan}", column ${name}: no ${kind} number at "${text.slice(at, at + 40)}"`);
      found[name].push(hit[1]);
      at = next.lastIndex;
    }
  }
  return found;
}

// ---------------------------------------------------------------- the tables: page in each report, where the numbers begin, plan, columns

/** all("yab", 5) is "y5a5b5": whole columns one after the other. */
const all = (letters, count) => [...letters].map((letter) => letter + count).join("");
const accounts = { name: "B 1", pages: [20, 24, 20, 24] }, west = { name: "B 2", pages: [21, 25, 21, 25] }, east = { name: "B 3", pages: [22, 26, 22, 26] };
const closedIncome = { name: "annex 14", pages: [79, 81, 81, 85], closed: true }, closedSpending = { name: "annex 14", pages: [80, 82, 82, 86], closed: true };
const row = (table, after, kind, figure, place = "DE", scale = ONE) => ({ ...table, after, plan: "a5", columns: { a: [kind, figure, place, scale] } });
const region = (table, place, unemployed) => ({
  ...table, after: /KVdR-Zuschuss in % /, plan: "abcdef".repeat(5),
  columns: {
    a: ["decimal", "insured_pay_growth", place, PERCENT], b: ["decimal", "contributors_growth", place, PERCENT], c: [unemployed, "", place], d: ["decimal", "contribution_rate", "DE", PERCENT],
    e: ["decimal", "pension_increase", place, PERCENT], f: ["decimal", "health_subsidy_rate", "DE", PERCENT],
  },
});
const TABLES = [
  row(accounts, /Erforderlicher Beitragssatz in % /, "decimal", "contribution_rate", "DE", PERCENT),
  {
    ...accounts, after: /sonstige Einnahmen /, plan: "abcdef abcde abcde f2 abcde abcde f2", plans: { 2016: `abcdef${all("abcdef", 2).repeat(2)}` },
    columns: {
      a: ["large", "income_contributions"], b: ["large", "income_federal"], c: ["small", "income_other_refunds"], d: ["small", "income_from_miners"], e: ["small", "income_interest"],
      f: ["small", "income_other"],
    },
  },
  row(accounts, /Einnahmen insgesamt /, "large", "income_total"),
  {
    ...accounts, after: /Sonstige Ausgaben /, plan: "abcdefghi".repeat(5),
    columns: {
      a: ["large", "spending_pensions"], b: ["large", "spending_health"], c: ["large", "spending_rehab"], d: ["large", "spending_to_miners"], e: ["large", "spending_miners_balance"],
      f: ["small", "spending_klg"], g: ["small", "spending_refunds"], h: ["large", "spending_admin"], i: ["small", "spending_other"],
    },
  },
  row(accounts, /Ausgaben insgesamt /, "large", "spending_total"),
  row(accounts, /Einnahmen - Ausgaben /, "large", "balance"),
  {
    ...accounts, after: /Nachhaltigkeitsrücklage in Monatsausgaben /, plan: "abcd".repeat(5),
    columns: { a: ["large", "reserve"], b: ["large", "reserve_change"], c: ["large", "month_own_spending"], d: ["decimal", "reserve_months"] },
  },
  {
    name: "B 7", pages: [26, 30, 27, 30], after: /b 1 2 3 1 2 3 1 2 3 /, plan: all("yabcdefghi", 5).repeat(3), plans: { 2015: all("yabcdefghi", 15) },
    columns: { y: ["year"], ...Object.fromEntries(NINE.map((variant, i) => ["abcdefghi"[i], ["decimal", "contribution_rate", "DE", PERCENT, variant]])) },
  },
  {
    name: "B 8", pages: [27, 31, 29, 31], after: /in % in Euro mtl\. in % in Euro mtl\. in Euro mtl\. in % /,
    plans: { 2013: all("yabc", 20), 2014: all("yabc", 21), 2015: all("yabc", 5).repeat(4) + all("yabc", 2), 2016: `y5a5 y10a10 b15c15 > ${all("yabc", 5)} > ${all("yabc", 3)}` },
    columns: { y: ["year"], a: ["decimal", "contribution_rate", "DE", PERCENT], b: ["large", ""], c: ["decimal", "level_before_tax", "DE", PERCENT] },
  },
  {
    name: "B 9", pages: [28, 32, 30, 32], after: /E A N E A N E A N /, plan: all("yabcdefghi", 5).repeat(3), plans: { 2015: all("yabcdefghi", 10) + all("yabcdefghi", 5) },
    columns: {
      y: ["year"],
      ...Object.fromEntries(DEGREES.flatMap((work, i) => ["income_total", "spending_total", "reserve"].map((figure, k) =>
        ["abcdefghi"[3 * i + k], ["decimal", figure, "DE", BILLION, `pay-middle/work-${work}`]]))),
    },
  },
  {
    name: "B 10", pages: [29, 33, 31, 33], after: /in % der Gesamtausgaben /, plan: all("yabcdefg", 5).repeat(3),
    plans: { 2013: `${all("yabcde", 5).repeat(3)}f15g15`, 2014: `${all("yabcdefg", 5)}${all("yabcde", 5).repeat(2)}f10g10` },
    columns: {
      y: ["year"], a: ["decimal", "balance", "DE-W", BILLION], b: ["decimal", "balance", "DE-E", BILLION], c: ["decimal", "balance", "DE", BILLION],
      d: ["decimal", "income_federal_region", "DE-W", BILLION], e: ["decimal", "income_federal_region", "DE-E", BILLION], f: ["decimal", "income_federal", "DE", BILLION], g: ["decimal", ""],
    },
  },
  {
    // The middle variant with eastern pay catching up. The report of 2016 has no such table.
    name: "B 14", pages: [32, 37, 35], after: /in Monatsausg\. (?=20)/, plan: all("yabcdef", 5).repeat(3), plans: { 2015: `${"ya".repeat(5)}b5${"cd".repeat(5)}e5f5`.repeat(3) },
    columns: {
      y: ["year"], a: ["decimal", "contribution_rate", "DE", PERCENT], b: ["decimal", "reserve", "DE", BILLION], c: ["decimal", "reserve_months", "DE", ONE],
      d: ["decimal", ""], e: ["decimal", ""], f: ["decimal", ""],
    },
  },
  {
    name: "B 12", pages: [31, 35, 33, 35], after: /in 1000 /, plan: all("yabc", 5),
    columns: { y: ["year"], a: ["decimal", "pay_growth", "DE", PERCENT], b: ["decimal", "employees_growth", "DE", PERCENT], c: ["large", "unemployed", "DE", ONE] },
  },
  {
    name: "B 13", pages: [31, 36, 34, 36], after: /\(ohne Beamte\) in % alte Länder neue Länder /, plan: `y5${"ab".repeat(5)}${"cd".repeat(5)}`,
    columns: {
      y: ["year"], a: ["decimal", "insured_pay_growth", "DE-W", PERCENT], b: ["decimal", "insured_pay_growth", "DE-E", PERCENT],
      c: ["decimal", "insured_employees_growth", "DE-W", PERCENT], d: ["decimal", "insured_employees_growth", "DE-E", PERCENT],
    },
  },
  region(west, "DE-W", "large"), row(west, /Einnahmen - Ausgaben /, "large", "balance", "DE-W"),
  region(east, "DE-E", "small"), row(east, /Einnahmen - Ausgaben /, "large", "balance", "DE-E"),
  {
    name: "B 15", names: { 2016: "B 14" }, pages: [34, 38, 36, 37], after: /Betrag\/Jahr Betrag\/Jahr Betrag\/Jahr Betrag\/Monat /, plan: all("yabcd", 5).repeat(3),
    columns: { y: ["year"], a: ["large", "average_pay", "DE-W", ONE], b: ["decimal", "pension_value", "DE-W", ONE], c: ["large", "ceiling", "DE-W", ONE], d: ["large", ""] },
  },
  {
    name: "C 1", pages: [45, 49, 47, 48], inForce: true, after: /in Euro in Euro in % /, plan: all("yabc", 6), plans: { 2016: all("yabc", 5) },
    columns: { y: ["day"], a: ["decimal", "pension_value", "DE-W", ONE], b: ["decimal", "pension_value", "DE-E", ONE], c: ["decimal", ""] },
  },
  {
    name: "B 18", names: { 2016: "B 17" }, pages: [40, 44, 42, 43], after: /Rentnerquotient Nachhaltigkeitsfaktor /, plan: all("yabcd", 15),
    columns: {
      y: ["year"], a: ["large", "equivalent_contributors", "DE", ONE], b: ["large", "equivalent_pensioners", "DE", ONE], c: ["decimal", "pensioners_per_contributor", "DE", ONE],
      d: ["decimal", "ageing_factor", "DE", ONE],
    },
  },
  {
    // x is a number of the miners' insurance or of both branches together.
    ...closedIncome, after: /Sonstige Einnahmen 4\) /, plan: "a3 x6 b3c3 x12 d3 x3 e3f3", plans: { 2013: "a3 x3 b3c3 x6 d3 x3 e3f3" },
    columns: {
      x: ["dotted", ""], a: ["dotted", "income_contributions"], b: ["dotted", "income_federal"], c: ["dotted", "income_other_refunds"], d: ["dotted", "income_from_miners"],
      e: ["dotted", "income_interest"], f: ["dotted", "income_other"],
    },
  },
  { ...closedIncome, after: /Einnahmen insgesamt /, plan: "a3", columns: { a: ["dotted", "income_total"] } },
  {
    // The care insurance (e) has a dash for 2015.
    ...closedSpending, after: /Sonstige Ausgaben /, plan: "a3 x6 b3 x3 c3d3e3f3g3h3i3j3", plans: { 2014: "a3b3 x9 c3d3e3f3g3 x18 h3i3 x3 j3", 2016: "a3b3 x9 c3d3e2f3g3h3i3j3" },
    columns: {
      x: ["dotted", ""], a: ["dotted", "spending_pensions"], b: ["dotted", "spending_to_miners"], c: ["dotted", "spending_rehab"], d: ["dotted", "spending_health"], e: ["dotted", "spending_care"],
      f: ["dotted", "spending_klg"], g: ["dotted", "spending_refunds"], h: ["dotted", "spending_miners_balance"], i: ["dotted", "spending_admin"], j: ["dotted", "spending_other"],
    },
  },
  { ...closedSpending, after: /Ausgaben insgesamt /, plan: "a3", plans: { 2013: "a3 x6 b3" }, columns: { x: ["dotted", ""], a: ["dotted", "spending_total"], b: ["dotted", "balance"] } },
  { ...closedSpending, after: /Verwaltungsvermögen /, plan: "b3 x3 r3", plans: { 2013: "x3 r3" }, columns: { x: ["dotted", ""], b: ["dotted", "balance"], r: ["dotted", "reserve"] } },
];

// ---------------------------------------------------------------- collecting: the finer of two numbers stays, different ones stop the script

const BY_DAY = new Set(["pension_value", "pension_increase", "ageing_factor", "catch_up_factor"]);
// Where a report contradicts itself. The number kept is the one of the table made for it.
const KNOWN = new Map([
  ["rvb-2013, pay_growth, DE, pay-middle/work-middle, 2013", "page 8 says 2.3%"],
  ["rvb-2014, reserve_months, DE, actual, 2013", "page 21 says about 1.79"],
]);
const kept = new Map(), clashes = [], explained = new Set();
let compared = 0;

/** One number of a report. `half` is half of its last printed digit. */
function offer(report, figure, place, variant, year, { value, half }, page, note) {
  const about = BY_DAY.has(figure) ? `${year}-07-01` : String(year), key = [`rvb-${report.year}`, figure, place, variant, about].join(", ");
  const entry = { doc: `rvb-${report.year}`, figure, place, variant, about, value, half, page, note }, first = kept.get(key);
  if (!first) return void kept.set(key, entry);
  compared += 1;
  const allowed = first.half === half ? 0 : first.half + half;
  if (Math.abs(first.value - value) > allowed + 1e-9) {
    if (!KNOWN.has(key)) clashes.push(`${key}: ${first.value} (${first.note}, page ${first.page}) and ${value} (${note}, page ${page})`);
    if (KNOWN.has(key) && !explained.has(key)) first.note += `; ${KNOWN.get(key)}`;
    explained.add(key);
  } else if (half < first.half) kept.set(key, entry);
}

const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
function readTable(report, table, text) {
  const page = table.pages[report.year - 2013], name = table.names?.[report.year] ?? table.name;
  if (page === undefined) return;
  const label = table.closed ? /Ü ?b ?e ?r ?s ?i ?c ?h ?t 14 / : new RegExp(`Übersicht ${name} `), start = text.get(page).search(label), begin = table.after.exec(text.get(page));
  if (start < 0 || !begin) throw new Error(`rvb-${report.year}, page ${page}: no table ${name}`);
  const plan = table.plans?.[report.year] ?? table.plan, cells = read(text.get(page).slice(begin.index + begin[0].length), plan, table.columns);
  const expected = table.closed ? span(report.year - 3, report.year - 1) : span(report.year, report.year + 4);
  if (!cells.y && !text.get(page).includes(` ${expected.join(" ")} `)) throw new Error(`rvb-${report.year}, table ${name}: the years are not ${expected.join(" ")}`);
  const years = cells.y?.map((year) => Number(year.slice(-4))) ?? expected;
  if (years.some((year, i) => year !== years[0] + i)) throw new Error(`rvb-${report.year}, table ${name}: a year is missing in ${years.join(" ")}`);
  for (const [letter, [, figure, place = "DE", scale = ONE, variant = MIDDLE]] of Object.entries(table.columns)) {
    if (!figure || !plan.includes(letter)) continue;
    if (cells[letter].length !== years.length && figure !== "spending_care") throw new Error(`rvb-${report.year}, table ${name}: ${cells[letter].length} numbers of ${figure}`);
    for (const [i, printed] of cells[letter].entries()) {
      const year = years[i], running = year === report.year;
      const note = [table.closed ? "annex table 14" : `table ${name}`, ...(scale === BILLION ? ["printed in billions"] : [])];
      if (running && figure === "pension_value") note.push("in force since 1 July");
      if (running && name === "B 1") note.push("estimate for the running year");
      const variants = year < report.year ? ["actual"] : running && table.inForce ? ["actual", variant] : [variant];
      for (const v of variants) offer(report, figure, place, v, year, numberOf(printed, scale), page, note.join(", "));
    }
  }
}

// ---------------------------------------------------------------- sentences

const MANY = "; the same in all variants";
function readText(report, text) {
  const last = report.year + 14, add = (figure, place, variant, year, number, page, note) => offer(report, figure, place, variant, Number(year), number, page, note);
  /** Every place in parts A to C where the report says this. Without a hit the script stops. */
  const says = (pattern) => {
    const hits = [...text].filter(([page]) => page >= 7 && page <= 50).flatMap(([page, t]) => [...t.matchAll(new RegExp(pattern, "g"))].map((m) => ({ page, parts: m.slice(1) })));
    if (hits.length === 0) throw new Error(`rvb-${report.year} does not say: ${pattern.source}`);
    return hits;
  };
  const share = (printed) => numberOf(printed, PERCENT), billion = (printed) => numberOf(printed, BILLION);
  const sum = (a, b) => ({ value: Number((a.value + b.value).toFixed(6)), half: a.half + b.half });

  // Pay and jobs in the running and the next years, once more in the summary, up to one year after the medium term.
  for (const { page, parts } of says(/Bruttolöhnen und -gehältern je Arbeitnehmer betragen die angenommenen Veränderungsraten im Jahr ([^.]*?) pro Jahr\./)) {
    for (const [, year, rate] of parts[0].matchAll(/(20\d\d) \+(\d,\d) ?%/g)) add("pay_growth", "DE", MIDDLE, year, share(rate), page, "text");
  }
  for (const { page, parts: [year, rate] } of says(/[Zz]eitraum bis (20\d\d) wird mit Zuwächsen von jährlich rund (\d,\d) % gerechnet/)) add("employees_growth", "DE", MIDDLE, year, share(rate), page, "text, about");

  // Pay after the medium term: a first step, then constant. Until 2015 for the West only, eastern pay was to catch up by 2030.
  const constant = (place, from, rate, page, note = "text, constant from then on") => span(Number(from), last).forEach((year) => add("pay_growth", place, MIDDLE, year, share(rate), page, note));
  if (report.year === 2013) {
    for (const { page, parts: [y1, r1, y2, r2, y3, r3] } of says(/im Jahr (2018) eine Zuwachsrate von (\d,\d) % angenommen\. Für das Jahr (2019) beträgt die Zuwachsrate (\d,\d) % und verbleibt im Anschluss daran ab dem Jahr (2020) konstant auf einem Niveau von (\d,\d) % pro Jahr/)) {
      add("pay_growth", "DE-W", MIDDLE, y1, share(r1), page, "text");
      add("pay_growth", "DE-W", MIDDLE, y2, share(r2), page, "text");
      constant("DE-W", y3, r3, page);
    }
  } else if (report.year < 2016) {
    for (const { page, parts: [y1, r1, y2, r2] } of says(/im Jahr (20\d\d) eine Zuwachsrate von (\d,\d) % angenommen\. Im Anschluss daran verbleibt die Zuwachsrate ab dem Jahr (20\d\d) konstant auf einem Niveau von (\d,\d) % pro Jahr/)) {
      add("pay_growth", "DE-W", MIDDLE, y1, share(r1), page, "text");
      constant("DE-W", y2, r2, page);
    }
  } else {
    for (const { page, parts: [y1, r1, r2, y3, r3] } of says(/Im Jahr (2021) wird in der mittleren Variante bei der Entgeltentwicklung eine Zuwachsrate von (\d,\d) % in den alten Bundesländern und (\d,\d) % in den neuen Bundesländern angenommen\. Im Anschluss daran verbleibt die Zuwachsrate ab dem Jahr (2022) sowohl in den alten als auch in den neuen Bundesländern konstant auf einem Niveau von (\d,\d) % pro Jahr/)) {
      add("pay_growth", "DE-W", MIDDLE, y1, share(r1), page, "text");
      add("pay_growth", "DE-E", MIDDLE, y1, share(r2), page, "text");
      for (const place of ["DE-W", "DE-E"]) constant(place, y3, r3, page);
      constant("DE", y3, r3, page, "text, constant from then on, the same in West and East");
    }
  }
  for (const { page, parts: [from, to, just, rate] } of says(/in der mittleren Variante von (20\d\d) bis (20\d\d) in Höhe von (knapp )?(\d,\d) % in den alten Ländern/)) {
    add("pay_growth_average", "DE-W", MIDDLE, to, share(rate), page, `note under table B 7, average of ${from} to ${to}${just ? ", just under this number" : ""}`);
  }
  if (report.year < 2016) {
    for (const { page, parts: [from, to, ...rates] } of says(/im Zeitraum von (20\d\d) bis (20\d\d) für die neuen Länder zu jährlichen Lohnzuwachsraten von durchschnittlich (\d,\d) % \(untere Variante\), (\d,\d) % \(mittlere Variante\) bzw\. (\d,\d) % \(obere Variante\)/)) {
      DEGREES.forEach((pay, i) => add("pay_growth_average", "DE-E", `pay-${pay}/work-middle`, to, share(rates[i]), page, `text, average of ${from} to ${to}, eastern pay catches up by 2030; for every variant of work`));
    }
  }

  // Low and high variants are not printed year by year, but the text gives the rule.
  const middleOf = (figure, from, to) => [...kept.values()].filter((f) => f.doc === `rvb-${report.year}` && f.figure === figure && f.variant === MIDDLE && f.about >= from && f.about <= to);
  const spread = (figure, from, to, step, variants, page, note) => {
    for (const f of middleOf(figure, String(from), String(to))) {
      variants.forEach((variant, i) => offer(report, figure, f.place, variant, Number(f.about), { value: Number((f.value + [-step, step][i]).toFixed(6)), half: f.half }, page, note));
    }
  };
  const [{ page: payPage, parts: [payFrom] }] = says(/Zuwachsraten der mittleren Variante ab (20\d\d) um einen Prozentpunkt vermindert\. Zur vervollständigenden Darstellung einer modellhaften oberen Variante werden die Zuwachsraten der mittleren Variante ebenfalls ab \1 um einen Prozentpunkt erhöht/);
  spread("pay_growth", payFrom, last, 0.01, ["pay-low/work-middle", "pay-high/work-middle"], payPage, "worked out: 1 point below or above the middle variant, rule in the text; for every variant of work");
  const [{ page: workPage, parts: [workFrom, workTo] }] = says(/vom Jahr (20\d\d) an aus der Minderung bzw\. Erhöhung der Zuwachsraten der Beschäftigung der mittleren Variante um 0,5 Prozentpunkte\..*?Nach (20\d\d) wird die Spreizung bis 20\d\d zurück geführt/);
  spread("employees_growth", workFrom, workTo, 0.005, ["pay-middle/work-low", "pay-middle/work-high"], workPage, "worked out: half a point below or above the middle variant, rule in the text; for every variant of pay");

  readJobs(says, add);

  // People.
  for (const { page, parts: [year, women, men] } of says(/65-jährigen Frauen (?:wird von heute )?bis zum Jahr (20\d\d) um [^.]{4,14}? auf (\d\d,\d) Jahre ansteigen\. Bei Männern wird (?:ebenfalls )?ein Anstieg von [^.]{4,14}? auf dann (\d\d,\d) Jahre erwartet/)) {
    add("life_expectancy_65_women", "DE", MIDDLE, year, numberOf(women, ONE), page, `text${MANY}`);
    add("life_expectancy_65_men", "DE", MIDDLE, year, numberOf(men, ONE), page, `text${MANY}`);
  }
  for (const { page, parts: [year, persons] } of says(/Nettozuwanderung (?:unterstellt, die bis zum Jahr (20\d\d) auf|von) (\d{3} \d{3}) Personen jährlich/)) {
    add("net_migration_assumed", "DE", MIDDLE, year ?? last, numberOf(persons, ONE), page, `${year ? "text, rises to this number by then" : "text: every year in the long run, no year named"}${MANY}`);
  }

  for (const { page, parts: [children] } of says(/zusammengefassten Geburtenziffer in Höhe von rund (\d,\d) ausgegangen/)) {
    add("children_per_woman_assumed", "DE", MIDDLE, last, numberOf(children, ONE), page, `text, about: every year in the long run, no year named${MANY}`);
  }

  // Federal money: the parts of the last closed year (part A) and of the running year (part B, 3.3.1).
  const ROUNDED = "text, rounded to 0.1 billion", RUNNING = `${ROUNDED}, estimate for the running year`, closed = report.year - 1;
  const [{ page: partA, parts: general }] = says(/allgemeine Bundeszuschuss lag im Jahre (20\d\d) mit (\d\d,\d) Mrd\. Euro/);
  if (Number(general[0]) !== closed) throw new Error(`rvb-${report.year}: part A is about ${general[0]}`);
  add("income_federal_general", "DE", "actual", closed, billion(general[1]), partA, ROUNDED);
  for (const { page, parts } of says(/Mehrwertsteuerpunktes entspricht, betrug gut (\d+,\d) Mrd\. Euro/)) add("income_federal_additional", "DE", "actual", closed, billion(parts[0]), page, ROUNDED);
  for (const { page, parts } of says(/Weitere (\d\d,\d) Mrd\. Euro flossen/)) add("income_federal_raised", "DE", "actual", closed, billion(parts[0]), page, ROUNDED);
  const [{ page: partB, parts: [westPart, eastYear, eastPart] }] = says(/allgemeine Bundeszuschuss in den alten Ländern auf rund (\d\d,\d) Mrd\. Euro\..*?Im Jahr (20\d\d) beträgt er rund (\d,\d) Mrd\. Euro/);
  add("income_federal_general", "DE", MIDDLE, eastYear, sum(billion(westPart), billion(eastPart)), partB, `text, sum of West ${westPart.replace(",", ".")} and East ${eastPart.replace(",", ".")} billion, both rounded, estimate for the running year`);
  for (const { page, parts: [year, amount] } of says(/Für das Jahr (20\d\d) beträgt er rund (\d\d,\d) Mrd\. Euro/)) add("income_federal_additional", "DE", MIDDLE, year, billion(amount), page, RUNNING);
  for (const { page, parts: [year, amount] } of says(/Diese Mittel betragen im Jahr (20\d\d) rund (\d\d,\d) Mrd\. Euro/)) add("income_federal_raised", "DE", MIDDLE, year, billion(amount), page, RUNNING);
  for (const { page, parts: [year, amount] } of says(/Diese Beiträge werden sich in Deutschland im Jahr (20\d\d) auf rund (\d\d,\d) Mrd\. Euro belaufen/)) add("income_children", "DE", MIDDLE, year, billion(amount), page, RUNNING);

  // Reserve of the last closed year, and what is still to be made up from cuts that were skipped.
  for (const { page, parts: [year, reserve, months] } of says(/Im Jahr (20\d\d) waren es noch (\d\d,\d) Mrd\. Euro \((\d,\d\d) Monatsausgaben\)/)) {
    add("reserve", "DE", "actual", year, billion(reserve), page, "text");
    add("reserve_months", "DE", "actual", year, numberOf(months, ONE), page, "text");
  }
  for (const { page, parts: [months, year] } of says(/das entsprach rund (\d,\d\d) Monatsausgaben im Jahre (20\d\d)/)) add("reserve_months", "DE", "actual", year, numberOf(months, ONE), page, "text");
  if (report.year === 2013) {
    const [{ page, parts: [now, before] }] = says(/beträgt seit dem 1\. Juli 2013 (\d,\d\d) % \(bis zum 30\. Juni 2013 (\d,\d\d) %\)/), left = (percent) => ({ value: Number((1 - share(percent).value).toFixed(6)), half: 0.00005 });
    add("catch_up_factor", "DE-W", "actual", 2012, left(before), page, `text: ${before.replace(",", ".")}% still to be made up`);
    add("catch_up_factor", "DE-W", "actual", 2013, left(now), page, `text: ${now.replace(",", ".")}% still to be made up`);
    for (const { page: at, parts } of says(/Ausgleichsbedarf in den neuen Bundesländern wurde bereits mit der Rentenanpassung zum 1\. Juli (20\d\d) vollständig abgebaut/)) {
      add("catch_up_factor", "DE-E", "actual", parts[0], { value: 1, half: 0 }, at, "text: fully made up");
    }
  }
  if (report.year === 2014) {
    for (const { page, parts } of says(/Ausgleichsbedarf - wurde bei den Rentenanpassungen der Jahre 2011 bis (2014) durch Minderung - grundsätzlich durch Halbierung - positiver Rentenanpassungen vollständig abgebaut/)) {
      add("catch_up_factor", "DE-W", "actual", parts[0], { value: 1, half: 0 }, page, "text: fully made up");
    }
  }

  // The summary repeats some rates and levels: "über 19,2 % im Jahr 2020 bis auf 20,8 % im Jahr 2027".
  for (const { page, parts: [printed, year] } of says(/(\d\d,\d) % im Jahr (20\d\d)/).filter((hit) => hit.page <= 10)) {
    const both = ["contribution_rate", "level_before_tax"].flatMap((figure) => ["actual", MIDDLE].map((v) => kept.get(`rvb-${report.year}, ${figure}, DE, ${v}, ${year}`)?.value));
    compared += 1;
    if (!both.includes(share(printed).value)) clashes.push(`rvb-${report.year}, page ${page}: ${printed}% in ${year} is neither the rate nor the level of the tables`);
  }

  /** Employees at the start and at the end, West and East apart; Germany is our sum. */
  function readJobs(find, put) {
    const WORDS = { low: "niedrigerer", middle: "mittlerer", high: "höherer" }, START = "text, about; start, the same in every variant", END = "text, about; for every variant of pay";
    const [{ page, parts: [startWest, startYear, , restWest, startEast, endYear, restEast] }] = says(/rund (\d\d,\d) Mio\. Beschäftigten in den alten Ländern im Basisjahr (20\d\d)(.*?)bis zum Jahr 20\d\d (.*?) In den neuen Ländern beträgt die Zahl der Beschäftigten im Basisjahr 20\d\d rund (\d,\d) Mio\. Personen\. Bis zum Jahr (20\d\d) (.*?) Zur Begrenzung/);
    const million = (printed) => numberOf(printed, 1000), levels = new Map([["start", [million(startWest), million(startEast)]]]);
    for (const [work, word] of Object.entries(WORDS)) {
      const ends = [[startWest, restWest], [startEast, restEast]].map(([start, rest]) => {
        const hit = new RegExp(`${word} Beschäftigungsentwicklung um rund (\\d,\\d) Mio\\. auf rund (\\d+,\\d) Mio\\. (abnimmt|zunimmt|ansteigt)`).exec(rest);
        if (!hit) return undefined; // The report of 2014 says "nearly unchanged" for the West in the high variant.
        const change = million(hit[2]).value - million(start).value, wrongWord = (change < 0) !== (hit[3] === "abnimmt");
        if (Math.abs(Math.abs(change) - million(hit[1]).value) > 101) clashes.push(`rvb-${report.year}, page ${page}: ${start} and ${hit[1]} do not give ${hit[2]}`);
        return { ...million(hit[2]), wrongWord };
      });
      levels.set(work, ends);
    }
    const save = (variant, year, [w, e], note) => {
      const slip = w?.wrongWord ? "; the text says this is a rise, but it is below the start" : "";
      if (w) put("employees_level_region", "DE-W", variant, year, w, page, note + slip);
      if (e) put("employees_level_region", "DE-E", variant, year, e, page, note);
      if (w && e) put("employees_level", "DE", variant, year, sum(w, e), page, `text, sum of West ${w.value / 1000} and East ${e.value / 1000} million, both rounded; ${note.split("; ")[1]}`);
    };
    save(MIDDLE, startYear, levels.get("start"), START);
    for (const work of DEGREES) save(`pay-middle/work-${work}`, endYear, levels.get(work), END);
  }
}

// ---------------------------------------------------------------- writing

const cell = (value) => (/[",]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value));
const csv = (columns, rows) => `${[columns, ...rows.map((r) => columns.map((column) => cell(r[column])))].map((line) => line.join(",")).join("\n")}\n`;
const names = new Map(globSync("names*.csv", { cwd: HOME }).sort().flatMap((file) => readFileSync(join(HOME, file), "utf8").trim().split("\n").slice(1).map((line) => {
  const [figure, unit, min, max] = line.split(",");
  return [figure, { unit, min: Number(min), max: Number(max) }];
})));

for (const report of REPORTS) {
  const text = new Map((await pages(report.url)).map((p) => [p.page, p.text.replace(/\s+/g, " ")]));
  if (!text.get(1).includes(`Drucksache ${report.paper} 18. Wahlperiode ${report.published.split("-").reverse().join(".")}`)) throw new Error(`rvb-${report.year}: another paper or date`);
  if (![...text.values()].some((t) => t.includes(`vom ${report.assumptions.replace("October", "Oktober").replace(" ", ". ")}`))) throw new Error(`rvb-${report.year}: another date of the assumptions`);
  for (const table of TABLES) readTable(report, table, text);
  readText(report, text);
}
for (const key of KNOWN.keys()) if (!explained.has(key)) clashes.push(`${key}: no contradiction any more`);

const figures = [], left = [];
for (const entry of kept.values()) {
  const name = names.get(entry.figure);
  if (!name) clashes.push(`${entry.figure} is in no names file`);
  else if (entry.value < name.min || entry.value > name.max) left.push(`${entry.doc}, ${entry.figure}, ${entry.about}: ${entry.value}`);
  else figures.push({ ...entry, unit: name.unit });
}
if (clashes.length > 0) {
  console.error(`Nothing written, ${clashes.length} problems:\n${clashes.join("\n")}`);
  process.exit(1);
}
const documents = REPORTS.map((r) => ({
  doc: `rvb-${r.year}`, title: `Rentenversicherungsbericht ${r.year}, Bundestag paper ${r.paper}; economic assumptions of ${r.assumptions}${r.extra}`, published: r.published, entered: ENTERED,
  url: r.url, mark: "as published then", read_by: "Claude Opus 5.6 (script)", checked_by: "second reader 2026-12-25",
}));
writeFileSync(join(HOME, `documents/${GROUP}.csv`), csv(["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"], documents));
writeFileSync(join(HOME, `figures/${GROUP}.csv`), csv(["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"], figures));
console.log(`${documents.length} documents, ${figures.length} figures, ${compared} numbers printed twice and compared`);
if (left.length > 0) console.log(`left out, outside the limits in names.csv:\n  ${left.join("\n  ")}`);
