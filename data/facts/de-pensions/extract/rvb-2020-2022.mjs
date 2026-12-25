// Turns the pension reports of 2020, 2021 and 2022 into figures/rvb-2020-2022.csv and documents/rvb-2020-2022.csv, and checks the tables against each other.
//   node data/facts/de-pensions/extract/rvb-2020-2022.mjs
// The report of 2021 prints most tables as images: rvb-2020-2022.typed.txt holds those. If a check fails, nothing is written.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../../../../tools/source.mjs";

const GROUP = "rvb-2020-2022", HERE = dirname(fileURLToPath(import.meta.url)), FACTS = join(HERE, "..");
const SITE = "https://dserver.bundestag.de/btd/";
/** `year` is the running year of the report and the first one of its forecast. `at` holds the pages of the tables and of the passages in the text. */
const REPORTS = [
  { year: 2020, paper: "19/24925", url: `${SITE}19/249/1924925.pdf`, assumptions: "30 October 2020", at: {
    past: 19, accounts: 23, west: 24, east: 25, month: 26, rates: 29, level: 30, long: 31, federal: 32, pay: 34, insured: 35, payLater: 36, average: 37,
    workApart: 37, jobs: [37, 38], money: [41, 42], people: 42, ratio: 43, value: 49, closed: [96, 97] } },
  { year: 2021, paper: "20/184", url: `${SITE}20/001/2000184.pdf`, assumptions: "27 October 2021", at: {
    past: 20, accounts: 23, month: 26, rates: 29, level: 30, long: 31, federal: 32, pay: 34, insured: 35, payLater: 36, average: 37,
    workApart: 38, jobs: [38], money: [41, 42], people: 42, ratio: 43, value: 49, closed: [92, 93] } },
  { year: 2022, paper: "20/4825", url: `${SITE}20/048/2004825.pdf`, assumptions: "12 October 2022", at: {
    past: 22, accounts: 25, month: 28, rates: 33, level: [34, 35], long: 36, federal: 37, pay: 39, insured: 40, payLater: 40, average: 41,
    workApart: 41, jobs: [42], money: [44, 45], people: 45, ratio: 46, value: 52, closed: [99, 100] } },
];
/** Table B 1, line by line. */
const ACCOUNTS = {
  "Beitragseinnahmen insgesamt": "income_contributions",
  "Allgemeiner und zusätzliche Bundeszuschüsse": "income_federal",
  "Sonderzahlungen des Bundes": "income_federal_special",
  "Erstattung aus öffentlichen Mitteln": "income_other_refunds",
  "Erstattung in Wanderversicherung von KnRV": "income_from_miners",
  "Vermögenserträge": "income_interest",
  "sonstige Einnahmen": "income_other",
  "Einnahmen insgesamt": "income_total",
  "Rentenausgaben": "spending_pensions",
  "Zuschüsse zur Krankenversicherung der Rentner": "spending_health",
  "Leistungen zur Teilhabe": "spending_rehab",
  "Erstattung in Wanderversicherung an KnRV": "spending_to_miners",
  "Wanderungsausgleich": "spending_miners_balance",
  "KLG-Leistungen": "spending_klg",
  "Beitragserstattungen": "spending_refunds",
  "Verwaltungs- und Verfahrenskosten": "spending_admin",
  "Sonstige Ausgaben": "spending_other",
  "Ausgaben insgesamt": "spending_total",
  "Einnahmen - Ausgaben": "balance",
  "Nachhaltigkeitsrücklage zum Jahresende": "reserve",
  "Änderung gegenüber Vorjahr": "reserve_change",
  "Eine Monatsausgabe": "month_own_spending",
  "Nachhaltigkeitsrücklage in Monatsausgaben": "reserve_months",
};
/** Annex with the closed years: the words right before the numbers, first for the page with income, then for the page with spending. */
const CLOSED = [{
  "Beiträge": "income_contributions",
  "Bundeszuschuss": "income_federal",
  "öffentlichen Mitteln": "income_other_refunds",
  "von der KnRV": "income_from_miners",
  "Vermögenserträge": "income_interest",
  "(?:Sonstige Einnahmen|für Auffüllbeträge\\))": "income_other",
  "Einnahmen insgesamt": "income_total",
}, {
  "Renten": "spending_pensions",
  "an die KnRV": "spending_to_miners",
  "zusätzliche Leistungen": "spending_rehab",
  "der Rentner": "spending_health",
  "KLG-Leistungen": "spending_klg",
  "Beitragserstattungen": "spending_refunds",
  "\\(6\\) SGB VI": "spending_miners_balance",
  "Verfahrenskosten": "spending_admin",
  "Sonstige Ausgaben": "spending_other",
  "Ausgaben insgesamt": "spending_total",
  "weniger Ausgaben": "balance",
  "Nachhaltigkeitsrücklage": "reserve",
}];
/** Extra federal money where the law holds the rate at 20%, the stars in table B 7. Only the text has the amounts: page, words, year, variant. */
const GUARANTEE = {
  2020: [
    [28, /Jahr 2024 und macht zusätzliche Bundesmittel in Höhe von rund ([\d,]+) Mrd/, 2024, "pay-low/work-low"],
    [28, /Jahr 2025 greift die Beitragssatzgarantie erneut und erfordert zusätzliche Bundesmittel in Höhe von rund ([\d,]+) Mrd/, 2025, "pay-low/work-low"],
    [29, /im Jahr 2025 zusätzliche Bundesmittel in Höhe von rund ([\d,]+) Mrd/, 2025, "pay-middle/work-low"],
  ],
  2021: [
    [28, /Jahr 2024 und macht zusätzliche Bundesmittel in Höhe von rund ([\d,]+) Mrd/, 2024, "pay-low/work-low"],
    [28, /Jahr 2025 sind dann hierfür zusätzliche Bundesmittel in Höhe von rund ([\d,]+) Mrd/, 2025, "pay-low/work-low"],
  ],
  2022: [],
};
const MIDDLE = "pay-middle/work-middle", STEPS = ["low", "middle", "high"];
/** First year with one value for East and West (part C of the reports). The rise of 1 July 2024 still differs, because the East catches up on that day. */
const ONE_COUNTRY = { pension_value: 2024, pension_increase: 2025, ceiling: 2025, average_pay: 2025 };

// --- reading ---

/** "- 1 234,5" and "1.234,5*" are 1234.5. */
const number = (s) => Number(s.replace(/[\s.*+]/g, "").replace(",", "."));
const tidy = (x) => Number(x.toFixed(6));
const share = (percent) => tidy(percent / 100);
const million = (billion) => Math.round(billion * 1000);
const add = (list) => list.reduce((a, b) => a + b, 0);
const years = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const typed = new Map(readFileSync(join(HERE, `${GROUP}.typed.txt`), "utf8").split(/^=== /m).slice(1).map((part) => {
  const [, doc, page] = /^(\S+) page (\d+) ===/.exec(part);
  return [`${doc} ${page}`, part.slice(part.indexOf("\n") + 1)];
}));
for (const r of REPORTS) {
  const all = await pages(r.url);
  r.doc = `rvb-${r.year}`;
  r.last = r.year + 14;
  r.source = (page) => all.find((p) => p.page === page).text.replaceAll("–", "-");
  r.typed = (page) => typed.has(`${r.doc} ${page}`);
  r.text = (page) => typed.get(`${r.doc} ${page}`) ?? r.source(page);
}
const oneLine = (r, at) => [at].flat().map(r.source).join(" ").replace(/\s+/g, " ");

/** The first passage that matches on a page or several. */
function find(r, at, words) {
  const hit = words.exec(oneLine(r, at));
  if (!hit) throw new Error(`${r.doc} page ${at}: nothing like ${words}`);
  return hit;
}

/** Splits "7 867 8 189" into n numbers. A space parts thousands and columns alike: the reading with the most even sizes is taken, the sums confirm it. */
function columns(line, n) {
  const words = line.replace(/- (?=\d)/g, "-").trim().split(/\s+/), size = (x) => Math.log10(Math.abs(x) + 1);
  const readings = (from, left) => {
    if (!left) return from === words.length ? [[]] : [];
    return [1, 2].flatMap((length) => {
      const part = words.slice(from, from + length).join(" ");
      const fits = length === 1 ? /^-?(0|[1-9][\d.]*)(,\d+)?$/.test(part) : /^-?[1-9]\d{0,2} \d{3}$/.test(part);
      return fits ? readings(from + length, left - 1).map((rest) => [number(part), ...rest]) : [];
    });
  };
  const spread = (r) => Math.max(...r.map(size)) - Math.min(...r.map(size));
  const best = readings(0, n).sort((a, b) => spread(a) - spread(b))[0];
  if (!best) throw new Error(`not ${n} numbers: ${line}`);
  return best;
}

/** The five numbers after a label at the start of a line, or nothing if the table has no such line. */
function row(r, page, label) {
  const line = r.text(page).split("\n").find((l) => l.startsWith(`${label} `));
  return line && columns(line.slice(label.length), 5);
}

/** Table rows that begin with a year: year -> { page, cells }. Every year from first to last has to be there. */
function byYear(r, at, shape, first, last) {
  const found = new Map();
  for (const page of [at].flat()) {
    for (const [, year, ...cells] of r.text(page).matchAll(new RegExp(`^(\\d{4}) ${shape}`, "gm"))) found.set(Number(year), { page, cells });
  }
  const seen = [...found.keys()].join();
  if (seen !== years(first, last).join()) throw new Error(`${r.doc} page ${at}: found the years ${seen}`);
  return found;
}
/** The same for tables whose cells are all plain numbers. */
const numbersByYear = (...where) =>
  new Map([...byYear(...where)].map(([year, { page, cells }]) => [year, { page, n: cells[0].trim().split(" ").map(number) }]));

/** Table B 13: pay West, East, employees West, East. The text of 2020 has the columns one after the other, but pay has one decimal, employees two. */
function insured(r) {
  const page = r.at.insured, [, first, last] = find(r, page, /neuen Ländern von (\d{4}) bis (\d{4})/).map(Number);
  const lines = r.text(page).split("\n").filter((l) => /^(\d{4} )?([+-] ?\d,\d+( \([+-] ?\d,\d+\))? ?)+$/.test(l));
  const plain = lines.join(" ").replace(/\([^)]*\)/g, "").replace(/([+-]) /g, "$1");
  const pay = plain.match(/[+-]\d,\d(?!\d)/g), work = plain.match(/[+-]\d,\d\d/g);
  if (first !== r.year - 1 || last !== r.year + 4 || pay.length !== 12 || work.length !== 12) throw new Error(`${r.doc} table B 13: ${plain}`);
  return new Map(years(first, last).map((year, i) => [year, [pay[2 * i], pay[2 * i + 1], work[2 * i], work[2 * i + 1]].map(number)]));
}

/** Table C 1: pension value West, East, East as a share of West. The text of 2020 has the columns one after the other. */
function westEast(r) {
  const text = r.text(r.at.value), rows = [...text.matchAll(/^01\.07\.(\d{4}) (\d\d,\d\d) (\d\d,\d\d) (\d{2,3},\d)$/gm)];
  if (rows.length) return new Map(rows.map(([, year, ...n]) => [Number(year), n.map(number)]));
  const list = (shape) => [...text.matchAll(shape)].map((m) => m[1]);
  const days = list(/^01\.07\.(\d{4})$/gm), values = list(/^(\d\d,\d\d)$/gm), ratios = list(/^(\d{2,3},\d)$/gm);
  if (values.length !== 2 * days.length || ratios.length !== days.length) throw new Error(`${r.doc} table C 1: ${days.length} days, ${values.length} values`);
  return new Map(days.map((year, i) => [Number(year), [values[i], values[i + days.length], ratios[i]].map(number)]));
}

/** The annex with three closed years of the general pension insurance: figure -> { page, n }. */
function closedYears(r) {
  const out = {}, three = "(-?\\d[\\d.]*) (-?\\d[\\d.]*) (-?\\d[\\d.]*)", footnote = "(?:\\*+\\)| \\d\\))?";
  CLOSED.forEach((labels, i) => {
    const page = r.at.closed[i], names = Object.values(labels), put = (figure, hit) => { out[figure] = { page, n: hit.slice(1, 4).map(number) }; };
    if (r.year !== 2021) {
      for (const [label, figure] of Object.entries(labels)) put(figure, find(r, page, new RegExp(`${label}${footnote} ${three}`)));
      return;
    }
    // 2021: the numbers stand apart from their labels, but line after line in the order of the table; only the miners' line and the reserve stand elsewhere
    const lines = [...r.source(page).matchAll(new RegExp(`^${three}(?: (?:-|-?[\\d.]+)){3}$`, "gm"))];
    names.filter((f) => !/_miners$|^reserve$/.test(f)).forEach((figure, k) => put(figure, lines[k]));
    put(names.find((f) => f.endsWith("_miners")), /^([\d.]+)\n-\n([\d.]+)\n-\n([\d.]+)\n-$/m.exec(r.source(page)));
    if (i === 1) put("reserve", find(r, page, new RegExp(`Nachhaltigkeitsrücklage 4\\) ${three}`)));
  });
  return out;
}

/** What only the running text says: employees in millions, amounts in billion euros. */
function inWords(r) {
  const { at } = r, one = (page, words) => number(find(r, page, words)[1]);
  const all = (page, words) => [...oneLine(r, page).matchAll(words)].map((m) => number(m[1]));
  const start = all(at.jobs, /rund ([\d,]+) Mio\. (?:Beschäftigten|Personen)/g);
  const end = all(at.jobs, /bei (?:niedrigerer|mittlerer|höherer) Beschäftigungsentwicklung (?:um rund [\d,]+ Mio\. |konstant )auf rund ([\d,]+) Mio\./g);
  if (end.length !== 3 * start.length) throw new Error(`${r.doc}: ${start.length} regions, ${end.length} results for employees`);
  const life = find(r, at.people, /Lebenserwartung 65-Jähriger beträgt im Jahr (\d{4}) bei Männern ([\d,]+) Jahre und bei Frauen ([\d,]+) Jahre/);
  const [lifeYear, men, women] = life.slice(1).map(number);
  return {
    start, end: STEPS.map((_, i) => start.map((_, region) => end[3 * region + i])), lifeYear, men, women,
    laterFrom: one(at.payLater, /Ab dem Jahr (\d{4}) wird in der mittleren Variante bei der Entgeltentwicklung/),
    later: one(at.payLater, /bei der Entgeltentwicklung eine Zuwachsrate von ([\d,]+) % pro Jahr sowohl in den alten Bundesländern als auch in den neuen/),
    payApart: one(at.payLater, /Zuwachsraten der mittleren Variante ab (?:dem Jahr )?(\d{4}) um einen Prozentpunkt vermindert/),
    workApart: one(at.workApart, /vom Jahr (\d{4}) an aus der Minderung bzw\. Erhöhung der Zuwachsraten der Beschäftigung der mittleren Variante um 0,5 Prozentpunkte/),
    migration: one(at.people, /Wanderungssaldo in Höhe von ([\d.]+) Personen jährlich/),
    months: one(at.month, /waren es (?:noch )?[\d,]+ Mrd\. Euro \(([\d,]+) Monatsausgaben\)/),
    monthsAtEnd: one(at.month, /liegt zum Ende des Mittelfristzeitraums im Jahr \d{4} bei [\d,]+ Mrd\. Euro \(([\d,]+) Monatsausgaben\)/),
    births: one(at.people, /Geburtenziffer (?:wird|liegt) langfristig bei ([\d,]+)/),
    now: { // running year; the general subsidy is given for West and East
      income_children: [one(at.money, /auf rund ([\d,]+) Mrd\. Euro belaufen/)],
      income_federal_general: [one(at.money, /allgemeine Bundeszuschuss in den alten Ländern auf rund ([\d,]+) Mrd/),
        one(at.money, /Im Jahr \d{4} beträgt er rund ([\d,]+) Mrd/)],
      income_federal_additional: [one(at.money, /Für das Jahr \d{4} beträgt er rund ([\d,]+) Mrd/)],
      income_federal_raised: [one(at.money, /Diese Mittel betragen im Jahr \d{4} (?:rund|knapp) ([\d,]+) Mrd/)],
    },
    past: { // last closed year
      income_children: [one(at.past, /Kindererziehungszeiten in Höhe von ([\d,]+) Mrd/)],
      income_federal_general: [one(at.past, /im Jahre \d{4} mit ([\d,]+) Mrd\. Euro um/)],
      income_federal_additional: [one(at.past, /betrug (?:gut|knapp) ([\d,]+) Mrd/)],
      income_federal_raised: [one(at.past, /Weitere knapp ([\d,]+) Mrd/)],
    },
  };
}

function read(r) {
  const { at, year, last } = r, accounts = {};
  for (const [label, figure] of Object.entries(ACCOUNTS)) {
    const n = row(r, at.accounts, label);
    if (n) accounts[figure] = n;
    else if (figure !== "income_federal_special") throw new Error(`${r.doc} table B 1: no line "${label}"`); // the law of 2022 ended these payments
  }
  // only the report of 2020 has these lines in its tables for West and East
  const both = (label) => at.west && { "DE-W": row(r, at.west, label), "DE-E": row(r, at.east, label) };
  return {
    accounts, rateNow: columns(/^(?:Beitragssatz in % )?((?:\d\d,\d ?){5})$/m.exec(r.text(at.accounts))[1], 5),
    rates: byYear(r, at.rates, "((?:\\d\\d,\\d\\*? ?){9})$", year, last),
    level: byYear(r, at.level, "(\\d\\d,\\d) (\\d[ .]\\d{3}) (\\d\\d,\\d)(?: \\((\\d\\d,\\d)\\))?", 2008, last),
    long: numbersByYear(r, at.long, "((?:\\d+,\\d ?){9})$", year, last),
    federal: numbersByYear(r, at.federal, "((?:-?\\d+,\\d ?){7})$", year, last),
    pay: byYear(r, at.pay, "([+-]? ?\\d,\\d) ([+-]? ?\\d,\\d) (\\d[ .]\\d{3})$", year - 1, year + 4),
    average: byYear(r, at.average, "(\\d\\d[ .]\\d{3}) (\\d\\d,\\d\\d)(?: (\\d,\\d\\d)%)? (\\d{2,3}[ .]\\d{3}) (\\d{1,2}[ .]\\d{3})$", year, last),
    ratio: byYear(r, at.ratio, "(\\d\\d[ .]\\d{3}) (\\d\\d[ .]\\d{3}) (\\d,\\d{4}) (\\d,\\d{4})$", year, last),
    insured: insured(r), value: westEast(r), closed: closedYears(r), words: inWords(r),
    rises: both("Anpassungssatz zum 1.7. in %"), health: both("KVdR-Zuschuss in %"),
  };
}

// --- figures ---

const july = (year) => `${year}-07-01`, placeOf = (figure, year) => (year < ONE_COUNTRY[figure] ? "DE-W" : "DE");
const IN_FORCE = "in force when the report was written", BILLIONS = "printed in billion euros with one decimal", TENTHS = "rounded to 0.1 billion";
const SAME = "same in all variants";

/** Accounts, contribution rate and level: tables B 1, B 7, B 8, B 9, B 10. */
function forecast(r, t, put) {
  const { at, year } = r, mediumTerm = (y) => y <= year + 4;
  for (const [figure, n] of Object.entries(t.accounts)) n.forEach((x, i) => put(at.accounts, "table B 1", figure, year + i, x,
    { say: figure === "reserve_months" && i === 4 && t.words.monthsAtEnd !== x && `the text on page ${at.month} says ${t.words.monthsAtEnd}` }));
  for (const [y, { page, cells }] of t.rates) cells[0].trim().split(" ").forEach((x, i) => put(page, "table B 7", "contribution_rate", y, share(number(x)),
    { variant: `pay-${STEPS[Math.floor(i / 3)]}/work-${STEPS[i % 3]}`, say: x.endsWith("*") && "held at 20% by extra federal money" }));
  for (const [page, words, y, variant] of GUARANTEE[year]) {
    put(page, "text", "income_federal_rate_guarantee", y, million(number(find(r, page, words)[1])), { variant, say: TENTHS });
  }
  for (const [y, { page, cells: [rate, , level, adjusted] }] of t.level) {
    const jump = y < 2021 || (year === 2022 && y > 2021) ? "" : "raised by the revision of the pay statistics";
    if (y < year) put(page, "table B 8", "contribution_rate", y, share(number(rate)));
    put(page, "table B 8", "level_before_tax", y, share(number(level)), { say: jump && year === 2022 ? `${jump}; the law leaves this out from 2022 on` : jump });
    if (adjusted) put(page, "table B 8", "level_before_tax_adjusted", y, share(number(adjusted)), { say: "in brackets" });
  }
  // for the medium term table B 1 has the middle variant to the million
  for (const [y, { page, n }] of t.long) STEPS.forEach((work, i) => ["income_total", "spending_total", "reserve"].forEach((figure, k) => {
    if (work !== "middle" || !mediumTerm(y)) put(page, "table B 9", figure, y, million(n[3 * i + k]), { variant: `pay-middle/work-${work}`, say: BILLIONS });
  }));
  for (const [y, { page, n }] of t.federal) if (!mediumTerm(y)) {
    put(page, "table B 10", "balance", y, million(n[2]), { say: BILLIONS });
    put(page, "table B 10", "income_federal", y, million(n[5]), { say: BILLIONS });
  }
  for (const [y, { page, n }] of t.federal) for (const [place, x] of [["DE-W", n[3]], ["DE-E", n[4]]]) {
    put(page, "table B 10", "income_federal_region", y, million(x), { place, say: BILLIONS });
  }
}

/** Which average pay table B 14 means: found by comparing the printed values with the pay growth of table B 12. */
function averagePayNote(report, y) {
  if (report === 2021 && y === 2030) return "provisional value of the year; as printed, up 2.6% and then 3.3% where the text assumes 3.0% for both years";
  if (report === 2020 && y > 2021) return "expected final value, grows with pay per employee";
  return "provisional value of the year, not the final one: last known pay plus twice its last rise";
}

/** Pension values, rises, average pay and income limits: tables B 14 and C 1, for 2020 also B 2 and B 3; ageing factor. */
function values(r, t, put) {
  const { at, year } = r;
  for (const [y, { page, cells: [pay, value, rise, limit] }] of t.average) {
    const say = y === year ? IN_FORCE : year === 2022 && y === 2025 && "lifted to hold the guaranteed level of 48%";
    const line = (figure, about, x, note) => put(page, "table B 14", figure, about, x, { place: placeOf(figure, y), say: note });
    line("average_pay", y, number(pay), averagePayNote(year, y));
    line("pension_value", july(y), number(value), say);
    if (rise) line("pension_increase", july(y), share(number(rise)), say);
    line("ceiling", y, number(limit));
  }
  for (const [y, [west, east]] of t.value) {
    const alreadyThere = y >= year && placeOf("pension_value", y) === "DE-W";
    if (!alreadyThere) put(at.value, "table C 1", "pension_value", july(y), west, { place: "DE-W" });
    put(at.value, "table C 1", "pension_value", july(y), east, { place: "DE-E", say: y === year && IN_FORCE });
  }
  for (const [place, n] of Object.entries(t.rises ?? {})) {
    const [page, table] = place === "DE-W" ? [at.west, "table B 2"] : [at.east, "table B 3"];
    n.forEach((x, i) => put(page, table, "pension_increase", july(year + i), share(x), { place, say: i === 0 && IN_FORCE }));
  }
  t.health?.["DE-W"].forEach((x, i) => put(at.west, "table B 2", "health_subsidy_rate", year + i, share(x), { say: "same in table B 3 for the East" }));
  const table = `table B ${year === 2022 ? 16 : 17}`;
  for (const [y, { page, cells }] of t.ratio) {
    ["equivalent_contributors", "equivalent_pensioners", "pensioners_per_contributor"].forEach((figure, i) => put(page, table, figure, y, number(cells[i])));
    put(page, table, "ageing_factor", july(y), number(cells[3]));
  }
}

/** Growth of pay and of employees: tables B 12 and B 13 and the rules in the text for the years after them and for the low and the high variants. */
function growth(r, t, put) {
  const { at, year, last } = r, w = t.words;
  const inTables = [["pay_growth", "DE", at.pay, "table B 12", (y) => number(t.pay.get(y).cells[0])],
    ["insured_pay_growth", "DE-W", at.insured, "table B 13", (y) => t.insured.get(y)[0], "2.9%"],
    ["insured_pay_growth", "DE-E", at.insured, "table B 13", (y) => t.insured.get(y)[1], "3.6%"]];
  for (const [figure, place, page, table, printed, without] of inTables) for (const y of years(year - 1, last)) {
    const early = y < w.laterFrom, middle = early ? printed(y) : w.later;
    const revised = y === 2019 && without && `lowered by the revision of the pay statistics; ${without} without it`;
    if (early) put(page, table, figure, y, share(middle), { place, say: revised });
    else put(at.payLater, "text", figure, y, share(middle), { place, say: `one rate for East and West every year from ${w.laterFrom}` });
    if (y >= w.payApart) for (const [pay, step] of [["low", -1], ["high", 1]]) put(at.payLater, "worked out", figure, y, share(middle + step),
      { place, variant: `pay-${pay}/work-middle`, say: `middle ${step < 0 ? "minus" : "plus"} one point from ${w.payApart} on; rule in the text; ${SAME} of work` });
  }
  for (const [y, { page, cells }] of t.pay) {
    put(page, "table B 12", "employees_growth", y, share(number(cells[1])));
    put(page, "table B 12", "unemployed", y, number(cells[2]));
    if (y >= w.workApart) for (const [work, step] of [["low", -0.5], ["high", 0.5]]) put(at.workApart, "worked out", "employees_growth", y,
      share(number(cells[1]) + step), { variant: `pay-middle/work-${work}`,
        say: `middle ${step < 0 ? "minus" : "plus"} half a point from ${w.workApart} to ${year + 4}; rule in the text; the gap then closes until ${last}` });
  }
  for (const [y, n] of t.insured) [0, 1].forEach((i) => put(at.insured, "table B 13", "insured_employees_growth", y, share(n[2 + i]), { place: i ? "DE-E" : "DE-W" }));
}

/** Employees at the start and at the end, life expectancy, migration: all from the text. */
function people(r, t, put) {
  const { at, year, last } = r, w = t.words, where = at.jobs.length > 1 && `pages ${at.jobs.join(" and ")}`, page = at.jobs.at(-1);
  const employees = (y, work, n, say) => {
    const variant = `pay-middle/work-${work}`, notes = (...x) => ({ variant, say: [...x, say, where].filter(Boolean).join("; ") });
    if (n.length > 1) n.forEach((x, i) => put(page, "text", "employees_level_region", y, million(x), { ...notes(), place: i ? "DE-E" : "DE-W" }));
    put(page, n.length > 1 ? "worked out" : "text", "employees_level", y, million(add(n)), notes(n.length > 1 && "West plus East, both rounded to 0.1 million"));
  };
  employees(year, "middle", w.start, "start; same in all variants");
  STEPS.forEach((work, i) => employees(last, work, w.end[i]));
  put(at.people, "text", "life_expectancy_65_men", w.lifeYear, w.men, { say: SAME });
  put(at.people, "text", "life_expectancy_65_women", w.lifeYear, w.women, { say: SAME });
  put(at.people, "text", "net_migration_assumed", last, w.migration, { say: `every year in the long run${year === 2022 ? "; reached in 2030" : ""}; ${SAME}` });
  const births = year === 2022 ? "reached in 2030" : "held constant";
  put(at.people, "text", "children_per_woman_assumed", last, w.births, { say: `long-run value; ${births}; ${SAME}` });
  if (year === 2022) put(42, "text", "children_per_woman_assumed", 2022, number(find(r, 42, /Geburtenziffer im Jahr 2022 von ([\d,]+)/)[1]),
    { say: "then rises evenly to 1.55 in 2030" });
  const near = (p, y, words, factor, say) => put(p, "text", "net_migration_near_years", y, Math.round(factor * number(find(r, p, words)[1])), { say });
  if (year === 2020) near(104, 2020, /für das Jahr 2020 um 30 Prozent zurückgenommen und auf etwa ([\d.]+)/, 1, "from the opinion of the Sozialbeirat in the same paper");
  if (year === 2022) near(42, 2022, /für das Jahr 2022 vorsichtig von ([\d,]+) Mio\. Personen/, 1e6);
  if (year === 2022) near(42, 2023, /Nettozuwanderung bei ([\d.]+), die bis 2030 linear auf 250\.000 absinkt/, 1, "then falls evenly to 250000 in 2030");
}

/** The closed years of the annex, and what the text says about parts of the federal money. */
function results(r, t, put) {
  const { at, year } = r, w = t.words;
  for (const [figure, { page, n }] of Object.entries(t.closed)) n.forEach((x, i) => put(page, `annex ${page === 100 ? 15 : 14}`, figure, year - 3 + i, x));
  put(at.month, "text", "reserve_months", year - 1, w.months);
  for (const [figure, n] of Object.entries(w.past)) put(at.past, "text", figure, year - 1, million(add(n)), { say: TENTHS });
  for (const [figure, n] of Object.entries(w.now)) {
    if (n.length > 1) n.forEach((x, i) => put(at.money[0], "text", `${figure}_region`, year, million(x), { place: i ? "DE-E" : "DE-W", say: TENTHS }));
    const say = n.length > 1 ? `West ${n[0].toFixed(1)} plus East ${n[1].toFixed(1)} billion` : TENTHS;
    put(at.money[/children|general/.test(figure) ? 0 : 1], n.length > 1 ? "worked out" : "text", figure, year, million(add(n)), { say });
  }
}

/** All lines of one report. Years before the running year are `actual`; the running year belongs to the forecast. */
function figures(r, t) {
  const out = [];
  const put = (page, table, figure, about, value, { place = "DE", variant, say } = {}) => out.push({
    doc: r.doc, figure, place, variant: variant ?? (Number(String(about).slice(0, 4)) < r.year ? "actual" : MIDDLE), about, value, page,
    note: [table, r.typed(page) && "typed from the picture", say].filter(Boolean).join("; "),
  });
  for (const part of [forecast, values, growth, people, results]) part(r, t, put);
  return out;
}

// --- checks ---

const checked = new Map();
/** `gaps` are all differences found, `allowed` is what rounding explains. A check without anything to compare fails. */
function check(doc, what, gaps, allowed) {
  const worst = gaps.length ? Math.max(...gaps.map(Math.abs)) : Infinity, sofar = checked.get(what) ?? { count: 0, worst: 0, failed: [] };
  const failed = worst <= allowed + 1e-9 ? sofar.failed : [...sofar.failed, doc];
  checked.set(what, { allowed, count: sofar.count + gaps.length, worst: Math.max(worst, sofar.worst), failed });
}

function checkAccounts(r, t, same) {
  const { year } = r, a = t.accounts, c = Object.fromEntries(Object.entries(t.closed).map(([f, { n }]) => [f, n])), w = t.words;
  for (const [name, x] of [["B 1", a], ["closed years", c]]) {
    const span = x.balance.map((_, i) => i), items = (kind) => Object.keys(x).filter((f) => f.startsWith(kind) && f !== `${kind}_total`);
    for (const kind of ["income", "spending"]) {
      same(`${name}: ${kind} items add up to the total`, span.map((i) => add(items(kind).map((f) => x[f][i])) - x[`${kind}_total`][i]), 3);
    }
    same(`${name}: income minus spending is the balance`, span.map((i) => x.income_total[i] - x.spending_total[i] - x.balance[i]), 1);
  }
  same("B 1: reserve moves by the printed change", a.reserve.map((x, i) => x - (a.reserve[i - 1] ?? c.reserve[2]) - a.reserve_change[i]), 1);
  same("B 1: reserve divided by a month of own spending gives the months", a.reserve.map((x, i) => x / a.month_own_spending[i] - a.reserve_months[i]), 0.0051);
  // own spending is all spending without the general subsidy and the refunds (section 158); the text gives that subsidy only for the running year
  const general = a.spending_total[0] - 12 * a.month_own_spending[0] - a.income_other_refunds[0] - a.income_from_miners[0];
  same("B 1: a month of own spending fits the general subsidy in the text", [general - million(add(w.now.income_federal_general))], 150);
  const federal = (part) => add(["general", "additional", "raised"].map((k) => million(add(part[`income_federal_${k}`]))));
  same("text: parts of the federal money add up to the total", [federal(w.now) - a.income_federal[0], federal(w.past) - c.income_federal[2]], 200);
  checkLongTerm(r, t, same);
}

function checkLongTerm(r, t, same) {
  const a = t.accounts, all = years(r.year, r.last), long = (y, k) => t.long.get(y).n[k], fed = (y, k) => t.federal.get(y).n[k];
  const twice = (y) => [[long(y, 3), a.income_total], [long(y, 4), a.spending_total], [long(y, 5), a.reserve], [fed(y, 2), a.balance], [fed(y, 5), a.income_federal]];
  same("B 9 and B 10 are B 1 in billions, middle variant", years(r.year, r.year + 4).flatMap((y, i) => twice(y).map(([x, exact]) => million(x) - exact[i])), 60);
  same("B 10: balance is that of B 9, in billions", all.map((y) => long(y, 3) - long(y, 4) - fed(y, 2)), 0.15);
  same("B 10: West and East add up to Germany, in billions", all.flatMap((y) => [0, 3].map((k) => fed(y, k) + fed(y, k + 1) - fed(y, k + 2))), 0.15);
  same("B 10: federal money as a share of spending, in points", all.map((y) => (100 * fed(y, 5)) / long(y, 4) - fed(y, 6)), 0.08);
  // every year the reserve gains more than income minus spending; that has nothing to do with employment, so it has to be the same in all three variants
  const gaps = all.slice(1).flatMap((y) => [0, 6].map((k) => extra(t, y, k) - extra(t, y, 3)));
  same("B 9: reserve moves with the balance plus the same extra in all variants of work, in billions", gaps, 0.4);
}
/** What the reserve gains beyond income minus spending in table B 9; k is 0, 3 or 6 for low, middle, high employment. */
const extra = (t, y, k) => t.long.get(y).n[k + 2] - t.long.get(y - 1).n[k + 2] - (t.long.get(y).n[k] - t.long.get(y).n[k + 1]);

function checkRates(r, t, same) {
  const { year, last } = r, all = years(year, last), rate = (y, i) => number(t.rates.get(y).cells[0].trim().split(" ")[i]);
  const elsewhere = [...t.rateNow.map((x, i) => x - rate(year + i, 4)), ...all.map((y) => number(t.level.get(y).cells[0]) - rate(y, 4))];
  same("contribution rate of the middle variant is the same in B 1, B 7 and B 8", elsewhere, 0);
  same("B 7: low employment never needs a lower rate than high", all.flatMap((y) => [0, 1, 3, 4, 6, 7].map((i) => Math.max(0, rate(y, i + 1) - rate(y, i)))), 0);
  same("B 7: low pay never needs a lower rate than high", all.flatMap((y) => [0, 1, 2, 3, 4, 5].map((i) => Math.max(0, rate(y, i + 3) - rate(y, i)))), 0);
  const stars = all.flatMap((y) => t.rates.get(y).cells[0].trim().split(" ").flatMap((x, i) => (x.endsWith("*") ? `${y} ${i}` : [])));
  const inText = GUARANTEE[year].map(([, , y, variant]) => `${y} ${variant === "pay-low/work-low" ? 0 : 3}`);
  same("B 7: a star wherever the text names extra federal money", [stars.sort().join() === inText.sort().join() ? 0 : 1], 0);
}

function checkValues(r, t, same) {
  const { year, last } = r, all = years(year, last);
  const west = (y) => (t.average.has(y) ? number(t.average.get(y).cells[1]) : t.value.get(y)[0]);
  same("pension value West is the same in B 14 and C 1", [...t.value].filter(([y]) => y >= year).map(([y, [x]]) => x - west(y)), 0);
  same("C 1: East as a share of West, in points", [...t.value.values()].map(([w, e, ratio]) => (100 * e) / w - ratio), 0.06);
  same("B 8: standard pension is 45 times the pension value", years(2017, last).map((y) => number(t.level.get(y).cells[1]) - 45 * west(y)), 0.51);
  const fromB2 = Object.values(t.rises ?? {}).flatMap((n, k) => n.map((x, i) => [x, t.value.get(year + i)[k], t.value.get(year + i - 1)[k]]));
  const fromB14 = [...t.average].filter(([, { cells }]) => cells[2]).map(([y, { cells }]) => [number(cells[2]), west(y), west(y - 1)]);
  const rises = [...fromB2, ...fromB14]; // the report of 2021 prints none
  if (year !== 2021) same("rises match the pension values, in points", rises.map(([x, now, before]) => 100 * (now / before - 1) - x), 0.02);
  same("B 14: twelve monthly limits are a yearly one", [...t.average.values()].map(({ cells }) => 12 * number(cells[4]) - number(cells[3])), 0);
  const q = (y, i) => number(t.ratio.get(y).cells[i]);
  same("ageing table: ratio is pensioners per contributor", all.map((y) => q(y, 1) / q(y, 0) - q(y, 2)), 0.0001);
  const factor = (y) => 1 + 0.25 * (1 - q(y - 1, 2) / q(y - 2, 2));
  same("ageing table: factor follows from the ratios (weight 0.25)", years(year + 2, last).map((y) => factor(y) - q(y, 3)), 0.0001);
  if (t.health) same("health subsidy is the same in B 2 and B 3", t.health["DE-W"].map((x, i) => x - t.health["DE-E"][i]), 0);
}

function checkAgainstReportBefore(r, t, before, same) {
  const closed = Object.keys(t.closed).flatMap((f) => [0, 1].map((i) => t.closed[f].n[i] - before.closed[f].n[i + 1]));
  same("closed years are the same in the next report", closed, 0);
  const cell = (table, y, i) => number(table.level.get(y).cells[i]);
  same("B 8: past years are the same in the next report", years(2008, r.year - 2).flatMap((y) => [0, 1, 2].map((i) => cell(t, y, i) - cell(before, y, i))), 0);
}

/** Units and limits come from the lists of names. A line with an unknown name, a value outside the limits or a key that is there twice is refused. */
function fit(rows) {
  const cells = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1]);
  const lists = readdirSync(FACTS).filter((f) => /^names.*\.csv$/.test(f)).map((f) => readFileSync(join(FACTS, f), "utf8"));
  const names = new Map(lists.flatMap((text) => text.trim().split("\n").slice(1).map(cells)).map((n) => [n[0], n])), seen = new Set();
  for (const x of rows) {
    const [, unit, min, max] = names.get(x.figure) ?? [], key = [x.doc, x.figure, x.place, x.variant, x.about].join(" ");
    if (!unit) throw new Error(`no name ${x.figure}`);
    if (!Number.isFinite(x.value) || x.value < Number(min) || x.value > Number(max)) throw new Error(`${key}: ${x.value} is not within ${min} to ${max}`);
    if (seen.has(key)) throw new Error(`${key} is there twice`);
    seen.add(key);
    x.unit = unit;
  }
}

/** Date and number of the paper come from its first page, the date of the economic assumptions is looked up in the text. */
function documentOf(r) {
  const [, day, month, year] = find(r, 1, /Wahlperiode (\d\d)\.(\d\d)\.(\d{4})/);
  if (find(r, 1, /Drucksache (\S+)/)[1] !== r.paper) throw new Error(`${r.url} is not paper ${r.paper}`);
  find(r, r.at.pay, new RegExp(`Vorausschätzungen“ vom ${r.assumptions.replace(" October", ". Oktober")}`));
  return {
    doc: r.doc, title: `Rentenversicherungsbericht ${r.year}, Bundestag paper ${r.paper}; economic assumptions of ${r.assumptions}`,
    published: `${year}-${month}-${day}`, entered: "2026-12-25", url: r.url, mark: "as published then",
    read_by: `Claude Opus 5.6 (script${r.year === 2021 ? "; most tables of part B typed from pictures" : ""})`, checked_by: "second reader 2026-12-25",
  };
}

const tables = REPORTS.map(read), rows = REPORTS.flatMap((r, i) => figures(r, tables[i])), documents = REPORTS.map(documentOf);
fit(rows);
REPORTS.forEach((r, i) => {
  const same = (what, gaps, allowed) => check(r.doc, what, gaps, allowed);
  for (const part of [checkAccounts, checkRates, checkValues]) part(r, tables[i], same);
  if (i) checkAgainstReportBefore(r, tables[i], tables[i - 1], same);
});
for (const [what, { count, worst, allowed, failed }] of checked) {
  console.log(`${failed.length ? `FAILED (${failed})` : "ok"}  ${what}: ${count} compared, largest gap ${tidy(worst)}, allowed ${allowed}`);
}
const range = (list) => `${tidy(Math.min(...list))} to ${tidy(Math.max(...list))}`;
const inB1 = tables.flatMap((t) => t.accounts.reserve_change.map((x, i) => x - t.accounts.balance[i]));
const inResults = tables.flatMap(({ closed: { reserve, balance } }) => [1, 2].map((i) => reserve.n[i] - reserve.n[i - 1] - balance.n[i]));
const later = REPORTS.flatMap((r, i) => years(r.year + 5, r.last).map((y) => extra(tables[i], y, 3)));
console.log(`found  every year the reserve gains more than income minus spending: ${range(inResults)} million in closed years, ${range(inB1)} million in B 1, `
  + `${range(later)} billion after the medium term`);
if ([...checked.values()].some((x) => x.failed.length)) {
  console.error("nothing written");
  process.exit(1);
}

const cell = (x) => (/[",\n]/.test(String(x)) ? `"${String(x).replaceAll('"', '""')}"` : String(x));
const save = (folder, head, list) =>
  writeFileSync(join(FACTS, folder, `${GROUP}.csv`), `${[head, ...list.map((x) => head.map((h) => cell(x[h])))].map((x) => x.join(",")).join("\n")}\n`);
save("figures", ["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"], rows);
save("documents", ["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"], documents);
console.log(`${rows.length} figures written: ${REPORTS.map((r) => `${rows.filter((x) => x.doc === r.doc).length} from ${r.doc}`).join(", ")}`);
