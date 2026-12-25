// Turns the pension reports of 2017, 2018 and 2019 (Rentenversicherungsbericht) into figures and documents of the group rvb-2017-2019, and checks them.
//   node data/facts/de-pensions/extract/rvb-2017-2019.mjs      writes the files; if a check fails it ends with an error and writes nothing
// Tables are read by the place of each word on the page (rvb-2017-2019.words.js, macOS), because the plain page text of 2017 runs down the columns.
// The Bundestag paper of 2018 has its letters as drawings. The ministry's edition of the same report has text: numbers are read there, the page given is
// the one of the Bundestag paper.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../../../../tools/source.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), FACTS = join(HERE, ".."), KEPT = join(FACTS, "../../raw/sources"), GROUP = "rvb-2017-2019";
const BUNDESTAG = "https://dserver.bundestag.de/btd/19/", MIDDLE = "pay-middle/work-middle", LEVELS = ["low", "middle", "high"];

// `at`: page of each table or passage. Two numbers: page read in the ministry's edition, page of the Bundestag paper.
const REPORTS = [
  {
    year: 2017, published: "2017-11-30", url: `${BUNDESTAG}001/1900140.pdf`, ratioTable: "B 17",
    title: "Rentenversicherungsbericht 2017, Bundestag paper 19/140; economic assumptions of 11 October 2017",
    at: {
      summary: 9, past: 19, accounts: 23, west: 24, east: 25, months: 26, rates: 29, level: 30, variants: 31, federal: 32, growth: 35, insured: 35, later: 36,
      values: 36, jobs: 37, general: 40, additional: 41, raised: 41, people: 41, ratio: 42, both: 47, income: 79, spending: 80,
    },
  },
  {
    year: 2018, published: "2018-12-03", url: `${BUNDESTAG}062/1906240.pdf`, ratioTable: "B 17",
    title: "Rentenversicherungsbericht 2018, Bundestag paper 19/6240; economic assumptions of 11 October 2018; read in the ministry's edition, which has text",
    text: "https://www.bmas.de/SharedDocs/Downloads/DE/Rente/rentenversicherungsbericht-2018.pdf?__blob=publicationFile&v=1",
    at: {
      summary: [10, 9], past: [25, 19], accounts: [29, 22], west: [30, 23], east: [31, 24], months: [32, 25], limit: [36, 27], rates: [37, 28], level: [39, 29],
      variants: [40, 30], federal: [41, 31], growth: [45, 34], insured: [46, 34], later: [46, 35], values: [47, 35], jobs: [48, 36], general: [53, 39],
      additional: [53, 40], raised: [54, 40], people: [55, 40], ratio: [56, 41], both: [65, 46], income: [96, 79], spending: [97, 80],
    },
  },
  {
    // The paper prints 03.12.2020, a misprint: its letter is of 29 November 2019, and the Bundestag's news service reported on it on 13 December 2019.
    year: 2019, published: "2019-12-03", url: `${BUNDESTAG}156/1915630.pdf`, ratioTable: "B 18",
    title: "Rentenversicherungsbericht 2019, Bundestag paper 19/15630; economic assumptions of 17 October 2019; the date 03.12.2020 on the paper is a misprint",
    at: {
      summary: 9, past: 20, accounts: 23, west: 24, east: 25, months: 26, limit: 28, rates: 29, level: 30, variants: 31, federal: 32, growth: 34, insured: 35,
      later: 35, values: 36, jobs: 37, general: 40, additional: 40, raised: 41, people: 41, population: 42, ratio: 43, both: 49, income: 91, spending: 92,
    },
  },
];

// Names of the lines in table B 1 (B 2 and B 3 have the same) and in table 14 of the annex.
const INCOME = {
  income_contributions: /Beitragseinnahmen insgesamt$/, income_federal: /Allgemeiner und zusätzliche Bundeszuschüsse$/,
  income_federal_special: /Sonderzahlungen des Bundes$/, income_other_refunds: /Erstattung(en)? aus öffentlichen Mitteln$/,
  income_from_miners: /Erstattung(en)? in Wanderversicherung von KnRV$/, income_interest: /Vermögenserträge$/, income_other: /sonstige Einnahmen$/,
};
const SPENDING = {
  spending_pensions: /Rentenausgaben$/, spending_health: /Zuschüsse zur Krankenversicherung der Rentner$/, spending_rehab: /Leistungen zur Teilhabe$/,
  spending_to_miners: /Erstattung(en)? in Wanderversicherung an KnRV$/, spending_miners_balance: /Wanderungsausgleich$/, spending_klg: /KLG-Leistungen$/,
  spending_refunds: /Beitragserstattungen$/, spending_admin: /Verwaltungs- und Verfahrenskosten$/, spending_other: /Sonstige Ausgaben$/,
};
const TOTALS = { income_total: /^Einnahmen insgesamt$/, spending_total: /^Ausgaben insgesamt$/, balance: /^Einnahmen (-|weniger) Ausgaben$/ };
const RESERVE = {
  reserve: /Nachhaltigkeitsrücklage zum Jahresende$/, reserve_change: /Änderung gegenüber Vorjahr$/, month_own_spending: /Eine Monatsausgabe$/,
  reserve_months: /Nachhaltigkeitsrücklage in Monatsausgaben$/,
};
const CLOSED_INCOME = {
  income_contributions: /Beiträge$/, income_federal: /Bundeszuschuss ?2\)$/, income_other_refunds: /aus öffentlichen Mitteln ?3\)$/,
  income_from_miners: /von der KnRV$/, income_interest: /Vermögenserträge$/, income_other: /Sonstige Einnahmen ?4\)$/,
};
const CLOSED_SPENDING = {
  spending_pensions: /Renten ?2\)$/, spending_to_miners: /an die KnRV$/, spending_rehab: /und zusätzliche Leistungen$/, spending_klg: /KLG-Leistungen$/,
  spending_health: /Krankenversicherung der Rentner$/, spending_refunds: /Beitragserstattungen$/, spending_admin: /Verwaltungs- und Verfahrenskosten$/,
  spending_miners_balance: /Wanderungsausgleich an KnRV § 223 \(6\) SGB VI$/, spending_other: /Sonstige Ausgaben$/,
};

// ---------------------------------------------------------------- reading

/** Words of a page as lines from top to bottom, each from left to right. */
function toLines(words) {
  const lines = [];
  for (const w of words.toSorted((a, b) => b.y - a.y)) {
    if (lines.length && lines.at(-1)[0].y - w.y < 3) lines.at(-1).push(w);
    else lines.push([w]);
  }
  return lines.map((line) => line.toSorted((a, b) => a.left - b.left));
}

/** The report with the text and the lines of every item of `at`, and `page`, the page to name as the source. */
async function open(report) {
  const url = report.text ?? report.url, read = (item) => [report.at[item]].flat()[0], wanted = [...new Set(Object.keys(report.at).map(read))];
  const text = new Map((await pages(url)).map((p) => [p.page, p.text.replace(/\s+/g, " ")]));
  const pdf = join(KEPT, `${createHash("sha256").update(url).digest("hex").slice(0, 16)}.pdf`), script = join(HERE, `${GROUP}.words.js`);
  const out = execFileSync("osascript", ["-l", "JavaScript", script, pdf, ...wanted.map(String)], { encoding: "utf8", maxBuffer: 1 << 26 });
  const words = out.trimEnd().split("\n").map((line) => {
    const [page, left, right, y, word] = line.split("\t");
    return { page: +page, left: +left, right: +right, y: +y, word };
  });
  const lines = new Map(wanted.map((p) => [p, toLines(words.filter((w) => w.page === p))]));
  const page = (item) => [report.at[item]].flat().at(-1);
  return { ...report, doc: `rvb-${report.year}`, page, text: (item) => text.get(read(item)), lines: (item) => lines.get(read(item)) };
}

const number = (german) => Number(german.replace(/[.\s*+]/g, "").replace(",", "."));

/** Numbers of a line: "247 707" is one (thin gap), "- 68" is negative, a lone "-" is an empty cell. Undefined if there is any other word. */
function numbers(words) {
  const cells = [];
  let sign = "";
  for (const [i, w] of words.entries()) {
    const next = words[i + 1], last = cells.at(-1);
    if (/^[-+]$/.test(w.word)) {
      if (next && next.left - w.right < 8 && /^\d/.test(next.word)) sign = w.word;
      else cells.push({ left: w.left, right: w.right });
    } else if (!sign && last?.open && /^\d{3}$/.test(w.word) && w.left - words[i - 1].right < 5) {
      last.value = last.value * 1000 + Math.sign(last.value) * Number(w.word);
      last.right = w.right;
    } else if (/^[-+]?\d[\d.]*(,\d+)?\*?$/.test(w.word)) {
      cells.push({ left: w.left, right: w.right, value: number(sign + w.word), open: /^[-+]?[1-9]\d{0,2}$/.test(w.word), star: w.word.endsWith("*") });
      sign = "";
    } else return undefined;
  }
  return cells;
}

/** Table with a year in front of every line: year and cells for every year from `from` to `to`. */
function byYear(report, item, columns, from, to) {
  const rows = [];
  for (const [first, ...rest] of report.lines(item)) {
    const year = /^(?:01\.07\.)?(20\d\d)$/.exec(first.word)?.[1], cells = year && numbers(rest);
    if (cells?.length === columns) rows.push([Number(year), cells]);
  }
  if (rows.length !== to - from + 1 || rows.some(([year], i) => year !== from + i)) throw new Error(`${report.doc} ${item}: years ${rows.map(([y]) => y)}`);
  return new Map(rows);
}

/** Table with years on top and names at the side: gives the values of the one line whose name fits. A name may run over several lines. */
function byName(report, item) {
  const rows = [], middle = (w) => (w.left + w.right) / 2;
  let head, name = [];
  for (const line of report.lines(item)) {
    if (!head) {
      if (line.length > 4 && line.every((w) => /^20\d\d$/.test(w.word))) head = line;
      continue;
    }
    const edge = head[0].left - 12, side = line.filter((w) => w.left < edge).map((w) => w.word), cells = numbers(line.filter((w) => w.left >= edge));
    name = cells ? [...name, ...side] : [];
    if (!cells?.length) continue;
    const column = (cell) => head.toSorted((a, b) => Math.abs(middle(a) - middle(cell)) - Math.abs(middle(b) - middle(cell)))[0];
    rows.push({ names: [name.join(" "), side.join(" ")], values: head.map((year) => cells.find((c) => column(c) === year)?.value) });
    name = [];
  }
  return (pattern) => {
    const hits = rows.filter((r) => r.names.some((n) => pattern.test(n)));
    if (hits.length !== 1) throw new Error(`${report.doc} ${item}: ${hits.length} lines for ${pattern}`);
    return hits[0].values;
  };
}

/** Numbers of a passage in the text: "#" stands for a number, "~" for a word like about, "..." for anything. */
function passage(report, item, sentence) {
  const pattern = sentence.replace(/[.*+?()|[\]\\]/g, "\\$&").replace(/ ?\\\.\\\.\\\. ?/g, ".*?").replaceAll("~", "(?:gut |knapp |rund )?");
  const hit = new RegExp(pattern.replaceAll("#", "(\\d[\\d.]*(?:,\\d+)?)")).exec(report.text(item));
  if (!hit) throw new Error(`${report.doc} ${item}: no passage "${sentence}"`);
  return hit.slice(1).map(number);
}

// ---------------------------------------------------------------- filing and checking

const csvLine = (cells) => cells.map((c) => (/[",]/.test(c) ? `"${String(c).replaceAll('"', '""')}"` : c)).join(",");
/** All names of the folder: name, unit, smallest value, largest value. */
const NAMES = globSync(join(FACTS, "names*.csv")).flatMap((f) => readFileSync(f, "utf8").trim().split(/\r?\n/).slice(1)).map((line) => line.split(","));

const tidy = (x) => Number(x.toFixed(6)), share = (percent) => tidy(percent / 100), million = (billion) => Math.round(billion * 1000);
const total = (list) => list.reduce((a, b) => a + (b ?? 0), 0);
const rows = new Map(), values = new Map(), leftOut = [], failed = [];
let checks = 0;

/** Files the figures of one table or passage. */
const filing = (report, item, note, place = "DE", variant = MIDDLE) => (figure, about, value) => {
  const [, unit, smallest, largest] = NAMES.find(([name]) => name === figure), key = [report.doc, figure, place, variant, about].join();
  if (rows.has(key)) throw new Error(`twice: ${key}`);
  if (!(value >= +smallest && value <= +largest)) throw new Error(`outside its limits: ${key} is ${value}`);
  rows.set(key, csvLine([report.doc, figure, place, variant, about, tidy(value), unit, report.page(item), note]));
  values.set(key, tidy(value));
};
const filed = (report, figure, about, variant = MIDDLE, place = "DE") => values.get([report.doc, figure, place, variant, about].join());

/** Two ways to the same number. */
function same(report, what, a, b, within) {
  checks += 1;
  if (!(Math.abs(a - b) <= within + 1e-9)) failed.push(`${report.doc} ${what}: ${a} and ${b}`);
}

// ---------------------------------------------------------------- tables

/** B 1: accounts of the running year and four more, compared with West (B 2) plus East (B 3). */
function accounts(report) {
  const { year } = report, put = filing(report, "accounts", "table B 1"), [all, west, east] = ["accounts", "west", "east"].map((item) => byName(report, item));
  for (const [figure, name] of Object.entries({ ...INCOME, ...SPENDING, ...TOTALS, ...RESERVE })) {
    if (figure === "income_federal_special" && year === 2017) continue; // came with the law of 2018
    all(name).forEach((v, i) => {
      put(figure, year + i, v);
      if (!(figure in RESERVE)) same(report, `${figure} ${year + i}, West and East`, west(name)[i] + east(name)[i], v, 1.5);
    });
  }
  for (let y = year; y < year + 5; y += 1) {
    const v = (figure, about = y) => filed(report, figure, about);
    same(report, `income ${y}, items`, total(Object.keys(INCOME).map((f) => v(f))), v("income_total"), 3);
    same(report, `spending ${y}, items`, total(Object.keys(SPENDING).map((f) => v(f))), v("spending_total"), 3);
    same(report, `balance ${y}`, v("income_total") - v("spending_total"), v("balance"), 1);
    same(report, `months ${y}`, v("reserve") / v("month_own_spending"), v("reserve_months"), 0.0051);
    if (y > year) same(report, `reserve ${y}`, v("reserve") - v("reserve", y - 1), v("reserve_change"), 1);
  }
}

/** B 2 and B 3: rises of the pension value and what the pension insurance adds for health insurance. */
function risesAndHealth(report) {
  const [west, east] = ["west", "east"].map((item) => byName(report, item)), health = filing(report, "west", "tables B 2 and B 3, the same in West and East");
  for (const [item, place, table, name] of [["west", "DE-W", west, "B 2"], ["east", "DE-E", east, "B 3"]]) {
    const put = filing(report, item, `table ${name}`, place);
    table(/^Anpassungssatz zum 1\.7\. in %$/).forEach((v, i) => put("pension_increase", `${report.year + i}-07-01`, share(v)));
  }
  west(/^KVdR-Zuschuss in %$/).forEach((v, i) => {
    health("health_subsidy_rate", report.year + i, share(v));
    same(report, `health subsidy ${report.year + i}, West and East`, v, east(/^KVdR-Zuschuss in %$/)[i], 0);
  });
}

/** B 7: contribution rate in nine variants, first the pay variant (a), inside it the work variant (b). */
function rates(report) {
  const { year } = report, first = byName(report, "accounts")(/Erforderlicher Beitragssatz in %$/);
  for (const [y, cells] of byYear(report, "rates", 9, year, year + 14)) {
    cells.forEach(({ value, star }, i) => {
      const note = `table B 7${star ? ", held at 20% with extra federal money" : ""}`;
      filing(report, "rates", note, "DE", `pay-${LEVELS[Math.floor(i / 3)]}/work-${LEVELS[i % 3]}`)("contribution_rate", y, share(value));
      if (i % 3) same(report, `rate ${y}, never higher with more work, column ${i + 1}`, Math.max(value, cells[i - 1].value), cells[i - 1].value, 0);
    });
    if (y < year + 5) same(report, `rate ${y} in B 1`, first[y - year], cells[4].value, 0);
  }
}

/** B 8: pension level before tax and contribution rate, with the closed years since 2008 or 2009. */
function level(report) {
  const { year } = report;
  for (const [y, [rate, , before]] of byYear(report, "level", 6, year < 2019 ? 2008 : 2009, year + 14)) {
    const put = filing(report, "level", "table B 8", "DE", y < year ? "actual" : MIDDLE);
    put("level_before_tax", y, share(before.value));
    if (y < year) put("contribution_rate", y, share(rate.value));
    else same(report, `rate ${y} in B 8`, share(rate.value), filed(report, "contribution_rate", y), 0);
  }
}

/** B 9 and B 10 in billion euros. What B 1 gives in million euros is only compared. */
function longRun(report) {
  const { year } = report;
  const put = (item, table, figure, work, y, billion) => {
    const variant = `pay-middle/work-${work}`, exact = filed(report, figure, y, variant), doubt = year === 2017 && work === "low" && y > 2021;
    const note = `table ${table}, printed in billion euros with one decimal${doubt ? "; does not fit the rates of table B 7" : ""}`;
    if (exact === undefined) filing(report, item, note, "DE", variant)(figure, y, million(billion));
    else same(report, `${figure} ${y} in ${table}`, billion, exact / 1000, 0.0501);
  };
  for (const [y, cells] of byYear(report, "variants", 9, year, year + 14)) {
    cells.forEach((c, i) => put("variants", "B 9", ["income_total", "spending_total", "reserve"][i % 3], LEVELS[Math.floor(i / 3)], y, c.value));
  }
  for (const [y, cells] of byYear(report, "federal", 7, year, year + 14)) {
    const [west, east, all, moneyWest, moneyEast, money, part] = cells.map((c) => c.value);
    put("federal", "B 10", "balance", "middle", y, all);
    put("federal", "B 10", "income_federal", "middle", y, money);
    federalRegions(report, y, moneyWest, moneyEast);
    const [income, spending, federal] = ["income_total", "spending_total", "income_federal"].map((f) => filed(report, f, y));
    same(report, `balance ${y}, West and East`, west + east, all, 0.15);
    same(report, `federal money ${y}, West and East`, moneyWest + moneyEast, money, 0.15);
    same(report, `federal money ${y} as a part of spending`, (100 * federal) / spending, part, 0.07);
    same(report, `balance ${y} from B 9`, (income - spending) / 1000, all, 0.15);
  }
  reserveGrowth(report);
}

/** General and additional federal money of West and East: B 2 and B 3 in million euros for five years, then B 10 in billion euros. */
function federalRegions(report, y, ...billions) {
  for (const [i, item, place, table] of [[0, "west", "DE-W", "B 2"], [1, "east", "DE-E", "B 3"]]) {
    const exact = byName(report, item)(INCOME.income_federal)[y - report.year];
    if (exact === undefined) {
      filing(report, "federal", "table B 10, printed in billion euros with one decimal", place)("income_federal_region", y, million(billions[i]));
    } else {
      filing(report, item, `table ${table}`, place)("income_federal_region", y, exact);
      same(report, `federal money ${place} ${y} in B 10`, billions[i], exact / 1000, 0.0501);
    }
  }
}

/** The printed reserve grows by more than income minus spending: 0.1 to 0.5 billion euros a year at first, 1.0 to 1.2 at the end, alike in all variants. */
function reserveGrowth(report) {
  const extra = (work, y) => {
    const v = (figure, about = y) => filed(report, figure, about, `pay-middle/work-${work}`) / 1000;
    return v("reserve") - v("reserve", y - 1) - (v("income_total") - v("spending_total"));
  };
  for (let y = report.year + 1; y < report.year + 15; y += 1) {
    same(report, `reserve ${y}, growth beyond the balance`, extra("middle", y), 0.65, 0.65);
    for (const work of ["low", "high"]) same(report, `reserve ${y}, growth beyond the balance, work ${work}`, extra(work, y), extra("middle", y), 0.4);
  }
}

/** B 12, B 13 and the text on pay and work. The text gives the low and high variants as steps from the middle: one point on pay, half a point on work. */
function assumptions(report) {
  const { year } = report, [west, east] = ["west", "east"].map((item) => byName(report, item));
  const inSteps = (item, variant, step, until, about) => (tableItem, note, place) => (figure, y, percent) => {
    filing(report, tableItem, note, place)(figure, y, share(percent));
    for (const [name, by, word] of y > year && y <= until ? [["low", -step, "minus"], ["high", step, "plus"]] : []) {
      filing(report, item, `worked out: middle ${word} ${about}, a rule in the text`, place, variant(name))(figure, y, share(percent + by));
    }
  };
  const pay = inSteps("later", (name) => `pay-${name}/work-middle`, 1, year + 14, `one point from ${year + 1} on`);
  const work = inSteps("jobs", (name) => `pay-middle/work-${name}`, 0.5, year + 4, `half a point from ${year + 1} to ${year + 4}`);

  for (const [y, [growth, employees, unemployed]] of byYear(report, "growth", 3, year, year + 4)) {
    pay("growth", "table B 12", "DE")("pay_growth", y, growth.value);
    work("growth", "table B 12", "DE")("employees_growth", y, employees.value);
    filing(report, "growth", "table B 12")("unemployed", y, unemployed.value);
    const parts = [west, east].map((table) => table(/^Anzahl der Arbeitslosen in 1000$/)[y - year]);
    same(report, `unemployed ${y}, West and East`, total(parts), unemployed.value, 1.5);
  }
  for (const [y, cells] of byYear(report, "insured", 4, year, year + 4)) {
    for (const [i, place, table, name] of [[0, "DE-W", west, "B 2"], [1, "DE-E", east, "B 3"]]) {
      const growth = cells[i].value, employees = cells[i + 2].value, other = table(/Versichertenzahl in %$/)[y - year];
      pay("insured", "table B 13", place)("insured_pay_growth", y, growth);
      work("insured", "table B 13", place)("insured_employees_growth", y, employees);
      same(report, `insured pay ${place} ${y} in ${name}`, table(/Entwicklung der beitragspflichtigen Entgelte in %$/)[y - year], growth, 0);
      same(report, `insured employees ${place} ${y} in ${name}`, other, employees, 0.01);
      if (other !== employees) leftOut.push(`${report.doc}: insured employees ${place} ${y} grow by ${other}% in ${name}, by ${employees}% in B 13; B 13 taken`);
    }
  }
  afterMediumTerm(report, pay, work);
}

/** Text: growth after the five years of the tables. */
function afterMediumTerm(report, pay, work) {
  const { year } = report, next = year + 5, later = Array.from({ length: 9 }, (_, i) => next + 1 + i);
  const [a, nextWest, nextEast, b, steady] = passage(report, "later", "Im Jahr # wird in der mittleren Variante bei der Entgeltentwicklung eine Zuwachsrate"
    + " von # % in den alten Bundesländern und # % in den neuen Bundesländern angenommen. Im Anschluss daran verbleibt die Zuwachsrate ab dem Jahr # sowohl"
    + " in den alten als auch in den neuen Bundesländern konstant auf einem Niveau von # % pro Jahr");
  const [low, high] = passage(report, "later", "ab # um einen Prozentpunkt vermindert. ... ebenfalls ab # um einen Prozentpunkt erhöht");
  const [from, step] = passage(report, "jobs", "ergibt sich vom Jahr # an aus der Minderung bzw. Erhöhung der Zuwachsraten der Beschäftigung ... um # Prozentpunkte");
  const rules = [[a, next], [b, next + 1], [low, year + 1], [high, year + 1], [from, year + 1], [step, 0.5]];
  for (const [got, want] of rules) same(report, "rules of the variants", got, want, 0);

  // There is one growth of pay ("Entgeltentwicklung") for these years. It continues the insured pay of B 13; pay per employee has no other.
  const text = "text: one rate for West and East and for all pay, the same every year";
  for (const [place, first] of [["DE-W", nextWest], ["DE-E", nextEast]]) {
    pay("later", "text", place)("insured_pay_growth", next, first);
    for (const y of later) pay("later", text, place)("insured_pay_growth", y, steady);
  }
  for (const y of later) pay("later", text, "DE")("pay_growth", y, steady);

  const [until, change] = passage(report, "summary", "anschließenden Zeitraum bis # wird mit ... von jährlich rund # % gerechnet");
  if (until === next) {
    const [last, growth] = passage(report, "summary", "danach bis # +# % pro Jahr"), falls = report.text("summary").includes("mit Rückgängen von jährlich");
    same(report, "summary, last year", last, next, 0);
    pay("summary", "text", "DE")("pay_growth", next, growth);
    work("summary", "text, about", "DE")("employees_growth", next, falls ? -change : change);
  } else {
    const note = "text, not given for Germany as a whole";
    for (const [place, first] of [["DE-W", nextWest], ["DE-E", nextEast]]) pay("later", note, place)("pay_growth", next, first);
    leftOut.push(`${report.doc}: growth of pay ${next} for Germany as a whole and growth of employees ${next} are not printed`);
  }
}

/** B 14 and C 1: average pay, pension value, income limit. By law East and West share the pension value from 1 July 2024 and the other two from 2025. */
function payAndValue(report) {
  const { year } = report, table = byYear(report, "values", 4, year, year + 14), both = byYear(report, "both", 3, 2017, 2024);
  const one = ", one value for East and West", standard = byYear(report, "level", 6, year < 2019 ? 2008 : 2009, year + 14);
  const inForce = (y) => (y === year ? ", in force since 1 July" : "");
  for (const [y, [pay, value, limit, month]] of table) {
    const put = filing(report, "values", `table B 14${y < 2025 ? "" : one}`, y < 2025 ? "DE-W" : "DE");
    put("average_pay", y, pay.value);
    put("ceiling", y, limit.value);
    filing(report, "values", `table B 14${y < 2024 ? inForce(y) : one}`, y < 2024 ? "DE-W" : "DE")("pension_value", `${y}-07-01`, value.value);
    same(report, `income limit ${y}, twelve months`, 12 * month.value, limit.value, 0);
    same(report, `standard pension ${y}, 45 points`, 45 * value.value, standard.get(y)[1].value, 0.7);
  }
  for (const [y, [west, east, part]] of both) {
    const put = (place) => filing(report, "both", `table C 1${inForce(y)}`, place, y < year ? "actual" : MIDDLE), before = both.get(y - 1);
    if (y < year) put("DE-W")("pension_value", `${y}-07-01`, west.value);
    else same(report, `pension value ${y} in C 1`, west.value, table.get(y)[1].value, 0);
    if (y < 2024) put("DE-E")("pension_value", `${y}-07-01`, east.value);
    same(report, `pension value ${y}, East to West`, (100 * east.value) / west.value, part.value, 0.06);
    for (const [i, place] of before ? [[0, "DE-W"], [1, "DE-E"]] : []) {
      const rise = filed(report, "pension_increase", `${y}-07-01`, MIDDLE, place);
      if (rise !== undefined) same(report, `rise ${place} ${y} from the values`, both.get(y)[i].value / before[i].value - 1, rise, 0.0004);
    }
  }
}

/** Text on the number of employees, on life expectancy and on migration. */
function people(report) {
  const { year } = report, last = year + 14, thousand = (millions) => Math.round(millions * 1000);
  const ends = ["niedrigerer", "mittlerer", "höherer"].map((w) => `... bei ${w} Beschäftigungsentwicklung um rund # Mio. auf rund # Mio. abnimmt`).join("");
  const [west, a, b, ...westEnds] = passage(report, "jobs", `rund # Mio. Beschäftigten in den alten Ländern im Basisjahr # ... bis zum Jahr #${ends}`);
  const [c, east, ...eastEnds] = passage(report, "jobs", `In den neuen Ländern beträgt die Zahl der Beschäftigten im Basisjahr # rund # Mio. ${ends}`);
  for (const [got, want] of [[a, year], [b, last], [c, year]]) same(report, "years of the number of employees", got, want, 0);
  const put = (variant, y, w, e, note) => {
    filing(report, "jobs", note, "DE-W", variant)("employees_level_region", y, thousand(w));
    filing(report, "jobs", note, "DE-E", variant)("employees_level_region", y, thousand(e));
    filing(report, "jobs", `worked out: West ${w} plus East ${e} million`, "DE", variant)("employees_level", y, thousand(w) + thousand(e));
  };
  put(MIDDLE, year, west, east, "text, about; the same start in all variants");
  LEVELS.forEach((name, i) => {
    const [lessWest, endWest] = westEnds.slice(2 * i), [lessEast, endEast] = eastEnds.slice(2 * i);
    put(`pay-middle/work-${name}`, last, endWest, endEast, "text, about");
    same(report, `employees West, ${name}`, west - lessWest, endWest, 0.11);
    same(report, `employees East, ${name}`, east - lessEast, endEast, 0.11);
  });
  const [when, men, women] = passage(report, "people", "beträgt im Jahr # bei Männern # Jahre und bei Frauen # Jahre");
  filing(report, "people", "text, for all variants")("life_expectancy_65_men", when, men);
  filing(report, "people", "text, for all variants")("life_expectancy_65_women", when, women);
  const [children] = passage(report, "people", "zusammengefasste Geburtenziffer wird langfristig bei # konstant gehalten");
  filing(report, "people", "text, for all variants: every year in the long run, no year named")("children_per_woman_assumed", last, children);
  const [persons] = passage(report, "people", "Wanderungssaldo in Höhe von # Personen jährlich");
  filing(report, "people", "text, for all variants: every year in the long run, no year named")("net_migration_assumed", last, persons);
}

/** B 17 of 2019: people by age group on 31 December in the 14th projection, which the report uses. The 13th beside it is only a comparison. */
function population(report) {
  if (report.year !== 2019) return;
  const names = ["population_under_20", "population_20_to_64", "population_65_plus"];
  const put = filing(report, "population", "table B 17, 31 December, 14th coordinated projection");
  for (const [y, cells] of byYear(report, "population", 6, 2019, 2033)) {
    names.forEach((figure, i) => put(figure, y, cells[i + 3].value));
    same(report, `people ${y}, 13th and 14th projection`, total(cells.slice(0, 3).map((c) => c.value)), total(cells.slice(3).map((c) => c.value)), 800);
  }
}

/** B 17 or B 18: pensioners per contributor and the ageing factor, section 68 (4) SGB VI. */
function ratio(report) {
  const { year } = report, put = filing(report, "ratio", `table ${report.ratioTable}`), before = (y) => filed(report, "pensioners_per_contributor", y);
  for (const [y, [contributors, pensioners, quotient, factor]] of byYear(report, "ratio", 4, year, year + 14)) {
    put("equivalent_contributors", y, contributors.value);
    put("equivalent_pensioners", y, pensioners.value);
    put("pensioners_per_contributor", y, quotient.value);
    put("ageing_factor", `${y}-07-01`, factor.value);
    same(report, `pensioners per contributor ${y}`, pensioners.value / contributors.value, quotient.value, 0.0001);
    // Up to the fourth year the printed factor does not follow from the printed ratios.
    if (y > year + 4) same(report, `ageing factor ${y}`, 1 + 0.25 * (1 - before(y - 1) / before(y - 2)), factor.value, 0.0002);
  }
}

/** Annex, table 14: results of the last three closed years. */
function closedYears(report) {
  const { year } = report, first = year - 3, tables = { income: byName(report, "income"), spending: byName(report, "spending") };
  const put = (item, names) => Object.entries(names).forEach(([figure, name]) => {
    tables[item](name).slice(0, 3).forEach((v, i) => filing(report, item, "annex, table 14", "DE", "actual")(figure, first + i, v));
  });
  put("income", { ...CLOSED_INCOME, income_total: TOTALS.income_total });
  put("spending", { ...CLOSED_SPENDING, spending_total: TOTALS.spending_total, balance: TOTALS.balance, reserve: /Nachhaltigkeitsrücklage ?\d\)$/ });
  const care = year === 2017 ? tables.spending(/Pflegeversicherung der Rentner$/)[0] : 0, v = (figure, y) => filed(report, figure, y, "actual");
  if (care) leftOut.push(`${report.doc} page ${report.page("spending")}: care insurance ${first}, ${care} million euros, below the limits of spending_care`);
  for (let y = first; y < year; y += 1) {
    same(report, `income ${y}, items`, total(Object.keys(CLOSED_INCOME).map((f) => v(f, y))), v("income_total", y), 3);
    same(report, `spending ${y}, items`, total(Object.keys(CLOSED_SPENDING).map((f) => v(f, y))) + (y === first ? care : 0), v("spending_total", y), 3);
    same(report, `balance ${y}`, v("income_total", y) - v("spending_total", y), v("balance", y), 1);
  }
  const [when, reserve, months] = passage(report, "months", "Im Jahr # waren es noch # Mrd. Euro (# Monatsausgaben)"), result = v("reserve", year - 1);
  filing(report, "months", "text", "DE", "actual")("reserve_months", when, months);
  same(report, `reserve ${when} in the text`, reserve, result / 1000, 0.0501);
  same(report, `reserve ${year}, change against the last result`, filed(report, "reserve", year) - result, filed(report, "reserve_change", year), 1);
}

/** The federal money in its three parts and the contributions for children, from the text: last closed year and estimate for the running year. */
function federalParts(report) {
  const { year } = report, note = "text, rounded to 0.1 billion euros";
  const names = ["income_federal_general", "income_federal_additional", "income_federal_raised"];
  const [when, ...past] = passage(report, "past", "Bundeszuschuss lag im Jahre # mit # Mrd. Euro ... betrug ~# Mrd. Euro. Weitere ~# Mrd. Euro flossen");
  const missing = filed(report, "income_federal", when, "actual") - total(past.map(million)), fits = Math.abs(missing) <= 150;
  names.slice(0, fits ? 3 : 2).forEach((name, i) => filing(report, "past", note, "DE", "actual")(name, when, million(past[i])));
  if (!fits) leftOut.push(`${report.doc} page ${report.page("past")}: raised amount of ${when}, ${past[2]} billion euros; the total asks for ${missing} million more`);

  const [a, children, b, west, c, east] = passage(report, "general", "in Deutschland im Jahr # auf rund # Mrd. Euro belaufen. ... Für das Jahr # beläuft sich"
    + " der allgemeine Bundeszuschuss in den alten Ländern auf rund # Mrd. Euro. ... Im Jahr # beträgt er rund # Mrd. Euro");
  const [d, additional] = passage(report, "additional", "Für das Jahr # beträgt er rund # Mrd. Euro");
  const [e, raised] = passage(report, "raised", "Diese Mittel betragen im Jahr # rund # Mrd. Euro");
  for (const got of [a, b, c, d, e]) same(report, "running year of the federal money", got, year, 0);
  filing(report, "general", note)("income_children", year, million(children));
  filing(report, "general", `text: West about ${west} plus East about ${east} billion euros`)(names[0], year, million(west) + million(east));
  filing(report, "additional", note)(names[1], year, million(additional));
  filing(report, "raised", note)(names[2], year, million(raised));
  same(report, `federal money ${year}, three parts`, total([west, east, additional, raised].map(million)), filed(report, "income_federal", year), 150);
}

/** Text on the limit of 20% until 2025 and what it takes to keep it. The report of 2017 is older than that law. */
function limit(report) {
  if (report.year === 2018) {
    const [y, rate, extra, both] = passage(report, "limit", "Im Jahr # würde sich ohne ... ein Beitragssatz von # % ergeben. ... um rund # Mrd. Euro angehoben"
      + " ... in Höhe von insgesamt rund # Mrd. Euro erforderlich, um den Beitragssatz in beiden Jahren");
    filing(report, "limit", "text")("contribution_rate_without_limit", y, share(rate));
    filing(report, "limit", "text, about")("income_federal_rate_guarantee", y, million(extra));
    leftOut.push(`${report.doc} page ${report.page("limit")}: extra federal money with low pay and low work, ${both} billion euros for 2024 and 2025 together`);
  }
  if (report.year === 2019) {
    const [y, low, z, middle] = passage(report, "limit", "unterer Lohn- und Beschäftigungsentwicklung greift die Beitragssatzgarantie im Jahr # ... insgesamt"
      + " knapp # Mrd. Euro ... unterer Beschäftigungsentwicklung greift die Beitragssatzgarantie im Jahr #, ... in Höhe von knapp # Mrd. Euro");
    filing(report, "limit", "text, just under", "DE", "pay-low/work-low")("income_federal_rate_guarantee", y, million(low));
    filing(report, "limit", "text, just under", "DE", "pay-middle/work-low")("income_federal_rate_guarantee", z, million(middle));
  }
}

const TABLES = [accounts, risesAndHealth, rates, level, longRun, assumptions, payAndValue, people, population, ratio, closedYears, federalParts, limit];
for (const report of await Promise.all(REPORTS.map(open))) for (const table of TABLES) table(report);

console.log(`${rows.size} figures, ${checks} checks, ${failed.length} failed`);
failed.forEach((f) => console.log(`  failed: ${f}`));
leftOut.forEach((l) => console.log(`  left out: ${l}`));
if (failed.length) process.exit(1);
const write = (kind, head, lines) => writeFileSync(join(FACTS, kind, `${GROUP}.csv`), `${[head, ...lines].join("\n")}\n`);
write("figures", "doc,figure,place,variant,about,value,unit,page,note", rows.values());
write("documents", "doc,title,published,entered,url,mark,read_by,checked_by",
  REPORTS.map((r) => csvLine([`rvb-${r.year}`, r.title, r.published, "2026-12-25", r.url, "as published then", "Claude Opus 5.6 (script)", "second reader 2026-12-25"])));
