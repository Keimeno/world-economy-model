// Reads the pension reports of the German government of 2009 to 2012 and writes documents and figures of the group rvb-2009-2012.
//   node data/facts/de-pensions/extract/rvb-2009-2012.mjs && node data/facts/de-pensions/extract/rvb-2009-2012.check.mjs
// The plain text of these PDFs runs the columns of a table into each other. So every word is read with its place on the page (PDFKit, macOS only,
// like tools/source.mjs). What a report prints twice is compared here, sums and rises in the second script. If anything does not fit, nothing is written.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";

const HOME = join(import.meta.dirname, ".."), KEPT = join(HOME, "../../raw/sources"), GROUP = "rvb-2009-2012";
const ENTERED = "2026-12-25", CHECKED = "second reader 2026-12-25";
const PAPERS = "https://dserver.bundestag.de/btd/17/", READER = "Claude Opus 5.6 (script)", TYPED = `${READER}, annex table 14 typed from the picture`;
const COMMON = {
  accounts: "B 1", west: "B 2", east: "B 3", rates: "B 7", level: "B 8", totals: "B 9", federal: "B 10", pay: "B 12", insured: "B 13", eastValue: "C 1",
};
const LATER = { ...COMMON, converging: "B 14", values: "B 15", ageing: "B 18" };
const REPORTS = [
  { year: 2009, paper: "17/52", url: `${PAPERS}000/1700052.pdf`, reader: READER, numbers: { ...COMMON, values: "B 14", ageing: "B 17" } },
  { year: 2010, paper: "17/3900", url: `${PAPERS}039/1703900.pdf`, reader: READER, numbers: LATER },
  { year: 2011, paper: "17/7770", url: `${PAPERS}077/1707770.pdf`, reader: TYPED, numbers: LATER },
  { year: 2012, paper: "17/11740", url: `${PAPERS}117/1711740.pdf`, reader: TYPED, numbers: LATER },
];
const RV = "in der allgemeinen Rentenversicherung";
const TITLES = {
  accounts: `Die Entwicklung der Einnahmen, der Ausgaben, des Vermögens und des erforderlichen Beitragssatzes ${RV} von`,
  west: `Die Entwicklung der Einnahmen und der Ausgaben ${RV} in den alten Ländern von`,
  east: `Die Entwicklung der Einnahmen und der Ausgaben ${RV} in den neuen Ländern von`,
  rates: `Erforderliche Beitragssätze in Prozentpunkten ${RV} von`,
  level: "Versorgungsniveau im Alter für den Rentenzugang aus GRV-Rente und geförderter",
  totals: `Einnahmen, Ausgaben und Nachhaltigkeitsrücklage ${RV} von`,
  federal: "Die Entwicklung des Saldos aus Einnahmen und Ausgaben und des allgemeinen und zusätzlichen Bundeszuschusses",
  pay: "Veränderung der Bruttolöhne und -gehälter je Arbeitnehmer, der Zahl der Arbeitnehmer und der Zahl der Arbeitslosen von",
  insured: "Veränderung der beitragspflichtigen Entgelte und der Zahl der Arbeitnehmer (ohne Beamte) in den alten und den neuen Bundesländern von",
  converging: "Beitragssatz und Nachhaltigkeitsrücklage bei Variation des Lohnangleichungsprozesses von",
  values: "Die Durchschnittsentgelte der Versicherten, die aktuellen Rentenwerte und die Beitragsbemessungsgrenzen",
  ageing: "Entwicklung des Nachhaltigkeitsfaktors von",
  eastValue: "Die mittelfristige Entwicklung der Angleichung des aktuellen Rentenwertes in den neuen Ländern an den in den alten Ländern",
  annex: "Die Einnahmen und die Ausgaben in der Gesetzlichen Rentenversicherung nach Versicherungszweigen ab",
};

// The lines of the accounts in the order of print: name of the figure, words the line begins with.
const ACCOUNTS = [
  ["contribution_rate", "Erforderlicher Beitragssatz"],
  ["income_contributions", "Beitragseinnahmen insgesamt"], ["income_federal", "Allgemeiner und zusätzliche Bundeszuschüsse"],
  ["income_other_refunds", "Erstattung aus öffentlichen Mitteln"], ["income_from_miners", "Erstattung in Wanderversicherung von KnRV"],
  ["income_interest", "Vermögenserträge"], ["income_other", "sonstige Einnahmen"], ["income_total", "Einnahmen insgesamt"],
  ["spending_pensions", "Rentenausgaben"], ["spending_health", "Zuschüsse zur Krankenversicherung der Rentner"], ["spending_rehab", "Leistungen zur Teilhabe"],
  ["spending_to_miners", "Erstattung in Wanderversicherung an KnRV"], ["spending_miners_balance", "Wanderungsausgleich"], ["spending_klg", "KLG-Leistungen"],
  ["spending_refunds", "Beitragserstattungen"], ["spending_admin", "Verwaltungs-"], ["spending_other", "sonstige Ausgaben"],
  ["spending_total", "Ausgaben insgesamt"], ["balance", "Einnahmen - Ausgaben"],
];
const RESERVE = [
  ["reserve", "Nachhaltigkeitsrücklage zum Jahresende"], ["reserve_change", "Änderung gegenüber Vorjahr"],
  ["month_own_spending", "Eine Monatsausgabe"], ["reserve_months", "Nachhaltigkeitsrücklage in Monatsausgaben"],
];
const REGION = [
  // The words for insured employees stand above and below their numbers, so that line has no label.
  ["insured_pay_growth", "Entwicklung der beitragspflichtigen Entgelte"], ["insured_employees_growth", ""],
  ["unemployed", "Anzahl der Arbeitslosen"], ["contribution_rate", "Beitragssatz in %"], ["pension_increase", "Anpassungssatz zum 1.7."],
  ["health_subsidy_rate", "KVdR-Zuschuss in %"], ...ACCOUNTS.slice(1),
];
const CLOSED_INCOME = [
  ["income_contributions", "Beiträge"], ["income_federal", "Bundeszuschuss"], ["income_other_refunds", "aus öffentlichen Mitteln"],
  ["income_from_miners", "von der KnRV"], ["income_interest", "Vermögenserträge"], ["income_other", "sonstige Einnahmen"],
  ["income_total", "Einnahmen insgesamt"],
];
const CLOSED_SPENDING = [
  ["spending_pensions", "Renten"], ["spending_to_miners", "an die KnRV"], ["spending_rehab", "und zusätzliche Leistungen"],
  ["spending_health", "der Rentner"], ["spending_care", "der Rentner"], ["spending_klg", "KLG-Leistungen"], ["spending_refunds", "Beitragserstattungen"],
  ["spending_miners_balance", "KnRV § 223"], ["spending_admin", "Verfahrenskosten"], ["spending_other", "sonstige Ausgaben"],
  ["spending_total", "Ausgaben insgesamt"], ["balance", "Ausgaben"], ["reserve", "Nachhaltigkeitsrücklage"],
];

const DEGREES = ["low", "middle", "high"], MIDDLE = "pay-middle/work-middle";
const NINE = DEGREES.flatMap((pay) => DEGREES.map((work) => `pay-${pay}/work-${work}`));
const german = (text) => Number(text.replace(/[ .+]/g, "").replace(",", "."));
const percent = (x) => Number((x / 100).toFixed(6)), billion = (x) => Math.round(x * 1000), july = (year) => `${year}-07-01`;
const problems = [];
let compared = 0;
/** Two printed numbers that have to agree. */
function agree(what, a, b, tolerance = 0) {
  compared += 1;
  if (!(Math.abs(a - b) <= tolerance + 1e-9)) problems.push(`${what}: ${a} and ${b}`);
}

// ---------------------------------------------------------------- reading a page

/** The words of some pages: text, left and right edge, height of the line. */
function wordsOf(url, numbers) {
  const script = `ObjC.import("PDFKit");
    function run([file, numbers]) {
      const pdf = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(file));
      const words = (page) => [...page.string.js.matchAll(/\\S+/g)].map((m) => {
        const box = page.selectionForRange($.NSMakeRange(m.index, m[0].length)).boundsForPage(page);
        return { t: m[0], x0: box.origin.x, x1: box.origin.x + box.size.width, y: box.origin.y + box.size.height / 2 };
      });
      return JSON.stringify(numbers.split(",").map((n) => [Number(n), words(pdf.pageAtIndex(n - 1))]));
    }`;
  const file = join(KEPT, `${createHash("sha256").update(url).digest("hex").slice(0, 16)}.pdf`);
  const quiet = { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] };
  return new Map(JSON.parse(execFileSync("osascript", ["-l", "JavaScript", "-e", script, file, numbers.join()], quiet)));
}

/** Words of about the same height form a line, from the top of the page to its bottom, each from left to right. */
function linesOf(words) {
  const lines = [];
  for (const word of words) {
    const line = lines.find((l) => Math.abs(l.y - word.y) < 3);
    if (line) line.words.push(word);
    else lines.push({ y: word.y, words: [word] });
  }
  for (const line of lines) line.words.sort((a, b) => a.x0 - b.x0);
  return lines.sort((a, b) => b.y - a.y);
}

/** Where a label such as "Übersicht B 12" stands alone, so not in the middle of a sentence. */
function labelsOf(lines) {
  return lines.flatMap(({ y, words }) => words.flatMap((w, i) => {
    const [part, number, next] = words.slice(i + 1), before = words[i - 1];
    const alone = w.t === "Übersicht" && number && !(before && w.x0 - before.x1 < 8) && !(next && next.x0 - number.x1 < 8);
    return alone ? [{ y, name: `${part.t} ${number.t}` }] : [];
  }));
}

/** "180 246" is one number, "- 143" is minus 143, and a dash alone means that nothing is printed. */
function numbersIn(words) {
  const cells = [];
  for (const w of words) {
    const last = cells.at(-1), near = last && w.x0 - last.x1 < 5;
    if (near && (/^[-+]$/.test(last.t) || /^\d{3}$/.test(w.t))) Object.assign(last, { t: last.t + w.t, x1: w.x1 });
    else cells.push({ ...w });
  }
  return cells.map(({ t, x0, x1 }) => ({ value: t === "-" ? null : german(t) + 0, middle: (x0 + x1) / 2 }));
}

/** A table with one line per item and one column per year: finds the wanted lines in their order. Result: figure -> { year: value }. */
function byItem(table, wanted, columns = 5) {
  const years = table.lines.find((l) => l.words.length >= columns && l.words.every((w) => /^20\d\d$/.test(w.t))).words.slice(0, columns);
  const edge = years[0].x0 - 12, half = (years[1].x0 - years[0].x0) / 2;
  const plain = (text) => text.replace(/ /g, "").toLowerCase().replace("erstattungen", "erstattung");
  const labelOf = ({ words }) => plain(words.filter((w) => w.x0 < edge).map((w) => w.t).join(""));
  const labels = table.lines.map((l) => (l.words.some((w) => w.x0 >= edge) ? labelOf(l) : undefined));
  let from = 0;
  return new Map(wanted.map(([figure, label]) => {
    const at = labels.findIndex((text, i) => i >= from && text?.startsWith(plain(label)));
    if (at < 0) throw new Error(`${table.name}: no line "${label}"`);
    from = at + 1;
    const cells = numbersIn(table.lines[at].words.filter((w) => w.x0 >= edge));
    return [figure, Object.fromEntries(years.map((year) => {
      const hits = cells.filter((c) => Math.abs(c.middle - (year.x0 + year.x1) / 2) < half);
      if (hits.length !== 1) throw new Error(`${table.name}: "${label}" has ${hits.length} numbers for ${year.t}`);
      return [year.t, hits[0].value];
    }))];
  }));
}

/** A table with one line per year: exactly `count` numbers in each, and the words of the header in the given order. Result: year -> numbers. */
function byYear(table, years, count, ...headers) {
  const rows = years.map((year) => table.lines.find((l) => l.words[0].t.replace(/^01\.07\./, "") === String(year)));
  if (rows.includes(undefined)) throw new Error(`${table.name}: a year is missing`);
  // On a page with two columns of text, sentences can follow on the right.
  const numbers = rows.map(({ words }) => words.slice(1, words.findIndex((w, i) => i > 0 && !/^[-+]?[\d.,]*$/.test(w.t)) >>> 0));
  const title = table.lines.findLastIndex((l) => l.y > rows[0].y && /von 20\d\d bis 20\d\d/.test(l.words.map((w) => w.t).join(" ")));
  checkHeader(table, table.lines.slice(title + 1, table.lines.indexOf(rows[0])), Math.max(...numbers[0].map((w) => w.x1)) + 40, headers);
  return new Map(years.map((year, i) => {
    const values = numbersIn(numbers[i]).map((c) => c.value);
    if (values.length !== count || values.includes(null)) throw new Error(`${table.name}: ${year} has ${values.length} numbers instead of ${count}`);
    return [year, values];
  }));
}

/** It is easy to swap columns, so some words of the header have to stand in the expected order, on one line or in the header as a whole. */
function checkHeader(table, lines, right, headers) {
  const parts = [...lines.map((l) => l.words), lines.flatMap((l) => l.words)];
  for (const wanted of headers) {
    const some = (words) => words.filter((w) => w.x0 < right && wanted.split(" ").includes(w.t)).sort((a, b) => a.x0 - b.x0);
    const read = parts.map((words) => some(words).map((w) => w.t).join(" "));
    if (!read.includes(wanted)) throw new Error(`${table.name}: the header reads "${read.at(-1)}", not "${wanted}"`);
  }
}

// ---------------------------------------------------------------- one report

/** What the functions below need from one report: its tables by name, its sentences, its years, and a place for the figures. */
async function openReport({ year, url, numbers }) {
  const doc = `rvb-${year}`, rows = [], texts = (await pages(url)).map((p) => ({ page: p.page, text: p.text.replace(/\s+/g, " ") }));
  const pagesOf = (title) => texts.filter((p) => p.page > 7 && p.text.includes(title)).map((p) => p.page); // the list of tables ends on page 6
  const places = Object.fromEntries(Object.keys(numbers).map((key) => [key, pagesOf(TITLES[key])[0]])), annex = pagesOf(TITLES.annex);
  const words = wordsOf(url, [...new Set([...Object.values(places), ...annex])]), span = (count) => Array.from({ length: count }, (_, i) => year + i);
  return {
    doc, year, texts, rows, five: span(5), fifteen: span(15),
    has: (key) => key in numbers,
    annex: annex.map((page) => ({ name: `${doc} annex table 14`, page, lines: linesOf(words.get(page)) })),
    table(key) {
      const page = places[key], lines = linesOf(words.get(page)), labels = labelsOf(lines), label = labels.find((l) => l.name === numbers[key]);
      if (!label) throw new Error(`${doc}: table ${numbers[key]} is not on page ${page}`);
      const end = Math.max(0, ...labels.map((l) => l.y).filter((y) => y < label.y));
      return { name: `${doc} table ${numbers[key]}`, note: `table ${numbers[key]}`, page, lines: lines.filter((l) => l.y < label.y && l.y > end) };
    },
    /** First place in the report itself, before the opinion of the Sozialbeirat, where the pattern stands. */
    say(pattern, needed = true) {
      for (const { page, text } of texts.filter((p) => p.page > 6 && p.page < 42)) {
        const hit = pattern.exec(text);
        if (hit) return { page, hit };
      }
      if (needed) throw new Error(`${doc}: not found: ${pattern}`);
      return undefined;
    },
    add: (figure, place, variant, about, value, { page }, note) => rows.push({ doc, figure, place, variant, about: String(about), value, page, note }),
  };
}

/** Medium term, whole country, every item (B 1). West and East (B 2, B 3) serve as a check and give the yearly rises and the health share. */
function readAccounts(r) {
  const table = r.table("accounts"), whole = byItem(table, [...ACCOUNTS, ...RESERVE]), accounts = { DE: whole };
  for (const [place, key] of [["DE-W", "west"], ["DE-E", "east"]]) {
    const part = r.table(key);
    accounts[place] = byItem(part, REGION);
    for (const y of r.five) for (const [figure, about] of [["pension_increase", july(y)], ["health_subsidy_rate", y]])
      r.add(figure, place, MIDDLE, about, percent(accounts[place].get(figure)[y]), part, part.note);
  }
  for (const [figure, values] of whole) for (const y of r.five) {
    const note = y === r.year ? `${table.note}, estimate for the running year` : table.note;
    if (figure !== "contribution_rate") r.add(figure, "DE", MIDDLE, y, values[y], table, note);
    if (!/^(income|spending)_|^balance/.test(figure)) continue;
    agree(`${r.doc} ${figure} ${y}, West and East against the whole`, accounts["DE-W"].get(figure)[y] + accounts["DE-E"].get(figure)[y], values[y], 2);
  }
  return accounts;
}

/** Contribution rate for nine variants (B 7): three columns of pay, within each three of work. Gives the rates of the middle variant. */
function readRates(r, accounts) {
  checkLegend(r, "rates", " =");
  const table = r.table("rates"), rates = byYear(table, r.fifteen, 9, "untere mittlere obere", "1 2 3 1 2 3 1 2 3");
  for (const [y, values] of rates) {
    for (const [i, variant] of NINE.entries()) r.add("contribution_rate", "DE", variant, y, percent(values[i]), table, table.note);
    if (y < r.year + 5) for (const part of Object.values(accounts)) agree(`${r.doc} contribution rate ${y}`, part.get("contribution_rate")[y], values[4]);
  }
  return new Map([...rates].map(([y, values]) => [y, values[4]]));
}

/** The variants of work are numbered: 1 is lower, 2 middle, 3 higher employment. */
function checkLegend(r, key, sign) {
  const { page } = r.table(key), { text } = r.texts.find((p) => p.page === page);
  for (const [i, word] of ["niedrigere", "mittlere", "höhere"].entries())
    if (!text.includes(`${i + 1}${sign} ${word} Beschäftigungsentwicklung`)) throw new Error(`${r.doc}: the legend on page ${page} is not as expected`);
}

/** Pension level before tax (B 8), printed for the middle variant only. Years before the report are results. Gives the standard pension for a check. */
function readLevel(r, rates) {
  const years = Array.from({ length: r.year + 15 - 2008 }, (_, i) => 2008 + i), table = r.table("level"), levels = byYear(table, years, 6, "1 2 3 4 5 6");
  for (const [y, [rate, , level]] of levels) {
    if (y < r.year) r.add("contribution_rate", "DE", "actual", y, percent(rate), table, table.note);
    else agree(`${r.doc} contribution rate ${y}, B 8`, rate, rates.get(y));
    r.add("level_before_tax", "DE", y < r.year ? "actual" : MIDDLE, y, percent(level), table, table.note);
  }
  const step = "([\\d,]+) Prozent im Jahr (\\d{4})", sentence = `Sicherungsniveau vor Steuern sinkt von ${step} auf ${step} und weiter auf ${step}`;
  const { hit } = r.say(new RegExp(sentence));
  for (const i of [1, 3, 5]) agree(`${r.doc} level ${hit[i + 1]}, text and table`, german(hit[i]), levels.get(Number(hit[i + 1]))[2]);
  return new Map([...levels].map(([y, values]) => [y, values[1]]));
}

/** Totals and reserve for three variants of work (B 9), in billions with one decimal. Where B 1 is exact, it goes first. */
function readTotals(r, accounts) {
  checkLegend(r, "totals", ":");
  const table = r.table("totals"), totals = byYear(table, r.fifteen, 9, "1 2 3", "E A N E A N E A N");
  for (const [y, values] of totals) for (const [k, printed] of values.entries()) {
    const work = DEGREES[Math.floor(k / 3)], figure = ["income_total", "spending_total", "reserve"][k % 3];
    if (work === "middle" && y < r.year + 5) agree(`${r.doc} ${figure} ${y}, B 9 and B 1`, billion(printed), accounts.DE.get(figure)[y], 50);
    else r.add(figure, "DE", `pay-middle/work-${work}`, y, billion(printed), table, `${table.note}, printed in billions`);
  }
  return totals;
}

/** Balance and federal money for West, East and the whole country (B 10), also in billions with one decimal. */
function readFederalMoney(r, accounts, totals) {
  const table = r.table("federal"), money = byYear(table, r.fifteen, 7, "weniger zusätzlicher", "alte neue alte neue Betrag %"), exact = (y) => y < r.year + 5;
  for (const [y, values] of money) {
    for (const [k, printed] of values.slice(0, 6).entries()) {
      const place = ["DE-W", "DE-E", "DE"][k % 3], figure = k < 3 ? "balance" : "income_federal";
      if (exact(y)) agree(`${r.doc} ${figure} ${place} ${y}, B 10 and B 1 to B 3`, billion(printed), accounts[place].get(figure)[y], 50);
      if (place === "DE" && exact(y)) continue;
      r.add(k < 3 || place === "DE" ? figure : "income_federal_region", place, MIDDLE, y, billion(printed), table, `${table.note}, printed in billions`);
    }
    agree(`${r.doc} federal share of spending ${y}`, values[6], (100 * values[5]) / totals.get(y)[4], 0.1);
  }
  const shares = [...money.values()].map((values) => values[6]);
  const { hit } = r.say(/Anteil der Bundeszuschüsse an den Gesamtausgaben[^,]* zwischen ([\d,]+) Prozent und ([\d,]+) Prozent/);
  agree(`${r.doc} lowest federal share, text and table`, german(hit[1]), Math.min(...shares));
  agree(`${r.doc} highest federal share, text and table`, german(hit[2]), Math.max(...shares));
}

/** Pay, employees and unemployed for the whole country (B 12), insured pay and insured employees in West and East (B 13). */
function readAssumptions(r, accounts) {
  const table = r.table("pay"), second = r.table("insured"), west = accounts["DE-W"], east = accounts["DE-E"];
  for (const [y, [pay, employees, unemployed]] of byYear(table, r.five, 3, "Bruttolöhne Arbeitslosen")) {
    r.add("pay_growth", "DE", MIDDLE, y, percent(pay), table, table.note);
    r.add("employees_growth", "DE", MIDDLE, y, percent(employees), table, table.note);
    r.add("unemployed", "DE", MIDDLE, y, unemployed, table, table.note);
    agree(`${r.doc} unemployed ${y}, West and East against the whole`, west.get("unemployed")[y] + east.get("unemployed")[y], unemployed, 1);
  }
  for (const [y, values] of byYear(second, r.five, 4, "Beitragspflichtigen (ohne", "alte neue alte neue")) for (const [k, printed] of values.entries()) {
    const place = k % 2 ? "DE-E" : "DE-W", figure = k < 2 ? "insured_pay_growth" : "insured_employees_growth";
    r.add(figure, place, MIDDLE, y, percent(printed), second, second.note);
    agree(`${r.doc} ${figure} ${place} ${y}`, accounts[place].get(figure)[y], printed);
  }
}

/** Average pay, pension value and income limit in the West (B 14 or B 15), pension value in the East (C 1). Values up to the July of the report are results. */
function readValues(r, standardPension) {
  const table = r.table("values"), units = "Betrag/Jahr Betrag/Jahr Betrag/Jahr Betrag/Monat", both = r.table("eastValue");
  const paths = byYear(table, r.fifteen, 4, "Bruttojahresarbeitsentgelte Rentenwerte grenzen", units);
  for (const [y, [average, value, ceiling, month]] of paths) {
    r.add("average_pay", "DE-W", MIDDLE, y, average, table, table.note);
    r.add("pension_value", "DE-W", MIDDLE, july(y), value, table, table.note);
    r.add("ceiling", "DE-W", MIDDLE, y, ceiling, table, table.note);
    agree(`${r.doc} income limit ${y}, month and year`, 12 * month, ceiling);
    agree(`${r.doc} standard pension ${y}, 45 points`, standardPension.get(y), 45 * value, 0.5);
  }
  for (const [y, [west, east, share]] of byYear(both, [r.year - 1, ...r.five], 3, "Alte Neue")) {
    if (y <= r.year) for (const [place, value] of [["DE-W", west], ["DE-E", east]]) r.add("pension_value", place, "actual", july(y), value, both, both.note);
    if (y >= r.year) r.add("pension_value", "DE-E", MIDDLE, july(y), east, both, both.note);
    if (y >= r.year) agree(`${r.doc} pension value West ${y}, C 1`, west, paths.get(y)[1]);
    agree(`${r.doc} eastern value as a share ${y}`, share, (100 * east) / west, 0.06);
  }
}

/** Ageing factor and what it is made of (B 17 or B 18). */
function readAgeing(r) {
  const table = r.table("ageing");
  for (const [y, [contributors, pensioners, ratio, factor]] of byYear(table, r.fifteen, 4, "Beitragszahler Rentner Rentnerquotient keitsfaktor")) {
    r.add("equivalent_contributors", "DE", MIDDLE, y, contributors, table, table.note);
    r.add("equivalent_pensioners", "DE", MIDDLE, y, pensioners, table, table.note);
    r.add("pensioners_per_contributor", "DE", MIDDLE, y, ratio, table, table.note);
    r.add("ageing_factor", "DE", MIDDLE, july(y), factor, table, table.note);
  }
}

/** Reserve in months for all 15 years (B 14, not in the report of 2009). Only the main case, in which eastern pay catches up by 2030. */
function readReserveMonths(r, accounts, rates, totals) {
  if (!r.has("converging")) return;
  const table = r.table("converging"), order = ["mit keine", "Beitragssatz Nachhaltigkeitsrücklage Beitragssatz Nachhaltigkeitsrücklage"];
  for (const [y, [rate, reserve, months]] of byYear(table, r.fifteen, 6, ...order)) {
    agree(`${r.doc} contribution rate ${y}, B 14`, rate, rates.get(y));
    agree(`${r.doc} reserve ${y}, B 14`, reserve, totals.get(y)[5]);
    if (y < r.year + 5) agree(`${r.doc} reserve in months ${y}, B 14`, months, accounts.DE.get("reserve_months")[y]);
    else r.add("reserve_months", "DE", MIDDLE, y, months, table, `${table.note}, eastern pay catches up by 2030`);
  }
}

/** The last three closed years of the general pension insurance (annex table 14). In the reports of 2011 and 2012 the table is a picture, so it was typed. */
function readClosedYears(r) {
  const [income, spending] = r.annex, items = income ? [...closedItems(income, CLOSED_INCOME), ...closedItems(spending, CLOSED_SPENDING)] : typedItems(r.doc);
  const note = income ? "annex table 14" : "annex table 14, a picture: typed";
  for (const { figure, page, values } of items) for (const [y, value] of values) r.add(figure, "DE", "actual", y, value, { page }, note);
  for (const i of [0, 1, 2]) for (const kind of ["income", "spending"]) {
    const parts = items.filter((x) => x.figure.startsWith(kind)).map((x) => x.values[i]), [y, total] = parts.at(-1);
    agree(`${r.doc} ${kind} ${y}, items against the total`, parts.slice(0, -1).reduce((sum, [, value]) => sum + value, 0), total, 2);
  }
}
const closedItems = (table, wanted) => [...byItem(table, wanted, 3)].map(([figure, values]) => ({ figure, page: table.page, values: Object.entries(values) }));
function typedItems(doc) {
  const lines = readFileSync(join(import.meta.dirname, `${GROUP}.typed.csv`), "utf8").trim().split("\n").map((l) => l.split(","));
  return lines.filter((l) => l[0] === doc).map(([, page, first, figure, ...values]) =>
    ({ figure, page, values: values.map((v, i) => [String(Number(first) + i), Number(v)]) }));
}

// ---------------------------------------------------------------- figures that stand in sentences only

function readPeople({ add, say }) {
  const life = say(/bis zum Jahr (\d{4}) um .{0,12}Jahre ansteigen und dann etwa ([\d,]+) Jahre \(Frauen\) bzw\. ([\d,]+) Jahre \(Männer\)/);
  add("life_expectancy_65_women", "DE", MIDDLE, life.hit[1], german(life.hit[2]), life, "text, for every variant");
  add("life_expectancy_65_men", "DE", MIDDLE, life.hit[1], german(life.hit[3]), life, "text, for every variant");
  const moving = say(/Nettozuwanderung[^.]{0,20} bis zum Jahr (\d{4}) auf (\d{3} \d{3}) Personen/);
  add("net_migration_assumed", "DE", MIDDLE, moving.hit[1], german(moving.hit[2]), moving, "text, rises to this number by then; for every variant");
}

/** Pay in the West after the medium term: the years the text names, and every year in which the rate stays constant. The even rise in between is left out. */
function readWesternPay({ year, add, say }) {
  const first = say(/im Jahr (\d{4}) eine Zuwachsrate von ([\d,]+) Prozent angenommen/), second = say(/Ausgehend von ([\d,]+) Prozent im Jahr (\d{4})/, false);
  const flat = say(/(\d{4}) gleichmäßig auf ([\d,]+) Prozent an und bleibt danach/), named = [[first.hit[1], first.hit[2], first]];
  if (second) named.push([second.hit[2], second.hit[1], second]);
  for (let y = Number(flat.hit[1]); y < year + 15; y += 1) named.push([y, flat.hit[2], flat]);
  const start = say(/mittleren Variante ab (\d{4}) um einen Prozentpunkt vermindert/).hit[1], other = say(/wird ab (\d{4}) in der unteren Variante/).hit[1];
  const doubt = other === start ? "" : ` (the note under table B 7 says ${other})`;
  for (const [y, rate, source] of named) for (const [degree, more, side] of [["low", -1, "below"], ["middle", 0], ["high", 1, "above"]]) {
    const note = side ? `text: 1 point ${side} the middle variant from ${start} on${doubt}` : "text";
    add("pay_growth", "DE-W", `pay-${degree}/work-middle`, y, percent(german(rate) + more), source, `${note}; for every variant of work`);
  }
  agree(`rvb-${year} first year after the medium term`, Number(first.hit[1]), year + 5);
}

/** What sets the low and the high variants apart in the medium term: one point of pay and half a point of employees a year. */
function readSteps(r) {
  const { year, add, say } = r, table = r.table("pay"), pay = say(/mittleren Variante ab (\d{4}) um einen Prozentpunkt vermindert/);
  const other = say(/wird ab (\d{4}) in der unteren Variante/).hit[1], doubt = other === pay.hit[1] ? "" : ` (the note under table B 7 starts in ${other})`;
  agree(`rvb-${year} first year of the variants of pay`, Number(pay.hit[1]), year + 1);
  for (const [y, [middle]] of byYear(table, r.five.slice(1), 3)) for (const [degree, more, word] of [["low", -1, "minus"], ["high", 1, "plus"]])
    add("pay_growth", "DE", `pay-${degree}/work-middle`, y, percent(middle + more), pay,
      `our sum: ${table.note} ${word} 1 point, as the text says${doubt}; for every variant of work`);
  const since = "obere Variante ergibt sich (?:im Zeitraum von|bis Ende des Zeitraums von|vom Jahr) (\\d{4})";
  const work = say(new RegExp(`${since}.{0,120}mittleren Variante um ([\\d,]+) Prozentpunkte`));
  const end = say(/(Ab|Nach) (\d{4}) wird die Spreizung bis (\d{4}) auf Null abgeschmolzen/), [, word, from, to] = end.hit;
  const note = `text; low and high variant from ${work.hit[1]} on, shrinking to nothing ${word === "Ab" ? "from" : "after"} ${from} until ${to}`;
  add("employees_growth_step", "DE", MIDDLE, work.hit[1], percent(german(work.hit[2])), work, note);
  agree(`rvb-${year} first year of the variants of work`, Number(work.hit[1]), year + 1);
  agree(`rvb-${year} last year of the variants of work`, Number(to), year + 14);
}

/** The same as one yearly average: the middle variant in the West, all three in the East. */
function readAveragePay({ year, add, say }) {
  const rate = "([\\d,]+) Prozent", three = `${rate} \\(untere Variante\\), ${rate} \\(mittlere Variante\\) bzw\\. ${rate} \\(obere Variante\\)`;
  const west = say(/mittleren Variante von (\d{4}) bis (\d{4}) in Höhe von ([\d,]+) (?:%|Prozent) in den alten Ländern/);
  const east = say(new RegExp(`Zeitraum von (\\d{4}) bis (\\d{4}) für die neuen Länder zu jährlichen Lohnzuwachsraten von durchschnittlich ${three}`));
  const average = ({ hit }) => `average of ${hit[1]} to ${hit[2]}`, note = `text, ${average(east)}, eastern pay catches up by 2030; for every variant of work`;
  add("pay_growth_average", "DE-W", MIDDLE, west.hit[2], percent(german(west.hit[3])), west, `note under table B 7, ${average(west)}`);
  for (const [i, degree] of DEGREES.entries())
    add("pay_growth_average", "DE-E", `pay-${degree}/work-middle`, east.hit[2], percent(german(east.hit[3 + i])), east, note);
  for (const { hit } of [west, east]) {
    agree(`rvb-${year} first year of the average`, Number(hit[1]), year + 5);
    agree(`rvb-${year} last year of the average`, Number(hit[2]), year + 14);
  }
}

/** Employees at the start and at the end. Printed for West and East; the whole country is their sum. */
function readEmployees({ year, add, say }) {
  const west = say(/ausgehend von rund ([\d,]+) Millionen Beschäftigten in den alten Ländern im Basisjahr (\d{4})/);
  const east = say(/Basisjahr (\d{4}) rund ([\d,]+) Millionen Personen/), start = { "DE-W": german(west.hit[1]), "DE-E": german(east.hit[2]) };
  const thousand = (millions) => Math.round(millions * 1000), same = "start, the same in every variant";
  const sum = (w, e) => `text, sum of West ${w} and East ${e} million`;
  add("employees_level_region", "DE-W", MIDDLE, west.hit[2], thousand(start["DE-W"]), west, `text, ${same}`);
  add("employees_level_region", "DE-E", MIDDLE, east.hit[1], thousand(start["DE-E"]), east, `text, ${same}`);
  add("employees_level", "DE", MIDDLE, west.hit[2], thousand(start["DE-W"] + start["DE-E"]), west, `${sum(start["DE-W"], start["DE-E"])}; ${same}`);
  for (const [degree, word] of [["low", "niedrigerer"], ["middle", "mittlerer"], ["high", "höherer"]]) {
    const million = "(?:rund )?([\\d,]+) Millionen", end = `bei ${word} Beschäftigungsentwicklung um ${million} auf ${million} (abnimmt|zunimmt)`;
    // The report of 2010 gives no number for the East with higher employment, it says "almost unchanged".
    const found = { "DE-W": say(new RegExp(end)), "DE-E": say(new RegExp(`neuen Ländern beträgt die Zahl der Beschäftigten.*?${end}`), false) };
    for (const [place, source] of Object.entries(found).filter(([, x]) => x)) {
      const [, change, level, way] = source.hit, moved = start[place] + german(change) * (way === "abnimmt" ? -1 : 1);
      add("employees_level_region", place, `pay-middle/work-${degree}`, year + 14, thousand(german(level)), source, "text, end; for every variant of pay");
      agree(`rvb-${year} employees ${place} ${degree}, start and change against the end`, moved, german(level), 0.11);
    }
    if (!found["DE-E"]) continue;
    const [w, e] = [found["DE-W"], found["DE-E"]].map((source) => german(source.hit[2]));
    add("employees_level", "DE", `pay-middle/work-${degree}`, year + 14, thousand(w + e), found["DE-E"], `${sum(w, e)}; for every variant of pay`);
  }
}

/** Federal money by paragraph of the law and contributions for children: estimate for the running year, results for the year before. */
function readFederalParts({ year, add, say }) {
  const amount = "(?:rund |gut |knapp )?([\\d,]+) Mrd\\. Euro", running = "estimate for the running year", find = (words) => say(new RegExp(words));
  const west = find(`Für das Jahr ${year} beläuft sich der allgemeine Bundeszuschuss (?:in den alten Ländern )?auf ${amount}`);
  const [w, e] = [west, find(`Im Jahr ${year} beträgt er ${amount}`)].map((source) => german(source.hit[1]));
  add("income_federal_general", "DE", MIDDLE, year, billion(w + e), west, `text, sum of West ${w} and East ${e} billion; ${running}`);
  const parts = [
    ["income_federal_additional", MIDDLE, `Für das Jahr ${year} beträgt er ${amount}`],
    ["income_federal_raised", MIDDLE, `Diese Mittel betragen im Jahr ${year} ${amount}`],
    ["income_children", MIDDLE, `Diese Beiträge werden sich in Deutschland im Jahr ${year} auf ${amount}`],
    ["income_federal_general", "actual", `Bundeszuschuss lag im Jahre ${year - 1} mit ${amount}`],
    ["income_federal_additional", "actual", `Mehrwertsteuerpunktes entspricht, betrug ${amount}`],
    ["income_federal_raised", "actual", `Weitere ${amount} flossen der gesetzlichen Rentenversicherung durch den Erhöhungsbetrag`],
  ];
  for (const [figure, variant, words] of parts) {
    const source = find(words), closed = variant === "actual";
    add(figure, "DE", variant, closed ? year - 1 : year, billion(german(source.hit[1])), source, `text, rounded to 0.1 billion${closed ? "" : `; ${running}`}`);
  }
}

function readReserveInText({ year, add, say }) {
  const end = say(/Ende (\d{4}) betrug (?:sie|die Nachhaltigkeitsrücklage noch) [\d,]+ Mrd\. Euro (?:entsprechend |\()([\d,]+) Monatsausgaben/);
  const note = year === 2011 ? "text, also on page 20; page 17 says about 1.09, which does not fit the accounts" : "text";
  add("reserve_months", "DE", "actual", end.hit[1], german(end.hit[2]), end, note);
  const peak = say(/unteren Variante[^.]*Maximum im Jahr (\d{4}) mit [\d,]+ Mrd\. Euro \(([\d,]+) Monatsausgaben\)/, false);
  if (peak) add("reserve_months", "DE", "pay-middle/work-low", peak.hit[1], german(peak.hit[2]), peak, "text");
}

/** Cuts that were skipped and still have to be made up. Printed in percent, stored as in the law: 1 means none are left. */
function readCatchUp({ add, say }) {
  const old = "in den alten (?:Bundesl|L)ändern", young = "in den neuen (?:Bundesl|L)ändern";
  const cut = (place, variant, y, text, source) =>
    add("catch_up_factor", place, variant, july(y), Number((1 - german(text) / 100).toFixed(6)), source, `text: ${text.replace(",", ".")} percent`);
  const rate = "([\\d,]+) Prozent", path = `${rate} (\\d{4}) auf ${rate} (\\d{4}) und ${rate} (\\d{4})`;
  const plan = say(new RegExp(`Ausgleichsbedarf ${old} von ${path}, ${young} von ${path}`), false);
  if (plan) {
    for (const [i, place] of ["DE-W", "DE-E"].entries()) for (const k of [0, 2, 4])
      cut(place, k ? MIDDLE : "actual", plan.hit[6 * i + k + 2], plan.hit[6 * i + k + 1], plan);
    return;
  }
  const west = say(new RegExp(`beträgt (?:infolge dessen )?seit dem 1\\. Juli (\\d{4}) ${old} ${rate}`));
  const east = say(new RegExp(`seit dem 1\\. Juli \\d{4} ${old} ${rate}(?: \\([^)]*\\))? und ${young} ${rate}`), false);
  cut("DE-W", "actual", west.hit[1], west.hit[2], west);
  if (east) return void cut("DE-E", "actual", west.hit[1], east.hit[2], east);
  const done = say(/neuen Bundesländern wurde mit der Rentenanpassung zum 1\. Juli (\d{4}) vollständig abgebaut/);
  add("catch_up_factor", "DE-E", "actual", july(done.hit[1]), 1, done, "text: fully made up");
}

// ---------------------------------------------------------------- all together

async function readReport(report) {
  const r = await openReport(report), accounts = readAccounts(r), rates = readRates(r, accounts), standardPension = readLevel(r, rates);
  const totals = readTotals(r, accounts);
  readFederalMoney(r, accounts, totals);
  readAssumptions(r, accounts);
  readValues(r, standardPension);
  readAgeing(r);
  readReserveMonths(r, accounts, rates, totals);
  readClosedYears(r);
  for (const read of [readPeople, readWesternPay, readSteps, readAveragePay, readEmployees, readFederalParts, readReserveInText, readCatchUp]) read(r);
  const [, day, month, year] = /17\. Wahlperiode (\d\d)\. (\d\d)\. (\d{4})/.exec(r.texts[0].text);
  const assumed = r.say(/Gesamtwirtschaftliche Vorausschätzungen“ vom (\d+)\. Oktober (\d{4})/).hit;
  const title = `Rentenversicherungsbericht ${r.year}, Bundestag paper ${report.paper}; economic assumptions of ${assumed[1]} October ${assumed[2]}`;
  const about = { published: `${year}-${month}-${day}`, entered: ENTERED, url: report.url, mark: "as published then", read_by: report.reader };
  return { document: { doc: r.doc, title, ...about, checked_by: CHECKED }, rows: r.rows };
}

/** Units and limits come from the names. What the limits do not allow is left out and reported. */
function withUnits(rows) {
  // Two names stand in the lists of neighbouring groups: a name may be listed only once.
  const files = ["names.csv", ...[GROUP, "rvb-2005-2008", "rvb-2017-2019"].map((group) => `names-${group}.csv`)];
  const lines = files.flatMap((file) => readFileSync(join(HOME, file), "utf8").trim().split("\n").slice(1));
  const names = new Map(lines.map((l) => l.split(",")).map(([name, unit, min, max]) => [name, { unit, min: Number(min), max: Number(max) }]));
  const seen = new Set(), outside = [];
  const good = rows.flatMap((row) => {
    const name = names.get(row.figure), key = [row.doc, row.figure, row.place, row.variant, row.about].join(" ");
    if (!name || seen.has(key) || !Number.isFinite(row.value)) problems.push(`${key} ${row.value}: no such name, twice, or not a number`);
    seen.add(key);
    const allowed = row.value >= name?.min && row.value <= name?.max;
    if (!allowed) outside.push(`${key}: ${row.value}`);
    return allowed ? [{ ...row, unit: name.unit }] : [];
  });
  if (outside.length) console.log(`left out, because names.csv does not allow the value:\n  ${outside.join("\n  ")}`);
  return good;
}

function write(folder, columns, rows) {
  const cell = (x) => (/[",]/.test(x) ? `"${String(x).replaceAll('"', '""')}"` : x);
  writeFileSync(join(HOME, folder, `${GROUP}.csv`), [columns.join(), ...rows.map((row) => columns.map((c) => cell(row[c])).join())].join("\n") + "\n");
}

const reports = [];
for (const report of REPORTS) reports.push(await readReport(report));
const figures = withUnits(reports.flatMap((report) => report.rows));
console.log(`${figures.length} figures from ${reports.length} reports; ${compared} pairs of printed numbers compared, ${problems.length} problems`);
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}
write("documents", ["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"], reports.map((report) => report.document));
write("figures", ["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"], figures);
