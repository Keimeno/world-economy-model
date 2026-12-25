// Reads the pension reports of the German government of 2005 to 2008 (Rentenversicherungsbericht) and writes their figures.
//   node data/facts/de-pensions/extract/rvb-2005-2008.mjs             reads and checks; writes only if every check holds
//   node data/facts/de-pensions/extract/rvb-2005-2008.mjs show 2005   prints the tables of one report as they were read, to compare them with the pictures
// No number is typed. rvb-2005-2008.where.mjs says where each table and sentence stands and in which order its numbers come. A wrong order cannot pass: every
// cell has a look and a range, all numbers of a table have to be used, only one reading may fit, and tables are checked by their sums and against each other.
import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { csv, readCsv } from "../../../../tools/notes.mjs";
import { pages } from "../../../../tools/source.mjs";
import { ITEMS, MIDDLE, NEW_NAMES, ORDER, REPORTS, SAID, STEPS, german } from "./rvb-2005-2008.where.mjs";

const CHECKED = "second reader 2026-12-25"; // compared with the pictures of the pages; empty it when the reading of a table changes
const GROUP = "rvb-2005-2008", HOME = join(import.meta.dirname, "..");
const LETTERS = "abcdefghijk", FIVE = [1, 2, 3, 4, 5], FIFTEEN = Array.from({ length: 15 }, (_, i) => i + 1);
const NINE = STEPS.flatMap((pay) => STEPS.map((work) => `pay-${pay}/work-${work}`)); // from column to column employment changes first, then pay
const tidy = (x) => Number(x.toFixed(6)), total = (list) => list.reduce((a, b) => a + (b ?? 0), 0);

const files = globSync("names*.csv", { cwd: HOME }).filter((f) => f !== `names-${GROUP}.csv`).sort();
const names = new Map(files.flatMap((f) => readCsv(readFileSync(join(HOME, f), "utf8"))).map((n) => [n.figure, { unit: n.unit, min: Number(n.min), max: Number(n.max) }]));
const ours = NEW_NAMES.filter(([figure]) => !names.has(figure)); // the loader refuses a name that is defined twice
for (const [figure, unit, min, max] of ours) names.set(figure, { unit, min, max });

const rows = [], held = [], tables = [], checks = new Map();

// ---------- Reading a table ----------

const LOOKS = { year: /^20\d\d$/, date: /^01\.07\.20\d\d$/, percent: /^-?\d{1,2},\d{1,2}$/, one: /^-?\d{1,3},\d$/, two: /^\d{1,2},\d\d$/, four: /^\d,\d{4}$/,
  whole: /^\d{1,3}(\.\d{3})?$/, spaced: /^(0|-?[1-9]\d{0,3})$/ };
const NUMBER = /^(-|-?\d{1,3}(\.\d{3})+|-?\d+(,\d+)?|01\.07\.\d{4})$/;
/** A column: the look of its numbers, the figure it holds, the factor to the unit of the figure, and the range, which is that of the figure unless given. */
const col = (look, figure, { factor = 1, min = names.get(figure)?.min, max = names.get(figure)?.max } = {}) => ({ look, figure, factor, min, max });
const PER_CENT = { factor: 0.01 }, BILLION = { factor: 1000 };

/** All numbers after a mark up to the next word. With `signs`, a sign that stands apart is joined to its number. */
function numbers(text, mark, signs = false) {
  const hit = mark.exec(text);
  if (!hit) throw new Error(`mark not found: ${mark}`);
  const rest = text.slice(hit.index + hit[0].length).trimStart();
  const tokens = (signs ? rest.replace(/[–-] (?=\d)/g, "-").replace(/\+ ?(?=\d)/g, "") : rest).split(" "), end = tokens.findIndex((t) => !NUMBER.test(t));
  return end < 0 ? tokens : tokens.slice(0, end);
}

function cells(order) {
  return order.split(" ").flatMap((part) => {
    if (/^x\d+$/.test(part)) return Array(Number(part.slice(1))).fill({ letter: "x" });
    const [, letters, from, to = from] = /^([A-Za-z]+)(\d+)(?:-(\d+))?$/.exec(part), years = Array.from({ length: to - from + 1 }, (_, i) => Number(from) + i);
    return years.flatMap((year) => [...letters].map((letter) => ({ letter, year })));
  });
}

/** Puts the numbers into the cells: values[letter][year]. "167 976" can be one number or two, so all readings are tried, and exactly one has to fit. */
function place(title, tokens, order, columns, fits = () => true) {
  const list = cells(order), found = [], values = {};
  const step = (t, c) => {
    if (found.length > 1) return;
    if (c === list.length) return void (t === tokens.length && fits(values) && found.push(structuredClone(values)));
    const { letter, year } = list[c];
    if (letter === "x") return void (t < tokens.length && step(t + 1, c + 1));
    for (const value of readings(tokens, t, columns[letter])) {
      (values[letter] ??= [])[year] = value.number;
      step(t + value.width, c + 1);
    }
  };
  step(0, 0);
  if (found.length !== 1) throw new Error(`${title}: ${found.length ? "more than one reading fits" : "no reading fits"} (${tokens.length} numbers for ${list.length} cells)`);
  tables.push({ title, columns, values: found[0] });
  return found[0];
}

/** What can start at this token in this column: one number, or one written with a space, as in "167 976". */
function readings(tokens, t, { look, factor, min, max }) {
  const [first, second] = tokens.slice(t, t + 2), out = [];
  if (!first || !LOOKS[look].test(first)) return out;
  out.push({ width: 1, number: look === "date" ? Number(first.slice(6)) : tidy(german(first) * factor) });
  if (look === "spaced" && /^-?\d{1,3}$/.test(first) && /^\d{3}$/.test(second ?? "")) out.push({ width: 2, number: german(first + second) });
  return out.filter(({ number }) => number >= min && number <= max);
}

/** Three closed years of one insurance from the annex table, which shows three insurances side by side. "-" is an empty cell. */
function triples(tokens, wanted, figures) {
  if (tokens.length % 3) throw new Error(`annex table: ${tokens.length} numbers do not make rows of three`);
  return Object.fromEntries(figures.map((figure, i) => [figure, tokens.slice((wanted[i] - 1) * 3, wanted[i] * 3).map((t) => (t === "-" ? null : german(t)))]));
}

/** Counts a check and keeps the largest distance and every failure. */
function near(name, where, got, wanted, allowed) {
  const check = checks.get(name) ?? { done: 0, worst: 0, allowed, failed: [] }, distance = Math.abs(got - wanted);
  checks.set(name, check);
  check.done += 1;
  check.allowed = Math.max(check.allowed, allowed);
  check.worst = Math.max(check.worst, distance);
  if (!(distance <= allowed + 1e-9)) check.failed.push(`${where}: ${tidy(got)} against ${tidy(wanted)}`);
}

// ---------- One report ----------

async function open(first, r) {
  const doc = `rvb-${first}`, text = new Map((await pages(r.url)).map((p) => [p.page, p.text.replace(/\s+/g, " ")])), at = (y) => first + y - 1;
  const front = text.get(1).replaceAll(" ", "");
  if (!front.includes(`Drucksache${r.paper}`) || !front.includes(r.published.split("-").reverse().join("."))) throw new Error(`${doc}: another paper or date on the front page`);
  const add = (figure, where, variant, about, value, page, ...notes) => {
    if (value === null || value === undefined) return;
    const { unit, min, max } = names.get(figure), more = r.notes[`${figure} ${about}`] ?? r.notes[figure];
    (value < min || value > max ? held : rows).push([doc, figure, where, variant, String(about), String(tidy(value)), unit, page, [...notes, more].filter(Boolean).join("; ")]);
  };
  return { first, r, doc, text, at, july: (y) => `${at(y)}-07-01`, on: (key) => text.get(r.page[key]), add };
}

const yearColumn = (c) => col("year", "year", { min: c.first, max: c.first + 14 });
const yearsRight = (c, title, list, first = c.first) => list.filter(Boolean).forEach((year, i) => near("years stand where they should", `${c.doc} ${title}`, year, first + i, 0));

/** Table B 1 for Germany, B 2 for the West or B 3 for the East. The limits of names.csv are meant for Germany, so lower ones hold for a part of it. */
function accounts(c, key, incomeOrder, spendingOrder) {
  const t = c.on(key), title = `${c.doc} ${key}`, low = (figure) => names.get(figure).min * (key !== "germany" && names.get(figure).min > 0 ? 0.1 : 1);
  const money = (figure) => col("spaced", figure, { min: low(figure) }), line = (mark, figure) => place(`${title}, ${figure}`, numbers(t, mark, true), "a1-5", { a: money(figure) }).a;
  const header = /((?:20\d\d ){5})(?:Erforderlicher|Entwicklung der beitragspflichtigen)/.exec(t)[1].trim().split(" ").map(Number);
  yearsRight(c, key, header);
  const sums = { income: line(/ Einnahmen insgesamt (?=\d)/, "income_total"), spending: line(/ Ausgaben insgesamt (?=\d)/, "spending_total"),
    balance: line(/ Einnahmen - Ausgaben (?=-? ?\d)/, "balance") };
  const sumOf = (side, v, y) => total(ITEMS[side].map((_, i) => v[LETTERS[i]][y]));
  const items = (side, mark, order) => place(`${title}, ${side}`, numbers(t, mark, true), order, Object.fromEntries(ITEMS[side].map((f, i) => [LETTERS[i], money(f)])),
    (v) => FIVE.every((y) => Math.abs(sumOf(side, v, y) - sums[side][y]) <= 3));
  const a = { income: items("income", / sonstige Einnahmen (?=\d)/, incomeOrder), spending: items("spending", / sonstige Ausgaben (?=\d)/i, spendingOrder), sums };
  for (const y of FIVE) {
    for (const side of ["income", "spending"]) near("items of income and spending add up to the totals (million)", `${title} ${side} ${c.at(y)}`, sumOf(side, a[side], y), sums[side][y], 3);
    near("income minus spending is the balance (million)", `${title} ${c.at(y)}`, sums.income[y] - sums.spending[y], sums.balance[y], 2); // printed that way, seen on the page
  }
  return a;
}

// The reports print parts that miss Germany by up to 3 million (looked up on the pages of 2005 and 2008); a misread digit would be further off.
const PARTS = 3;

function mediumTerm(c) {
  const { r, doc, at } = c, de = accounts(c, "germany", ORDER.income, ORDER.spending), page = r.page.germany;
  const west = accounts(c, "west", ORDER.income, r.order.westSpending), east = accounts(c, "east", r.order.eastIncome, r.order.eastSpending);
  const assets = place(`${doc} germany, assets`, numbers(c.on("germany"), /Nachhaltigkeitsrücklage in Monatsausgaben (?=\d)/, true), "abcd1-5",
    Object.fromEntries(ITEMS.assets.map((f, i) => [LETTERS[i], col(i < 3 ? "spaced" : "two", f)])), (v) => FIVE.every((y) => Math.abs(v.a[y] / v.c[y] - v.d[y]) <= 0.0051));
  for (const y of FIVE) {
    for (const side of ["income", "spending"]) {
      ITEMS[side].forEach((f, i) => {
        const letter = LETTERS[i];
        c.add(f, "DE", MIDDLE, at(y), de[side][letter][y], page, "B 1");
        near("West plus East is Germany, every item and total (million)", `${doc} ${f} ${at(y)}`, west[side][letter][y] + east[side][letter][y], de[side][letter][y], PARTS);
      });
      c.add(`${side}_total`, "DE", MIDDLE, at(y), de.sums[side][y], page, "B 1");
    }
    for (const line of ["income", "spending", "balance"]) {
      near("West plus East is Germany, every item and total (million)", `${doc} ${line} ${at(y)}`, west.sums[line][y] + east.sums[line][y], de.sums[line][y], PARTS);
    }
    c.add("balance", "DE", MIDDLE, at(y), de.sums.balance[y], page, "B 1");
    ITEMS.assets.forEach((f, i) => c.add(f, "DE", MIDDLE, at(y), assets[LETTERS[i]][y], page, "B 1"));
    near("reserve divided by a month of own spending is the reserve in months", `${doc} ${at(y)}`, assets.a[y] / assets.c[y], assets.d[y], 0.0051);
    if (y > 1) near("reserve minus the reserve of the year before is the change (million)", `${doc} ${at(y)}`, assets.a[y] - assets.a[y - 1], assets.b[y], 1);
  }
  const heads = { west: assumptions(c, "west", "DE-W", "B 2"), east: assumptions(c, "east", "DE-E", "B 3") };
  return { ...de, assets, heads, rate: place(`${doc} germany, rate`, numbers(c.on("germany"), /Erforderlicher Beitragssatz in % /), "a1-5", { a: col("one", "contribution_rate", PER_CENT) }).a };
}

/** The lines above the accounts of West and East: growth, unemployed, rate, rise of the pension value, health subsidy. */
function assumptions(c, key, where, table) {
  const h = place(`${c.doc} ${key}, assumptions`, numbers(c.on(key), /KVdR-Zuschuss in % /, true), "abcdef1-5", { a: col("percent", "insured_pay_growth", PER_CENT),
    b: col("percent", "contributors_growth", PER_CENT), c: col("spaced", "unemployed"), d: col("percent", "contribution_rate", PER_CENT), e: col("percent", "pension_increase", PER_CENT),
    f: col("percent", "health_subsidy_rate", PER_CENT) });
  for (const y of FIVE) for (const [figure, letter, about] of [["insured_pay_growth", "a", c.at(y)], ["contributors_growth", "b", c.at(y)], ["unemployed", "c", c.at(y)],
    ["pension_increase", "e", c.july(y)], ["health_subsidy_rate", "f", c.at(y)]]) c.add(figure, where, MIDDLE, about, h[letter][y], c.r.page[key], table);
  return h;
}

function nineRates(c, medium) {
  const v = place(`${c.doc} rates`, numbers(c.on("rates"), /b 1 2 3 1 2 3 1 2 3 /), ORDER.rates,
    { Y: yearColumn(c), ...Object.fromEntries(NINE.map((_, i) => [LETTERS[i], col("one", "contribution_rate", PER_CENT)])) });
  yearsRight(c, "rates", v.Y);
  for (const y of FIFTEEN) {
    NINE.forEach((variant, i) => c.add("contribution_rate", "DE", variant, c.at(y), v[LETTERS[i]][y], c.r.page.rates, "B 7"));
    for (const [low, high] of ["ac", "df", "gi"]) near("low employment never needs a lower rate than high employment", `${c.doc} ${c.at(y)}`,
      Math.max(0, v[high][y] - v[low][y]), 0, c.r.oddRates === c.at(y) ? 0.0021 : 0);
    if (y <= 5) for (const [table, rate] of [["B 1", medium.rate], ["B 2", medium.heads.west.d], ["B 3", medium.heads.east.d]]) sameRate(c, table, y, rate[y], v.e[y]);
  }
  return v;
}
const sameRate = (c, table, y, rate, wanted) => near("rates of the middle variant agree between tables", `${c.doc} ${table} ${c.at(y)}`, rate, wanted, 0);

function levelAndValues(c, medium, rates) {
  const { r, doc, at, july } = c, note = `${r.table.pay}, West`;
  const level = place(`${doc} level`, numbers(c.on("level"), /Gesamtversorgungsniveau vor Steuern? für Zugang in % /), r.order.level,
    { Y: yearColumn(c), r: col("one", "contribution_rate", PER_CENT), s: col("whole", "standard pension a month", { min: 1000, max: 2000 }), l: col("one", "level_before_tax", PER_CENT) });
  const pay = place(`${doc} pay, West`, numbers(c.on("pay"), /Betrag\/Jahr Betrag\/Jahr Betrag\/Jahr Betrag\/Monat /), r.order.pay,
    { Y: yearColumn(c), p: col("spaced", "average_pay"), v: col("two", "pension_value"), b: col("spaced", "ceiling"), m: col("spaced", "ceiling a month", { min: 4000, max: 9000 }) });
  const values = place(`${doc} values, one year earlier`, numbers(c.on("values"), / in Euro in Euro in % /), "D1-6 w1-6 e1-6 x6",
    { D: col("date", "1 July", { min: c.first - 1, max: c.first + 4 }), w: col("two", "pension_value"), e: col("two", "pension_value") });
  yearsRight(c, "level", level.Y);
  yearsRight(c, "pay", pay.Y);
  yearsRight(c, "values", values.D, c.first - 1);
  for (const y of FIFTEEN) {
    c.add("level_before_tax", "DE", MIDDLE, at(y), level.l[y], r.page.level, "B 8");
    c.add("pension_value", "DE-W", MIDDLE, july(y), pay.v[y], r.page.pay, note);
    c.add("average_pay", "DE-W", MIDDLE, at(y), pay.p[y], r.page.pay, note, "section 69 SGB VI");
    c.add("ceiling", "DE-W", MIDDLE, at(y), pay.b[y], r.page.pay, note);
    sameRate(c, "B 8", y, level.r[y], rates.e[y]);
    near("45 points times the pension value is the standard pension (euros a month)", `${doc} ${at(y)}`, 45 * pay.v[y], level.s[y], 0.51);
    near("the yearly income limit is twelve times the monthly one", `${doc} ${at(y)}`, 12 * pay.m[y], pay.b[y], 0);
  }
  for (const y of FIVE) {
    c.add("pension_value", "DE-E", MIDDLE, july(y), values.e[y + 1], r.page.values, "C 1");
    near("pension values of two tables agree", `${doc} ${at(y)}`, values.w[y + 1], pay.v[y], 0);
    for (const [key, v] of [["west", values.w], ["east", values.e]]) near("printed rises match the pension values (share)", `${doc} ${key} ${at(y)}`, v[y + 1] / v[y] - 1, medium.heads[key].e[y], 0.00035);
  }
  for (const y of [0, 1]) { // the reports came out after 1 July of their first year
    c.add("pension_value", "DE-W", "actual", july(y), values.w[y + 1], r.page.values, "C 1");
    c.add("pension_value", "DE-E", "actual", july(y), values.e[y + 1], r.page.values, "C 1");
  }
  netPension(c, values);
  return pay;
}

/** Table C 2: what is left of 45 points a month, from the 1 July before the report on. */
function netPension(c, values) {
  const t = c.text.get(c.r.page.values).split("Verfügbare Eckrente")[1], found = [...t.matchAll(/(?<![\d,])(?:1 )?\d{3},\d\d(?!\d)/g)].slice(0, 12).map(([n]) => german(n));
  const dates = [...t.matchAll(/01\.07\.(20\d\d)/g)].map((m) => Number(m[1])), ratios = numbers(t, /(?:1 )?\d{3},\d\d (?=\d\d,\d )/).slice(0, 6).map(german);
  if (found.length !== 12 || dates.length !== 6 || ratios.length !== 6) throw new Error(`${c.doc}: table C 2 not read`);
  yearsRight(c, "net pension", dates, c.first - 1);
  dates.forEach((year, i) => {
    near("net pension in the East divided by the West is the printed ratio", `${c.doc} ${year}`, found[i + 6] / found[i], ratios[i] / 100, 0.0006);
    [["DE-W", found[i], values.w], ["DE-E", found[i + 6], values.e]].forEach(([where, net, value]) => {
      near("pensioners keep 89% to 91.5% of the pension", `${c.doc} ${where} ${year}`, net / (45 * value[i + 1]), 0.9025, 0.0125);
      c.add("net_standard_pension_month", where, i < 2 ? "actual" : MIDDLE, `${year}-07-01`, net, c.r.page.values, "C 2");
    });
  });
}

/** Fifteen years of income, spending, reserve and federal money in billions. Years that table B 1 has in millions are only compared with it. */
function longTerm(c, medium, rates) {
  const { r, doc, at } = c, bn = (figure) => col("one", figure, BILLION), part = (min, max) => col("one", "part of Germany", { ...BILLION, min, max }), print = "printed in 0.1 billion";
  const v = place(`${doc} long term`, numbers(c.on("long"), /E A N E A N E A N /), ORDER.long, { Y: yearColumn(c), a: bn("income_total"), b: bn("spending_total"), c: bn("reserve"),
    d: bn("income_total"), e: bn("spending_total"), f: bn("reserve"), g: bn("income_total"), h: bn("spending_total"), i: bn("reserve") });
  const m = place(`${doc} balance and federal money`, numbers(c.on("federal"), /in % der Gesamtausgaben /), r.order.federal, { Y: yearColumn(c), a: part(0, 30000), b: part(-30000, 0),
    c: bn("balance"), d: part(30000, 80000), e: part(8000, 25000), f: bn("income_federal"), g: col("one", "federal_share_of_spending", PER_CENT) });
  yearsRight(c, "long term", v.Y);
  yearsRight(c, "federal money", m.Y);
  const exact = { income_total: medium.sums.income, spending_total: medium.sums.spending, reserve: medium.assets.a, balance: medium.sums.balance, income_federal: medium.income.b };
  const take = (figure, variant, y, value, page, table) => (variant === MIDDLE && y <= 5
    ? near("figures in billions are those in millions, rounded", `${doc} ${figure} ${at(y)}`, value, exact[figure][y], 50)
    : c.add(figure, "DE", variant, at(y), value, page, table, print));
  for (const y of FIFTEEN) {
    STEPS.forEach((work, i) => ["income_total", "spending_total", "reserve"].forEach((f, j) => take(f, `pay-middle/work-${work}`, y, v[LETTERS[3 * i + j]][y], r.page.long, "B 9")));
    take("balance", MIDDLE, y, m.c[y], r.page.federal, "B 10");
    take("income_federal", MIDDLE, y, m.f[y], r.page.federal, "B 10");
    c.add("federal_share_of_spending", "DE", MIDDLE, at(y), m.g[y], r.page.federal, "B 10");
    near("table B 10: West plus East is Germany (million)", `${doc} balance ${at(y)}`, m.a[y] + m.b[y], m.c[y], 100);
    near("table B 10: West plus East is Germany (million)", `${doc} federal ${at(y)}`, m.d[y] + m.e[y], m.f[y], r.federalGap ?? 100);
    [["DE-W", "d"], ["DE-E", "e"]].forEach(([where, letter]) => c.add("income_federal_region", where, MIDDLE, at(y), m[letter][y], r.page.federal, "B 10", print));
    near("income minus spending of table B 9 is the balance of table B 10 (million)", `${doc} ${at(y)}`, v.d[y] - v.e[y], m.c[y], 100);
    near("federal money divided by spending is the printed share", `${doc} ${at(y)}`, m.f[y] / v.e[y], m.g[y], 0.0008);
  }
  if (r.page.months) monthsOfReserve(c, medium, rates, v);
}

/** Only in the report of 2008: the middle variant with months of reserve, next to one in which pay in the East stops catching up. */
function monthsOfReserve(c, medium, rates, long) {
  const m = place(`${c.doc} months of reserve`, numbers(c.on("months"), /in % in Mrd\. € in Monatsausg\. (?=20\d\d)/), "Y1-15 a1-15 b1-15 c1-15 x45",
    { Y: yearColumn(c), a: col("one", "contribution_rate", PER_CENT), b: col("one", "reserve", BILLION), c: col("two", "reserve_months") });
  yearsRight(c, "months", m.Y);
  for (const y of FIFTEEN) {
    sameRate(c, "B 14", y, m.a[y], rates.e[y]);
    near("reserve of table B 14 is that of table B 9 (million)", `${c.doc} ${c.at(y)}`, m.b[y], long.f[y], 0);
    if (y <= 5) near("months of table B 14 are those of table B 1", `${c.doc} ${c.at(y)}`, m.c[y], medium.assets.d[y], 0);
    else c.add("reserve_months", "DE", MIDDLE, c.at(y), m.c[y], c.r.page.months, "B 14");
  }
}

function ageing(c) {
  const v = place(`${c.doc} ageing`, numbers(c.on("ageing"), /Rentnerquotient Nachhaltigkeitsfaktor (?=20\d\d)/), ORDER.ageing, { Y: yearColumn(c), a: col("spaced", "equivalent_contributors"),
    b: col("spaced", "equivalent_pensioners"), c: col("four", "pensioners_per_contributor"), d: col("four", "ageing_factor") });
  yearsRight(c, "ageing", v.Y);
  for (const y of FIFTEEN) {
    [["equivalent_contributors", "a"], ["equivalent_pensioners", "b"], ["pensioners_per_contributor", "c"]].forEach(([f, letter]) =>
      c.add(f, "DE", MIDDLE, c.at(y), v[letter][y], c.r.page.ageing, c.r.table.ageing));
    c.add("ageing_factor", "DE", MIDDLE, c.july(y), v.d[y], c.r.page.ageing, c.r.table.ageing);
    near("pensioners divided by contributors is the printed ratio", `${c.doc} ${c.at(y)}`, v.b[y] / v.a[y], v.c[y], 0.0001); // some are cut off, not rounded
    if (y > 2) near("the ageing factor follows from the ratios of the two years before", `${c.doc} ${c.at(y)}`, 1 + 0.25 * (1 - v.c[y - 1] / v.c[y - 2]), v.d[y], 0.0001);
  }
}

/** Growth of pay and jobs for Germany, then for West and East: of all pay in the first two reports, of insured pay in the later two. */
function growth(c, medium) {
  const { r, doc, at, first } = c, partly = first < 2007 ? "pay_growth" : "insured_pay_growth", jobs = "insured_employees_growth";
  const g = place(`${doc} growth`, numbers(c.on("growth"), new RegExp(`in 1 ?000 (?=${first})`), true), r.order.growth,
    { Y: yearColumn(c), a: col("percent", "pay_growth", PER_CENT), b: col("percent", "employees_growth", PER_CENT), u: col("spaced", "unemployed") });
  const p = place(`${doc} growth in West and East`, numbers(c.on("parts"), new RegExp(`[Aa]lte Länder neue Länder (?=${first})`), true), r.order.parts, { Y: yearColumn(c),
    w: col("percent", partly, PER_CENT), e: col("percent", partly, PER_CENT), c: col("percent", jobs, PER_CENT), d: col("percent", jobs, PER_CENT) });
  yearsRight(c, "growth", g.Y);
  yearsRight(c, "growth in West and East", p.Y);
  for (const y of FIVE) {
    [["pay_growth", "a"], ["employees_growth", "b"], ["unemployed", "u"]].forEach(([f, letter]) => c.add(f, "DE", MIDDLE, at(y), g[letter][y], r.page.growth, r.table.growth));
    near("unemployed in West and East add up to Germany (thousand)", `${doc} ${at(y)}`, medium.heads.west.c[y] + medium.heads.east.c[y], g.u[y], 1);
    for (const [where, key, payLetter, jobLetter] of [["DE-W", "west", "w", "c"], ["DE-E", "east", "e", "d"]]) {
      const head = medium.heads[key], same = "growth of insured pay and jobs agrees between tables";
      c.add(jobs, where, MIDDLE, at(y), p[jobLetter][y], r.page.parts, r.table.parts);
      if (partly === "pay_growth") c.add(partly, where, MIDDLE, at(y), p[payLetter][y], r.page.parts, r.table.parts);
      else [[head.a, payLetter], [head.b, jobLetter]].forEach(([list, letter]) => near(same, `${doc} ${where} ${letter} ${at(y)}`, list[y], p[letter][y], 0));
    }
    if (y > 1) for (const [step, off] of [["low", -0.01], ["high", 0.01]]) c.add("pay_growth", "DE", `pay-${step}/work-middle`, at(y), g.a[y] + off, r.page.rates,
      `our sum: middle variant ${off < 0 ? "minus" : "plus"} one point, as the text says; same for all variants of employment`);
  }
}

/** Results of the last three closed years: the general pension insurance only, until 2004 the insurances of workers and of salaried employees together. */
function closedYears(c) {
  const { r, first, doc } = c, income = c.on("income"), spending = c.on("spending"), three = [first - 3, first - 2, first - 1], note = "annex 14, general pension insurance";
  const header = `${Array(3).fill(three.join(" ")).join(" ")} Mio`;
  if (!income.includes(header) || !spending.includes(header)) throw new Error(`${doc}: the annex table has other years`);
  const got = triples(numbers(income, /Sonstige Einnahmen \d\) /), r.closed.income, ITEMS.closedIncome), spent = triples(numbers(spending, /Sonstige Ausgaben (?=\d)/), r.closed.spending, ITEMS.closedSpending);
  const marks = first === 2008 ? [/Einnahmen weniger Ausgaben /, /Vermögen am Jahresende /, / Verwaltungsvermögen /] : [/ Verwaltungsvermögen (?=-)/];
  const left = triples(marks.flatMap((mark) => numbers(spending, mark)), r.closed.assets, ITEMS.closedAssets);
  const sums = [numbers(income, /Einnahmen insgesamt /), numbers(spending, /Ausgaben insgesamt /)].map((list) => list.slice(0, 3).map(german));
  three.forEach((year, i) => {
    for (const [part, page] of [[got, r.page.income], [spent, r.page.spending], [left, r.page.spending]]) for (const [f, v] of Object.entries(part)) c.add(f, "DE", "actual", year, v[i], page, note);
    c.add("income_total", "DE", "actual", year, sums[0][i], r.page.income, note);
    c.add("spending_total", "DE", "actual", year, sums[1][i], r.page.spending, note);
    near("closed years: items add up to the totals (million)", `${doc} income ${year}`, total(Object.values(got).map((v) => v[i])), sums[0][i], 3);
    near("closed years: items add up to the totals (million)", `${doc} spending ${year}`, total(Object.values(spent).map((v) => v[i])), sums[1][i], 3);
    near("closed years: income minus spending is the balance (million)", `${doc} ${year}`, sums[0][i] - sums[1][i], left.balance[i], 1);
  });
  tables.push({ title: `${doc} closed years`, values: { ...got, income_total: sums[0], ...spent, spending_total: sums[1], ...left } });
  return { federal: got.income_federal[2], reserve: left.reserve[2] };
}

function inTheText(c) {
  const said = {};
  for (const { on, find, gives } of SAID) {
    const page = on[c.first - 2005];
    if (!page) continue;
    const hit = find.exec(c.text.get(page));
    if (!hit) throw new Error(`${c.doc}, page ${page}: not found: ${find}`);
    for (const [figure, where, variant, about, value, note] of gives(hit, c.first)) {
      c.add(figure, where, variant, about, value, page, note);
      said[[figure, where, variant, about].join(" ")] = value;
    }
  }
  tables.push({ title: `${c.doc} text`, values: Object.fromEntries(Object.entries(said).map(([k, v]) => [k, [tidy(v)]])) });
  return said;
}

/** Sentences against tables. */
function textAgainstTables(c, said, medium, pay, closed) {
  const { doc, first, at } = c, last = first - 1, parts = ["income_federal_general", "income_federal_additional", "income_federal_raised"];
  near("federal subsidies named in the text add up to the table (million)", `${doc} ${last}`, total(parts.map((f) => said[`${f} DE actual ${last}`])), closed.federal, 150);
  if (first >= 2007) near("federal subsidies named in the text add up to the table (million)", `${doc} ${first}`, total([`${parts[0]}_region DE-W`, `${parts[0]}_region DE-E`, `${parts[1]} DE`, `${parts[2]} DE`]
    .map((k) => said[`${k} ${MIDDLE} ${first}`])), medium.income.b[1], 150);
  const months = said[`reserve_months DE actual ${last}`];
  near("reserve in months of the last closed year fits the month of the next (share)", `${doc} ${last}`, closed.reserve / months / medium.assets.c[1], 1, 0.03);
  const from = said[`pay_growth DE-W ${MIDDLE} ${at(6)}`], to = said[`pay_growth DE-W ${MIDDLE} 2020`];
  for (const y of FIFTEEN.slice(5)) near("average pay grows as the text says (share)", `${doc} ${at(y)}`, pay.p[y] / pay.p[y - 1] - 1, Math.min(to, from + 0.001 * (y - 6)), 0.0002);
}

/** Employees at the start and at the end, without civil servants. The text gives West and East; the sum for Germany is ours. */
function employees(c) {
  const page = c.r.page.employees, t = c.text.get(page), thousand = (text) => tidy(german(text) * 1000), last = c.first + 14, note = "text; rounded to 100 thousand; without civil servants";
  const start = [/([\d,]+) Millionen (?:Arbeitern, Arbeiterinnen und Angestellten|Beschäftigten) in den alten Ländern im Basisjahr (\d{4})/, /im Basisjahr (\d{4}) rd\. ([\d,]+) Millionen Personen/]
    .map((find) => find.exec(t)), base = [thousand(start[0][1]), thousand(start[1][2])];
  if (Number(start[0][2]) !== c.first || Number(start[1][1]) !== c.first || !t.includes(`bis zum Jahr ${last}`)) throw new Error(`${c.doc}: employees for other years`);
  const ends = [...t.matchAll(/bei (?:niedrigerer|mittlerer|höherer) Beschäftigungsentwicklung (?:um ([\d,]+) Millionen ?)?.{0,30}?(?:auf|von) ([\d,]+) Millionen/g)];
  if (ends.length !== 6) throw new Error(`${c.doc}: ${ends.length} instead of 6 ends of employment`);
  ends.forEach(([, change, end], i) => near("employees: start and change give the end (thousand)", `${c.doc} ${i}`, Math.abs(thousand(end) - base[i < 3 ? 0 : 1]), thousand(change ?? "0"), 100));
  STEPS.forEach((step, i) => {
    for (const [year, west, east] of [[c.first, ...base], [last, thousand(ends[i][2]), thousand(ends[i + 3][2])]]) {
      if (year === c.first && step !== "middle") continue; // the start is the same for all variants
      const variant = `pay-middle/work-${step}`, all = year === last ? "same for all variants of pay" : "";
      c.add("employees_level_region", "DE-W", variant, year, west, page, note, all);
      c.add("employees_level_region", "DE-E", variant, year, east, page, note, all);
      c.add("employees_level", "DE", variant, year, west + east, page, `our sum of West ${west} and East ${east}`, note, all);
    }
  });
}

async function report(first, r) {
  const c = await open(first, r), medium = mediumTerm(c), rates = nineRates(c, medium), pay = levelAndValues(c, medium, rates);
  longTerm(c, medium, rates);
  ageing(c);
  growth(c, medium);
  const closed = closedYears(c), said = inTheText(c);
  textAgainstTables(c, said, medium, pay, closed);
  employees(c);
}

// ---------- All reports ----------

function show(doc) {
  for (const { title, columns, values } of tables.filter((t) => t.title.startsWith(doc))) {
    console.log(`\n${title}`);
    for (const [key, list] of Object.entries(values)) console.log(`  ${(columns?.[key].figure ?? key).padEnd(28)}${list.filter((x) => x !== undefined).map((x) => String(x ?? "-").padStart(9)).join("")}`);
  }
}

for (const [first, r] of Object.entries(REPORTS)) await report(Number(first), r);

if (process.argv[2] === "show") show(`rvb-${process.argv[3]}`);
else {
  const keys = rows.map((row) => row.slice(0, 5).join(", "));
  keys.forEach((key, i) => near("no figure stands twice", key, keys.indexOf(key), i, 0));
  for (const [name, c] of checks) console.log(`${c.failed.length ? "FAILED" : "ok    "} ${name}: ${c.done} times, largest distance ${tidy(c.worst)}, allowed at most ${c.allowed}`, ...c.failed.map((f) => `\n         ${f}`));
  held.forEach((row) => console.log(`held back, outside the limits in the names file: ${row.join(", ")}`));
  if ([...checks.values()].some((c) => c.failed.length)) {
    console.log("nothing written");
    process.exitCode = 1;
  } else {
    writeFileSync(join(HOME, `figures/${GROUP}.csv`), csv([["doc", "figure", "place", "variant", "about", "value", "unit", "page", "note"], ...rows]));
    writeFileSync(join(HOME, `documents/${GROUP}.csv`), csv([["doc", "title", "published", "entered", "url", "mark", "read_by", "checked_by"], ...Object.entries(REPORTS).map(([first, r]) =>
      [`rvb-${first}`, `Rentenversicherungsbericht ${first}, Bundestag paper ${r.paper}; ${r.basis}`, r.published, "2026-12-25", r.url, "as published then", "Claude Opus 5.6 (script)", CHECKED])]));
    writeFileSync(join(HOME, `names-${GROUP}.csv`), csv([["figure", "unit", "min", "max", "about"], ...ours]));
    console.log(`${rows.length} figures written, ${held.length} held back, ${ours.length} new names`);
  }
}
