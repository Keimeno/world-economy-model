// Builds estimates.csv and documents.csv: what official papers said a single pension measure would do, compared with the law without it.
//   node data/facts/de-measures/extract/estimates.mjs          reads the papers and writes both files
//   node data/facts/de-measures/extract/estimates.mjs --compare   reads them again and says whether both files are still the same
//   node data/facts/de-measures/extract/check.mjs              checks what was written
// Tables that are text or Excel are read by this script. Tables that exist only as a picture are typed in typed.mjs and checked there by their printed sums.
// Every sentence that carries a number is looked up again on its page: if the words are not there, the script stops.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pages } from "../../../../tools/source.mjs";
import { DOCUMENTS } from "./documents.mjs";
import * as typed from "./typed.mjs";
import { measure } from "./curves.mjs";

typed.checkSums();

const HOME = join(import.meta.dirname, ".."), RAW = process.env.MEASURES_RAW ?? join(tmpdir(), "de-measures");
const COLUMNS = "id,measure,lever,from,to,unit,starts,who,doc,published,page,outcome,year,without,with,change,outcome_unit,assumptions,note".split(",");
const RATE = "pension_contribution_rate", LEVEL = "pension_level_before_tax", SPEND = "pension_spending", FEDERAL = "federal_money";
/** Unit of each outcome, and how far the decimal point moves from the printed number: 20,9 % is 0.209. */
const UNITS = {
  [RATE]: ["share of pay", -2], [LEVEL]: ["share of average pay", -2], [SPEND]: ["billion euros", 0], [FEDERAL]: ["billion euros", 0],
  federal_subsidy: ["billion euros", 0], federal_contributions_for_children: ["billion euros", 0], pension_spending_share: ["share of GDP", -2],
    federal_money_share: ["share of GDP", -2], federal_money_share_of_value_added: ["share of value added", -2],
};
const SHORT = { [RATE]: "rate", [LEVEL]: "level", [SPEND]: "spending", [FEDERAL]: "federal" };

const texts = new Map();
/** Text of one page with single spaces. */
async function text(doc, page) {
  const { url } = DOCUMENTS[doc];
  if (!texts.has(doc)) texts.set(doc, new Map((await pages(url)).map((p) => [p.page, p.text.replace(/\{#[^}]*\}|\*+/g, "").replace(/\s+/g,
    " ").replace(/[−–](?=\s?\d)/g, "-")])));
  const found = texts.get(doc).get(page);
  if (!found) throw new Error(`${doc}: no page ${page}`);
  return found;
}
const move = (printed, places) => printed === undefined || printed === "" ? "" : String(+(Number(String(printed).replace(",", ".")) * 10 ** places).toFixed(8));
const rows = [];
/** One row. Numbers are given as printed (20.9, -0.5); the unit of the outcome decides where the decimal point goes. */
function add(m, at, outcome, year, { without, with: after, change }, extra = {}) {
  const [unit, places] = extra.unit ?? UNITS[outcome], d = DOCUMENTS[at.doc];
  const id = [at.doc, m.key, SHORT[outcome] ?? outcome.replaceAll("_", "-"), String(year).replaceAll(" ", "-"), extra.id].filter(Boolean).join("-");
  rows.push({ id, measure: m.measure, lever: m.lever, from: m.from, to: m.to, unit: m.unit, starts: m.starts ?? "", who: extra.who ?? d.who, doc: at.doc,
    published: d.published, page: at.page, outcome, year,
    without: move(without, places), with: move(after, places), change: move(change, places), outcome_unit: unit, assumptions: [m.assumes,
      d.assumes].filter(Boolean).join("; "),
    note: [at.note, extra.note].filter(Boolean).join("; ") });
}
/** A number that stands in a sentence: `words` must be on the page. */
async function said(m, doc, page, words, list) {
  if (!words.test(await text(doc, page))) throw new Error(`${doc} page ${page}: not found: ${words}`);
  for (const [outcome, year, numbers, extra] of list) add(m, { doc, page }, outcome, year, numbers, extra);
}
/** Several changes at once: lever "package", and `assumes` lists the levers so that a calculator can run them together. */
const together = (m, parts) => ({ ...m, lever: "package", from: "", to: "", unit: "", assumes: [m.assumes,
  `changed together: ${parts}`].filter(Boolean).join("; ") });
/** Numbers with a comma after a heading, as many as needed. */
const numbers = (t, after, count) => {
  const i = typeof after === "number" ? after : t.search(after);
  if (i < 0) throw new Error(`heading not found: ${after}`);
  return [...t.slice(i).matchAll(/(?<![\d,])-?\d+,\d(?!\d)/g)].slice(0, count).map((x) => Number(x[0].replace(",", ".")));
};

// ---------------------------------------------------------------- 1. laws and bills, tables that are pictures (typed)
for (const t of typed.TABLES) for (const [year, value] of t.values) add(t.measure, { doc: t.doc, page: t.page, note: ["typed from the picture of the page",
  t.note].filter(Boolean).join("; ") }, t.outcome, year, value, { id: t.id, unit: t.unit });

// ---------------------------------------------------------------- 2. law of 2007, retirement at 67
const LAW2007 = { key: "whole", measure: "whole law of 2007: regular retirement age from 65 to 67, and pension cuts prevented since 2005 made up from 2011 on",
  lever: "package", from: "", to: "", unit: "", starts: "2011" };
{
  const doc = "btd-16-3794", page = 56, t = await text(doc, page), YEARS = [2010, 2015, 2020, 2030];
  const [before, after, change] = [/1\. Geltendes Recht/, /2\. Gesetzentwurf/, /Differenz zum geltenden Recht/].map((h) => numbers(t, h, 4));
  YEARS.forEach((y, i) => add(LAW2007, { doc, page }, RATE, y, { without: before[i], with: after[i], change: change[i] },
    { note: "table 1, with the rule that keeps the rate steady" }));
  await said(LAW2007, doc, page, /im Jahr 2020 46,6 Prozent und im Jahr 2030 43,5 Prozent/, [[LEVEL, 2020, { with: 46.6 },
    { note: "the paper prints no level without the law" }], [LEVEL, 2030, { with: 43.5 }, { note: "the paper prints no level without the law" }]]);
}

// ---------------------------------------------------------------- 3. law of 2018, years 2025 to 2030 (text of page 28)
{
  const doc = "btd-19-4668", page = 28, t = await text(doc, page), YEARS = [2025, 2026, 2027, 2028, 2029, 2030];
  const all = [...t.slice(t.search(/2025 2026 2027 2028 2029 2030 geltendes Recht/)).matchAll(/(\d\d,\d)%/g)].slice(0, 24).map((x) => Number(x[1].replace(",",
    ".")));
  if (all.length !== 24) throw new Error("btd-19-4668: table of page 28 changed");
  YEARS.forEach((y, i) => {
    add(typed.LAW2018, { doc, page }, RATE, y, { without: all[i], with: all[12 + i] }, { id: "p28" });
    add(typed.LAW2018, { doc, page }, LEVEL, y, { without: all[6 + i], with: all[18 + i] }, { id: "p28" });
  });
}

// ---------------------------------------------------------------- 4. Council of Economic Experts, report 2023/24 (Excel files behind figures and table 24)
const BOOK = "https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/jg202324/";
async function sheet(name) {
  mkdirSync(RAW, { recursive: true });
  const file = join(RAW, name.split("/").pop());
  if (!existsSync(file)) {
    const res = await fetch(BOOK + name, { headers: { "User-Agent": "Mozilla/5.0 (research, source check)" }, signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`${name}: status ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const part = (p) => execFileSync("unzip", ["-p", file, p], { encoding: "utf8", maxBuffer: 1 << 26 });
  const plain = (s) => [...s.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((x) => x[1]).join("").replaceAll("&amp;", "&");
  const shared = [...part("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((x) => plain(x[1]));
  const names = [...part("xl/workbook.xml").matchAll(/<sheet [^>]*name="([^"]*)"/g)].map((x) => x[1]),
    n = names.findIndex((x) => x === "Daten" || x === "Tabelle") + 1;
  if (!n) throw new Error(`${name}: no sheet with data`);
  const cells = part(`xl/worksheets/sheet${n}.xml`).replace(/<(?:c|row) [^>]*\/>/g, "");
  return [...cells.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map((r) => Object.fromEntries([...r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*)>([\s\S]*?)<\/c>/g)]
    .map(([, col, kind, body]) => [col, /t="s"/.test(kind) ? shared[+/<v>(\d+)/.exec(body)[1]] : /<v>([^<]*)/.exec(body)?.[1] ?? ""])));
}
const SVR = "svr-2023-24-ch5";
const COUNCIL = {
  migration: { key: "migration", measure: "100,000 more migrants a year for good", lever: "net_migration", from: 250000, to: 350000, unit: "people a year",
    starts: "", assumes: "migrants work and earn like others only after years" },
  women: { key: "women", measure: "more women at work", lever: "women_at_work_against_men", from: 0.96, to: 0.99, unit: "share of the rate of men", starts: "",
    assumes: "97.5% in 2030 and 99% in 2060; base about 96% from 2040" },
  older: { key: "older", measure: "more older people at work: people really retire at 67 on average", lever: "average_age_at_pension_start", from: 66, to: 67,
    unit: "years", starts: "",
    assumes: "base rises from 64 to about 66 by 2060, here to 67 by 2060" },
  civil: { key: "civil-servants", measure: "all new civil servants insured in the public pension", lever: "insured_new_civil_servants", from: 0, to: 1,
    unit: "yes or no", starts: "2024",
    assumes: "contributions are spent at once; civil servants live longer" },
  self: { key: "self-employed", measure: "new self-employed must insure themselves, half of them choose the public pension",
    lever: "insured_new_self_employed", from: 0, to: 0.5, unit: "share", starts: "2024" },
  age: { key: "age-2to1", measure: "regular retirement age follows life expectancy: two thirds of each gain", lever: "retirement_age_share_of_longer_life",
    from: 0, to: 0.667, unit: "share", starts: "2032",
    assumes: "about 6 months more in ten years; people retire later in step" },
  alpha: { key: "alpha-50", measure: "ageing factor counts double", lever: "pension_sustainability_weight", from: 0.25, to: 0.5, unit: "share",
    starts: "2024" },
  prices: { key: "prices", measure: "running pensions follow prices, new pensions follow pay as before", lever: "pensions_follow_pay", from: 1, to: 0,
    unit: "yes or no", starts: "2024",
    assumes: "level is the average of all pensioners" },
  floor: { key: "floor-48", measure: "guaranteed pension level of 48% for good, paid by contributions and the usual federal share",
    lever: "pension_level_floor", from: "none", to: 0.48, unit: "share", starts: "2026" },
};
const TABLE24 = [["migration", /^Höhere Zuwanderung/], ["women", /von Frauen/, 1], ["older", /von Älteren/, 1], ["civil", /^Integration der Beamtinnen/],
  ["self", /^Integration der Selbst/], ["age", /^Erhöhung des Renten/],
  ["alpha", /^Anpassung Nachhalt/], ["prices", /^Inflationsanpassung/], ["floor", /^Sicherungsniveau 48/]];
const FOUR = [LEVEL, RATE, "federal_money_share", "pension_spending_share"];
const change24 = new Map(); // "age rate 2035" -> printed change
{
  const t = await sheet("tab/Tab024.xlsx");
  for (const [key, name, back = 0] of TABLE24) {
    const i = t.findIndex((r) => name.test(r.A ?? "")) - back;
    [2035, 2060, 2080].forEach((y, k) => {
      if (+t[i + k].B !== y) throw new Error(`table 24: ${key} has no year ${y}`);
      ["C", "D", "E", "F"].forEach((c, j) => change24.set(`${key} ${FOUR[j]} ${y}`, +Number(t[i + k][c]).toFixed(2)));
    });
  }
}
const seen = new Set();
function council(key, outcome, year, without, after, page, figure) {
  const k = `${key} ${outcome} ${year}`, change = change24.get(k);
  seen.add(k);
  add(COUNCIL[key], { doc: SVR, page }, outcome, year, { without, with: after, change },
    { note: `Excel file of figure ${figure}${change === undefined ? "" : ", change from table 24 on page 69"}` });
}
/** Yearly figures: [columns of the level], [columns of the rate], first the base. */
for (const [figure, page, level, rate, keys] of [[120, 25, "ABCD", "HIJK", ["civil", "self"]], [124, 33, "ABC", "GHI", ["age"]], [126, 41, "ABCD", "GHIJ",
  ["alpha", "prices"]]]) {
  const t = (await sheet(`abb/Abb${figure}.xlsx`)).filter((r) => /^20\d\d$/.test(r.A ?? ""));
  if (t.length !== 58 || t.at(-1).A !== "2080") throw new Error(`figure ${figure}: ${t.length} years`);
  keys.forEach((key, i) => { for (const r of t.slice(1)) for (const [outcome, c] of [[LEVEL, level], [RATE, rate]]) council(key, outcome, +r.A, r[c[1]],
    r[c[2 + i]], page, figure); });
}
/** Figures with four years: blocks for level, rate, federal money and spending, one under the other. */
for (const [figure, page, keys] of [[113, 14, ["floor"]], [119, 23, ["women", "migration", "older"]]]) {
  const t = (await sheet(`abb/Abb${figure}.xlsx`)).filter((r) => /^20\d\d$/.test(r.A ?? ""));
  if (t.length !== 16) throw new Error(`figure ${figure}: ${t.length} lines`);
  t.forEach((r, i) => { if (+r.A > 2023) keys.forEach((key, k) => council(key, FOUR[Math.floor(i / 4)], +r.A, r.B, r["CDE"[k]], page, figure)); });
}
for (const [k, change] of change24) if (!seen.has(k)) { const [key, outcome, year] = k.split(" "); add(COUNCIL[key], { doc: SVR, page: 69 }, outcome, +year,
  { change }, { note: "table 24, Excel file" }); }

// ---------------------------------------------------------------- 5. Working paper 01/2024 of the council: same model, other settings
{
  const doc = "svr-ap-2024-01", v = (change) => ({ change });
  const low = { ...COUNCIL.migration, key: "migration-low", measure: "100,000 fewer migrants a year for good", to: 150000 },
    LARGEST = "largest gap in any year up to 2080; it fades later";
  await said(COUNCIL.migration, doc, 12, /beim Sicherungsniveau ±0,7 Prozentpunkte, beim Beitragssatz ±0,3 Prozentpunkte/, [[LEVEL, "largest", v(0.7),
    { note: LARGEST }], [RATE, "largest", v(-0.3), { note: LARGEST }]]);
  await said(low, doc, 12, /±0,7 Prozentpunkte/, [[LEVEL, "largest", v(-0.7), { note: LARGEST }], [RATE, "largest", v(0.3), { note: LARGEST }]]);
  const womenFlat = { ...COUNCIL.women, key: "women-flat", measure: "women work no more than today", to: 0.925,
    assumes: "stays at 92.5%; base rises to about 96% by 2040" };
  await said(womenFlat, doc, 13, /Sicherungsniveau: -0,4 Prozentpunkte; Beitragssatz: \+0,3 Prozentpunkte/, [[LEVEL, "largest", v(-0.4)], [RATE, "largest",
    v(0.3)]]);
  await said(COUNCIL.women, doc, 13, /Sicherungsniveau: \+0,3 Prozentpunkte; Beitragssatz: -0,2 Prozentpunkte/, [[LEVEL, "largest", v(0.3)], [RATE, "largest",
    v(-0.2)]]);
  const olderFlat = { ...COUNCIL.older, key: "older-flat", measure: "older people work no more than today: average start of the pension stays at 64", to: 64,
    assumes: "base rises to about 66 by 2060" };
  await said(COUNCIL.older, doc, 13, /beim Sicherungsniveau ±0,9 Prozentpunkte, beim Beitragssatz ±0,6 Prozentpunkte/, [[LEVEL, "largest", v(0.9)], [RATE,
    "largest", v(-0.6)]]);
  await said(olderFlat, doc, 13, /±0,9 Prozentpunkte, beim Beitragssatz ±0,6/, [[LEVEL, "largest", v(-0.9)], [RATE, "largest", v(0.6)]]);
  const jobs = { key: "unemployment-low", measure: "unemployment stays at 3.4% instead of rising to 5%", lever: "unemployment_rate", from: 0.05, to: 0.034,
    unit: "share of the work force", starts: "2028", assumes: "unemployment as counted by the ILO, values of 2080" };
  const odd = "sign as printed but probably a slip: the next sentence says that pensioners gain in the good case too; do not test against it";
  await said(jobs, doc, 15, /\(-0,3 bzw\. \+0,5 Prozentpunkte\) als für das Sicherungsniveau \(-0,1 bzw\. \+0,2 Prozentpunkte\)/, [[RATE, "not named",
    v(-0.3)], [LEVEL, "not named", v(-0.1), { note: odd }]]);
  await said({ ...jobs, key: "unemployment-high", measure: "unemployment rises to 6.9% instead of 5% because of higher contributions", to: 0.069 }, doc, 15,
    /\+0,5 Prozentpunkte/, [[RATE, "not named", v(0.5)], [LEVEL, "not named", v(0.2), { note: odd }]]);
  await said(COUNCIL.floor, doc, 21, /\+1,9 Prozentpunkte bzw\. \+1 Prozentpunkt\) stärker an, auf rund 26% bzw\. rund 25% im Jahr 2080/, [[RATE, 2080,
    { with: 26, change: 1.9 }, { note: "rounded: rund 26%" }]]);
  const floor46 = { ...COUNCIL.floor, key: "floor-46", measure: "guaranteed pension level of 46% for good", to: 0.46, assumes: "binds from 2052 on" };
  await said(floor46, doc, 21, /rund 25% im Jahr 2080/, [[RATE, 2080, { with: 25, change: 1 }, { note: "rounded: rund 25%" }]]);
  const cap = together({ key: "cap-20-with-floor-48", starts: "2026", assumes: "both limits for good; the cap binds from 2032 on",
    measure: "highest contribution rate of 20% on top of the guaranteed level of 48%, the federal budget pays the rest" },
  "pension_level_floor 0.48 and pension_contribution_rate_cap 0.2");
  await said(cap, doc, 22, /Bis 2080 müssten diese auf annähernd 7% des BIP erhöht werden/, [["federal_money_share", 2080, { with: 7 },
    { note: "annähernd 7%; with the floor alone the paper says gut 4%, without both etwas unter 4% (page 21)" }]]);
  await said({ ...cap, key: "cap-20-with-floor-46", measure: "highest contribution rate of 20% on top of a guaranteed level of 46%",
    assumes: "both limits for good; changed together: pension_level_floor 0.46 and pension_contribution_rate_cap 0.2" }, doc, 22,
    /46% fiele der erforderliche Anstieg der Bundesmittel auf einen Betrag in Höhe von gut 6% des BIP bis 2080/, [["federal_money_share", 2080, { with: 6 },
    { note: "gut 6%" }]]);
  await said(COUNCIL.age, doc, 24, /2:1-Regel: \+1,4 Prozentpunkte; bei der 1:2-Regel: \+0,7 Prozentpunkte im Jahr 2080/, [[LEVEL, 2080, v(1.4)]]);
  await said(COUNCIL.age, doc, 24, /\(-1,2 Prozentpunkte bzw\. -0,6 Prozentpunkte\)/, [[RATE, 2080, v(-1.2)]]);
  const third = { ...COUNCIL.age, key: "age-1to2", measure: "regular retirement age follows life expectancy: one third of each gain", to: 0.333,
    assumes: "about 3 months more in ten years" };
  await said(third, doc, 24, /1:2-Regel: \+0,7 Prozentpunkte im Jahr 2080/, [[LEVEL, 2080, v(0.7)], [RATE, 2080, v(-0.6)]]);
  await said({ ...COUNCIL.alpha, key: "alpha-0", measure: "no ageing factor", to: 0 }, doc, 26,
    /\+1,8 Prozentpunkte im Jahr 2040; \+3,8 Prozentpunkte im Jahr 2080\).{0,120}\(um \+0,9 bzw\. \+2,0 Prozentpunkte\)/, [[LEVEL, 2040, v(1.8)], [LEVEL, 2080,
    v(3.8)], [RATE, 2040, v(0.9)], [RATE, 2080, v(2)]]);
  await said(COUNCIL.alpha, doc, 26, /Sicherungsniveau -1,8 bzw\. -3,5 Prozentpunkte, Beitragssatz -0,9 bzw\. -2 Prozentpunkte/, [[LEVEL, 2040, v(-1.8)],
    [LEVEL, 2080, v(-3.5)], [RATE, 2040, v(-0.9)], [RATE, 2080, v(-2)]]);
  await said(COUNCIL.prices, doc, 27, /bis 2040: -3,9 Prozentpunkte, bis 2080: -2,7 Prozentpunkte/, [[LEVEL, 2040, v(-3.9)], [LEVEL, 2080, v(-2.7)]]);
  await said(COUNCIL.prices, doc, 27, /bis 2040: -1,3 Prozentpunkte, bis 2080: -1,2 Prozentpunkte/, [[RATE, 2040, v(-1.3)], [RATE, 2080, v(-1.2)]]);
}

// ---------------------------------------------------------------- 6. Council, spring 2026: all social contributions together
{
  const doc = "svr-fg-2026-ch2", TOTAL = "all_social_contributions_rate", unit = { unit: ["share of pay", -2],
    note: "pension, health, care and unemployment together; base on page 18" };
  const up = { ...COUNCIL.migration, from: 200000, to: 300000 }, down = { ...up, key: "migration-low", measure: "100,000 fewer migrants a year for good",
    to: 100000 };
  await said(up, doc, 18, /auf 45,4 % im Jahr 2030.*Bis zum Jahr 2040 steigt der Beitragssatz auf 49,7 %/, []);
  await said(up, doc, 45, /45,3 % bei hoher Zuwanderung und 45,5 % bei niedriger Zuwanderung/, [[TOTAL, 2030, { without: 45.4, with: 45.3 }, unit]]);
  await said(down, doc, 45, /45,5 % bei niedriger Zuwanderung/, [[TOTAL, 2030, { without: 45.4, with: 45.5 }, unit]]);
  await said(up, doc, 45, /2040 zu 49,5 % bei hoher und 50,0 % bei niedriger Zuwanderung/, [[TOTAL, 2040, { without: 49.7, with: 49.5 }, unit]]);
  await said(down, doc, 45, /50,0 % bei niedriger Zuwanderung/, [[TOTAL, 2040, { without: 49.7, with: 50 }, unit]]);
  const women = { ...COUNCIL.women, from: 0.975, to: 0.99, assumes: "values of 2060; 93% now" }, womenFlat = { ...women, key: "women-flat",
    measure: "women work no more than today", to: 0.93 };
  await said(women, doc, 45, /auf 45,2 %, während eine moderatere Entwicklung der Frauenerwerbsquote ihn auf 45,8 % anhebt/, [[TOTAL, 2030, { without: 45.4,
    with: 45.2 }, unit]]);
  await said(womenFlat, doc, 45, /auf 45,8 % anhebt/, [[TOTAL, 2030, { without: 45.4, with: 45.8 }, unit]]);
  await said(women, doc, 45, /49,5 % bei einer dynamischeren Entwicklung der Frauenerwerbsquote stehen 50,2 % bei stagnierender/, [[TOTAL, 2040,
    { without: 49.7, with: 49.5 }, unit]]);
  await said(womenFlat, doc, 45, /stehen 50,2 % bei stagnierender Frauenerwerbsquote gegenüber/, [[TOTAL, 2040, { without: 49.7, with: 50.2 }, unit]]);
}

// ---------------------------------------------------------------- 7. Bundesbank 2019 and 2022
const VALUE = "federal_money_share_of_value_added";
{
  const doc = "bbk-2019-10", floor = { ...COUNCIL.floor, assumes: "" };
  await said(floor, doc, 68,
    /bis Ende der 2030er Jahre mit dem Rentenzugang der Baby- Boomer besonders stark \(auf eine Größenordnung von 24%\).*Bis 2070 .*\(auf 26 %\).*2070 von 40 %/, []);
  await said(floor, doc, 70, /im Jahr 2070 deutlich höher \(Größenordnung von 31%\)/, [[RATE, 2070, { without: 26, with: 31 }, { note: "base on page 68" }],
    [LEVEL, 2070, { without: 40, with: 48 }, { note: "base on page 68" }]]);
  const cap = { key: "cap-20", measure: "highest contribution rate of 20%, pensions carry the rest", lever: "pension_contribution_rate_cap", from: "none",
    to: 0.2, unit: "share", starts: "2026" };
  await said(cap, doc, 71, /bis zum Ende der 2030er Jahre auf eine Größenordnung von 35% und im weiteren Verlauf bis 2070 von 30 %/,
    [[LEVEL, "end of the 2030s", { without: 43, with: 35 }, { note: "base on page 68: knapp 43 %" }], [LEVEL, 2070, { without: 40, with: 30 },
      { note: "base on page 68" }]]);
  const both = together({ ...cap, key: "cap-20-with-floor-48",
    measure: "highest contribution rate of 20% together with the guaranteed level of 48%, the federal budget pays the rest" },
  "pension_level_floor 0.48 and pension_contribution_rate_cap 0.2");
  const since = (points) => `our subtraction: the paper prints ${points} points more than in 2018 with the measure and 1¾ points more under the law then (page 70)`;
  await said(floor, doc, 70, /Bis 2070 würde die Quote der Bundesmittel in Relation zur Wertschöpfung um 2½ Prozentpunkte steigen/, [[VALUE, 2070,
    { change: 0.75 },
    { note: since("2½") }]]);
  await said(both, doc, 71, /um fast 7¾ Prozentpunkte höher als 2018/, [[VALUE, 2070, { change: 6 }, { note: since("almost 7¾") }]]);
  const age = { key: "age-life", measure: "regular retirement age follows life expectancy so that years of pension and years of work keep their relation",
    lever: "retirement_age", from: 67, to: 69.33, unit: "years", starts: "2032", assumes: "69 1/3 years in 2070" };
  await said(age, doc, 74, /Größenordnung von 24 % im Jahr 2070/, [[RATE, 2070, { without: 26, with: 24 },
    { note: "base on page 68; part of the gain is given back as higher pensions" }]]);
  await said(age, doc, 75, /steigen die Bundesmittel gegenüber 2018 um 1¼ Prozentpunkte/, [[VALUE, 2070, { change: -0.5 }, { note: since("1¼") }]]);
  await said(age, doc, 74, /so läge es 2070 bei rund 42%.*mit rd\. 43 % beim dynamisierten Versorgungsniveau/, [["pension_level_after_longer_work", 2070,
    { without: 42, with: 43 },
    { unit: ["share of average pay", -2], note: "NOT the legal level: counts 47 years of contributions without and 49 1/3 with the measure instead of 45" }]]);
  const more = { key: "floor-plus-1", measure: "guaranteed level one point higher, retirement age tied to life expectancy", lever: "pension_level_floor",
    from: 0, to: 0.01, unit: "points added", starts: "2026", assumes: "rule of thumb of the Bundesbank" };
  await said(more, doc, 75,
    /um 1 Prozentpunkt höhere Haltelinie .* Beitragssatz 2070 etwa ½ Prozentpunkt höher .* Bundesmittel in Prozent der Wertschöpfung um 0,1 Prozentpunkte höher/, [[RATE, 2070, { change: 0.5 }], [VALUE, 2070, { change: 0.1 }]]);
}
{
  const doc = "bbk-2022-06", BASE = "base on page 4", floor = { ...COUNCIL.floor, assumes: "" };
  await said(floor, doc, 4, /2070 von 40½%.*bis Ende der 2030er Jahre auf 23 % zu\. Im Jahr 2070 beträgt er 25%/, []);
  await said(floor, doc, 5, /2070 bei 29 % \(\+ 4 Prozentpunkte gegenüber dem Basisszenario\).*um etwa 1 Prozentpunkt höher aus als im Basisszenario/,
    [[RATE, 2070, { without: 25, with: 29, change: 4 }, { note: BASE }], [LEVEL, 2070, { without: 40.5, with: 48 }, { note: BASE }], [VALUE, 2070,
      { change: 1 }]]);
  const prices = { ...COUNCIL.prices, starts: "2026", assumes: "pay grows 1% a year faster than prices" };
  const p48 = together({ ...prices, key: "prices-start-48", measure: "running pensions follow prices, new pensions start at a level of 48%" },
    "pensions_follow_pay 0 and new pensions start at a level of 0.48"), p50 = together({ ...prices, key: "prices-start-50",
    measure: "running pensions follow prices, new pensions start at a level of 50%" }, "pensions_follow_pay 0 and new pensions start at a level of 0.5");
  await said(p48, doc, 8, /bis 2070 immer noch deutlich auf 26½%/, [[RATE, 2070, { without: 25, with: 26.5 },
    { note: `${BASE}; dearer than the law then, because the level at the start is higher` }]]);
  await said(p50, doc, 8, /Er ist 2070 aber noch 2½ Prozentpunkte höher als im Basisszenario/, [[RATE, 2070, { without: 25, change: 2.5 }, { note: BASE }]]);
  const age = { key: "age-life-with-floor-48", measure: "regular retirement age follows life expectancy, level guaranteed at 48%", lever: "retirement_age",
    from: 67, to: 69, unit: "years", starts: "2032", assumes: "gut 69 years in 2070; compared with the same guarantee at 67" };
  await said(age, doc, 11, /Beitragssatz 2070 mit 27 % um 2 Prozentpunkte geringer.*jedoch ½ Prozentpunkt weniger/, [[RATE, 2070, { without: 29, with: 27,
    change: -2 }, { note: "without: page 5" }], [VALUE, 2070, { change: -0.5 }]]);
  for (const [start, without, after, printed] of [[48, 26.5, 24.5, "24½ %"], [50, 27.5, 25.5, "gut 25½ %"]]) await said({ ...age,
    key: `age-life-with-prices-${start}`,
    measure: `regular retirement age follows life expectancy, running pensions follow prices from a start at ${start}%`,
    assumes: "gut 69 years in 2070; compared with the same rule of prices at 67" }, doc, 11,
  /Beitragssatz im Jahr 2070 eine Größenordnung von gut 25½ % \(Startniveau 50 %\) bzw\. 24½ % \(Startniveau 48 %\)/, [[RATE, 2070, { without, with: after },
    { note: `with: ${printed}, footnote 32; without: page 8` }]]);
}

// ---------------------------------------------------------------- 8. Commission of 2020: yearly tables 6 and 7
{
  const doc = "kvg-2020", rate = await text(doc, 87), money = await text(doc, 89), HEAD = "Jahr Basis KK HL48 HL46 M48 M47";
  if (!rate.includes(HEAD) || !money.includes(HEAD)) throw new Error("kvg-2020: other columns");
  const lines = (t) => new Map([...t.matchAll(/(20[1-6]\d)((?: \d+,\d){11})(?= )/g)].map((x) => [+x[1], x[2].trim().split(" ").map((n) => n.replace(",",
    "."))]));
  const six = lines(rate), seven = lines(money), capped = "always together with a highest contribution rate of 23%, the federal budget pays the rest";
  if (six.size !== 43 || seven.size !== 43) throw new Error(`kvg-2020: ${six.size} and ${seven.size} years`);
  const base = { starts: "2026", assumes: capped };
  const MODELS = [
    [1, together({ ...base, key: "prices-start-48-cap-23",
      measure: "running pensions follow prices, new pensions start at a level of 48%, contribution rate at most 23%" },
    "pensions_follow_pay 0, new pensions start at a level of 0.48 and pension_contribution_rate_cap 0.23")],
    [2, together({ ...base, key: "floor-48-cap-23", measure: "guaranteed level of 48% and contribution rate of at most 23%" },
      "pension_level_floor 0.48 and pension_contribution_rate_cap 0.23")],
    [3, together({ ...base, key: "floor-46-cap-23", measure: "guaranteed level of 46% and contribution rate of at most 23%" },
      "pension_level_floor 0.46 and pension_contribution_rate_cap 0.23")],
    [4, together({ ...base, key: "half-prices-start-48-cap-23",
      measure: "running pensions follow half pay and half prices, new pensions start at 48%, contribution rate at most 23%" },
    "pensions_follow_pay 0.5, new pensions start at a level of 0.48 and pension_contribution_rate_cap 0.23")],
  ];
  for (const [col, m] of MODELS) for (let y = 2026; y <= 2060; y++) {
    add(m, { doc, page: 87 }, RATE, y, { without: six.get(y)[0], with: six.get(y)[col] }, { note: "table 6" });
    add(m, { doc, page: 89 }, FEDERAL, y, { without: seven.get(y)[0], change: seven.get(y)[col] }, { unit: ["billion euros without inflation", 0],
      note: "table 7; real, prices rise 1.8% a year; year of the prices not printed" });
  }
  await said(COUNCIL.age, doc, 92, /im Jahr 2045 .* um gut 0,5 Prozentpunkte niedriger .* im Jahr 2060 ergäbe sich ein um rund 1 Prozentpunkt geringerer/,
    [[RATE, 2045, { change: -0.5 }, { note: "gut 0,5" }], [RATE, 2060, { change: -1 }, { note: "rund 1" }]]);
}

// ---------------------------------------------------------------- 9. EU Ageing Report 2024, country paper on Germany, table 17
{
  const doc = "eu-ar-2024-de", page = 28, t = await text(doc, page), YEARS = [2022, 2030, 2040, 2050, 2060, 2070];
  const line = (name) => { const m = name.exec(t); if (!m) throw new Error(`table 17: ${name}`);
    return t.slice(m.index + m[0].length).trim().split(" ").slice(0, 7).map(Number); };
  const share = "compared with the base run", SCENARIOS = [
    [/Higher migration \(\+33%\)/, { key: "migration-up-third", measure: "a third more migrants a year", lever: "net_migration_factor", from: 1, to: 1.33,
      unit: "times the base run", assumes: "base about 236,000 to 266,000 a year from 2030 on (table 2, page 13)" }],
    [/Low er migration \(-33%\)/, { key: "migration-down-third", measure: "a third fewer migrants a year", lever: "net_migration_factor", from: 1, to: 0.67,
      unit: "times the base run", assumes: "base about 236,000 to 266,000 a year from 2030 on (table 2, page 13)" }],
    [/Higher employment rate of older w orkers \(\+10 pps\)/, { key: "older-up-10", measure: "ten points more older people at work",
      lever: "older_people_at_work", from: 0, to: 0.1, unit: "points added to the share at work" }],
    [/link retirement age to longevity/, { key: "age-life", measure: "regular retirement age rises so that the time on a pension stays as long as now",
      lever: "retirement_age_share_of_longer_life", from: 0, to: 1, unit: "share",
      assumes: "the paper keeps the time on a pension constant; it warns to read the result with care" }],
    [/constant retirement age/, { key: "age-frozen", measure: "retirement ages stay as they are, the rise to 67 stops", lever: "retirement_age", from: 67,
      to: "as in 2022", unit: "years" }],
    [/constant benefit ratio/, { key: "benefit-ratio-kept", measure: "pensions may fall by at most 10% against pay", lever: "pension_against_pay_floor",
      from: "none", to: 0.9, unit: "share of the first year" }],
  ];
  const first = line(/Baseline \(%GDP\)/);
  if (first[0] !== 10.2 || first[5] !== 11.4) throw new Error("table 17: other base");
  for (const [name, m] of SCENARIOS) line(name).slice(1, 6).forEach((change, i) => add({ ...m, starts: "" }, { doc, page }, "pension_spending_share",
    YEARS[i + 1], { without: first[i + 1], change }, { note: `table 17; ${share}; counts civil servants' pensions too` }));
}

// ---------------------------------------------------------------- 10. Finance ministry, sustainability report of 2024
{
  const doc = "btd-20-11235", m = { ...COUNCIL.migration, from: 350000, to: 450000, assumes: "good case T+ with high migration" };
  await said(m, doc, 68, /in 2070 um 1,3 Prozentpunkte niedriger/, [["age_related_public_spending_share", 2070, { change: -1.3 }, { unit: ["share of GDP", -2],
    note: "pensions, health, care, unemployment, education and families together, not pensions alone" }]]);
  await said(m, doc, 69, /jährlich \+100\.000 0,70 -0,32 1,47 -1,20/, [["lasting_budget_gap_s2", "for good", { without: 2.67, with: 1.47, change: -1.2 },
    { unit: ["share of GDP", -2], note: "table 18: yearly saving needed for good" }]]);
}

// ---------------------------------------------------------------- 11. Pension report 2026: more or less employment
{
  const doc = "rvb-2026", page = 32, t = await text(doc, page);
  const part = [...t.matchAll(/(20[2-4]\d)((?: \d\d,\d){9})/g)].map((x) => [+x[1], x[2].trim().split(" ").map((n) => n.replace(",", "."))]);
  if (part.length !== 15) throw new Error(`rvb-2026: ${part.length} years`);
  const less = { key: "jobs-low", measure: "fewer employees", lever: "employees_growth", from: 0, to: -0.005, unit: "points added to yearly growth",
    starts: "2027", assumes: "gap grows until 2030 and is phased out by 2040: 36.7 instead of 38.3 million employees in 2040 (page 45); middle pay" };
  const more = { ...less, key: "jobs-high", measure: "more employees", to: 0.005,
    assumes: "gap grows until 2030 and is phased out by 2040: about 39.9 instead of 38.3 million employees in 2040 (page 45); middle pay" };
  await said(more, doc, 44, /Erhöhung der Zuwachsraten der Beschäftigung der mittleren Variante um 0,5 Prozentpunkte/, []);
  for (const [y, v] of part) if (y >= 2027) { add(less, { doc, page }, RATE, y, { without: v[4], with: v[3] }, { note: "table B 2.1" }); add(more, { doc,
    page }, RATE, y, { without: v[4], with: v[5] }, { note: "table B 2.1" }); }
}

// ---------------------------------------------------------------- 12. What a point and what a billion is worth
{
  const POINT = "money_per_point_of_the_rate", bn = ["billion euros", 0], one = { key: "one-point", measure: "contribution rate one point higher",
    lever: "pension_contribution_rate", from: 0, to: 0.01, unit: "points added", starts: "" };
  await said(one, "btd-20-11898", 33,
    /Wert eines Beitragssatzpunktes in der gesetzlichen Rentenversicherung rund 19,2 Milliarden Euro, wovon rund 14,7 Milliarden Euro auf Pflichtbeiträge aus Beschäftigung/, [[POINT, 2024, { change: 19.2 }, { unit: bn, note: "aktuell, paper of June 2024; 14.7 of it from employees and employers" }]]);
  const tenth = { ...one, key: "tenth-point", measure: "contribution rate a tenth of a point higher", to: 0.001 },
    half = "for employers; the same amount again for employees; contributions of the federal budget and others come on top";
  await said(tenth, "btd-19-4668", 31, /jeweils knapp 0,6 Milliarden Euro jährlich je Zehntel Prozentpunkt/, [["contributions_of_employers", 2018,
    { change: 0.6 }, { unit: bn, note: `knapp 0,6; ${half}` }]]);
  await said(tenth, "btd-18-909", 20, /jeweils knapp 0,5 Mrd\. Euro jährlich je Zehntel Prozentpunkt/, [["contributions_of_employers", 2014, { change: 0.5 },
    { unit: bn, note: `knapp 0,5; ${half}` }]]);
  const cut = { key: "billion-less", measure: "one billion euros less federal money in 2027", lever: "federal_money_added", from: 0, to: -1,
    unit: "billion euros", starts: "2027", assumes: "one year only" };
  await said(cut, "hh-hearing-2026-10", 35, /entspricht 1 Mrd\. Euro rund 0,05 Beitragssatzpunkten; ein Beitragssatzanstieg wird für 2028 erwartet/, [[RATE,
    2028, { change: 0.05 }, { note: "second hand: an expert quotes the pension insurance's statement of 15 September 2026, which we could not open" }]]);
  const fund = (key, amount) => ({ key, measure: `a fund built from ${amount} by the federal budget pays its yield to the pension insurance`,
    lever: "federal_fund_paid_in_per_year", from: 0, unit: "billion euros a year", starts: "2023",
    assumes: "real yield 5% a year, only the yield is paid out" });
  await said({ ...fund("fund-12", "12 billion euros a year"), to: 12 }, SVR, 56,
    /Kapitalstock von 258,9 Mrd Euro zusammen, was den Beitragssatz um 0,6 Prozentpunkte senken könnte/, [[RATE, 2038, { change: -0.6 }, { note: "box 28" }]]);
  await said({ ...fund("fund-21", "21.1 billion euros a year"), to: 21.1 }, SVR, 56,
    /Beitragssatzsenkung von einem Prozentpunkt ab dem Jahr 2038 wäre ein Kapitalstock von 454,6 Mrd Euro notwendig.*21,1 Mrd Euro/, [[RATE, 2038,
    { change: -1 }, { note: "box 28" }]]);
}

// ---------------------------------------------------------------- 13. Commission on old-age security, June 2026, and the Bundesbank on it
const ALPHA33 = { key: "alpha-33", measure: "ageing factor counts a third instead of a quarter", lever: "pension_sustainability_weight", from: 0.25, to: 0.33,
  unit: "share", starts: "2032" };
{
  const doc = "ask-2026", v = (change) => ({ change }), NONE = "not named";
  const half = { key: "age-plus-half-year", measure: "regular retirement age half a year higher", lever: "retirement_age", from: 67, to: 67.5, unit: "years",
    starts: "2032", assumes: "people really retire six months later" };
  await said(half, doc, 23,
    /Beitragssatzes um 0,35 bis 0,5 Prozentpunkte gerechnet werden\. Gleichzeitig kann sich das Sicherungsniveau um 0,3 bis 0,5 Prozentpunkte erhöhen/, [
    [RATE, NONE, v(-0.35), { id: "small", note: "small end of the printed range; no year, effect begins in the middle of the 2030s and grows" }], [RATE, NONE,
      v(-0.5), { id: "large", note: "large end of the printed range" }],
    [LEVEL, NONE, v(0.3), { id: "small", note: "small end of the printed range" }], [LEVEL, NONE, v(0.5), { id: "large",
      note: "large end of the printed range" }]]);
  const end = { key: "full-pension-45-ended", measure: "no full pension after 45 years any more", lever: "early_full_pension_age", from: 65, to: "none",
    unit: "years", starts: "" };
  await said({ ...end, assumes: "people retire at the same age and accept the deduction" }, doc, 25,
    /430 Millionen Euro pro Jahr des Rentenbezugs und pro Rentenzugangsjahrgang/, [["spending_per_year_group", "each year on a pension", v(-0.43),
    { unit: ["billion euros", 0], note: "for one year's new pensioners, values of 2025" }]]);
  await said({ ...end, key: "full-pension-45-ended-later", assumes: "all of them retire one year later" }, doc, 25,
    /ca\. 6,5 Milliarden Euro pro Rentenzugangsjahrgang/, [["spending_per_year_group", "not named", v(-6.5), { unit: ["billion euros", 0],
    note: "about, for one year's new pensioners who each start a year later; our reading: every year brings a new group, so about this much every year" }]]);
  await said(ALPHA33, doc, 38, /Beitragssatz bis 2040 um rund einen halben Prozentpunkt, bis 2060 um fast einen Prozentpunkt/, [[RATE, 2040, v(-0.5),
    { note: "rund ein halber Punkt; does not fit figure 5 on page 76, see README" }], [RATE, 2060, v(-1), { note: "fast ein Punkt" }]]);
  const self = { ...COUNCIL.self, key: "self-employed-all", measure: "all self-employed without other cover insured, those already at work may opt out", to: 1,
    starts: "" };
  await said(self, doc, 52, /mittelfristig um 0,5 Prozentpunkte sinken, das Sicherungsniveau um bis zu 0,5 - 0,6 Prozentpunkte erhöht/, [[RATE, "medium term",
    v(-0.5)], [LEVEL, "medium term", v(0.5), { id: "small", note: "small end of the printed range bis zu 0,5 - 0,6" }], [LEVEL, "medium term", v(0.6),
    { id: "large", note: "large end of the printed range" }]]);
}
{
  const doc = "bbk-2026-08";
  await said(ALPHA33, doc, 15, /Versorgungsniveau dadurch 2050 um überschlägig 0,4 Prozentpunkte niedriger/, [[LEVEL, 2050, { change: -0.4 },
    { note: "überschlägig; pensions about 1% lower" }]]);
  const fund = { key: "funded-2", measure: "new contribution of 2% for the funded pension, counted in the yearly pension rise",
    lever: "funded_pension_contribution_rate", from: 0, to: 0.02, unit: "share", starts: "2028", assumes: "in four steps until 2031" };
  await said(fund, doc, 15, /Beitragssatz im Umlageverfahren um rund ½ Prozentpunkt reduzieren/, [[RATE, "after 2031", { change: -0.5 },
    { note: "the rate without the new 2%; no year printed" }]]);
  const SHOWN = "Commission on old-age security 2026, as read by the Bundesbank";
  const all = { key: "commission-package", measure: "all proposals of the commission of 2026 together", lever: "package", from: "", to: "", unit: "",
    starts: "2028" };
  await said(all, doc, 16, /fast 21½ % im Jahr 2050 steigen\. Bei Umsetzung des Gesamtpakets fiele er 2050 mit gut 20 %/, [[RATE, 2050, { without: 21.5,
    with: 20, change: -1.5 }, { who: SHOWN, note: "about; the rate without the new 2% for the funded pension; not a calculation of the Bundesbank" }]]);
  await said(all, doc, 16, /2050 etwa 0,2 Prozentpunkte niedriger \(entspricht 2026 etwa 10 Mrd €\)/, [["federal_money_share", 2050, { change: -0.2 },
    { who: SHOWN, note: "about 10 billion euros of 2026; not a calculation of the Bundesbank" }]]);
}

// ---------------------------------------------------------------- 14. Draft law of 27 November 2026
{
  const doc = "refe-2026-11-27", SHORTRUN = [2027, 2028, 2029, 2030, 2031], LONGRUN = [2032, 2033, 2035, 2040, 2045, 2050];
  const three = [RATE, LEVEL, SPEND], base = new Map();
  const PACKAGE = { key: "draft-all", measure: "all measures of the draft law together, without the funded pension", lever: "package", from: "", to: "",
    unit: "", starts: "2027" };
  const AGES = { key: "draft-ages",
    measure: "old-age pensions: retirement age tied to life expectancy, stricter 45 years, earliest age 64 instead of 63, deduction 0.4% a month",
    lever: "package", from: "", to: "", unit: "", starts: "2028",
    assumes: "four changes together; depends on whether people work longer; age 67.5 about 2042" };
  const SELF = { ...COUNCIL.self, key: "draft-self-employed", measure: "all new self-employed insured (start of business from 2027 on)", to: 1,
    starts: "2030" };
  const MINI = { key: "draft-small-jobs", measure: "people in small jobs can no longer opt out", lever: "small_jobs_opt_out", from: 1, to: 0,
    unit: "yes or no", starts: "2028", assumes: "nobody changes behaviour; with the matching change for pay just above the limit (Übergangsbereich)" };
  /** order "blocks": all years without, then all years with. order "years": without and with side by side for each year. */
  async function table(m, page, heading, years, order, note) {
    const n = years.length, all = numbers(await text(doc, page), heading, n * 6);
    if (all.length !== n * 6) throw new Error(`${doc} page ${page}: ${all.length} numbers`);
    years.forEach((y, i) => three.forEach((o, j) => {
      const [without, after] = order === "blocks" ? [all[i * 3 + j], all[n * 3 + i * 3 + j]] : [all[i * 6 + j], all[i * 6 + 3 + j]];
      const known = base.get(`${o} ${y}`);
      if (known !== undefined && known !== without) throw new Error(`${doc} page ${page}: ${o} ${y} without the law is ${without}, elsewhere ${known}`);
      base.set(`${o} ${y}`, without);
      add(m, { doc, page }, o, y, { without, with: after }, { note });
    }));
  }
  const S = /2027 2028 2029 2030 2031 geltendes Recht/, L = /2032 2033 2035 2040 2045 2050 geltendes Recht/;
  await table(PACKAGE, 2, S, SHORTRUN, "blocks", "spending with health insurance of pensioners; page 120 prints 464.8 for 2028 and 478.2 for 2029");
  await table(PACKAGE, 3, L, LONGRUN, "blocks", "spending with health insurance of pensioners");
  await table(AGES, 122, S, SHORTRUN, "years"); await table(AGES, 122, L, LONGRUN, "years");
  const second = (await text(doc, 122)).lastIndexOf("2027 2028 2029 2030 2031 geltendes Recht");
  await table(SELF, 122, second, SHORTRUN, "years"); await table(SELF, 123, L, LONGRUN, "years");
  await table(MINI, 123, S, SHORTRUN, "years");
  await table(MINI, 123, (await text(doc, 123)).lastIndexOf("2032 2033 2035 2040 2045 2050 geltendes Recht"), LONGRUN, "years");
  for (const [heading, years, size] of [[/2027 2028 2029 2030 2031 Bund/, SHORTRUN, 7], [/2032 2033 2035 2040 2045 2050 Bund/, LONGRUN, 6]]) {
    const all = numbers(await text(doc, 4), heading, years.length * size);
    years.forEach((y, i) => {
      const v = all.slice(i * size, i * size + 6), sum = v.slice(0, 5).reduce((a, b) => a + b, 0);
      if (Math.abs(sum - v[5]) > 0.21) throw new Error(`${doc} page 4: federal money of ${y} adds up to ${sum}, printed ${v[5]}`);
      add(PACKAGE, { doc, page: 4 }, FEDERAL, y, { change: v[5] }, { note: "total of five items, checked by their sum" });
    });
  }
}

// ---------------------------------------------------------------- 15. Added by the second reader: pension insurance 2007, government 2010 and 2014
{
  const v = (change) => ({ change }), AGE67 = { key: "age-67", measure: "regular retirement age from 65 to 67 alone", lever: "retirement_age", from: 65, to: 67,
    unit: "years",
    starts: "2012", assumes: "in steps until 2031" };
  const FULL45 = { key: "full-pension-45", measure: "full pension at 65 after 45 years when the regular age is 67", lever: "early_full_pension_age",
    from: "none", to: 65,
    unit: "years", starts: "2012", assumes: "strict rule of 2007 on what counts towards the 45 years" };
  await said(AGE67, "btd-16-4583", 12, /noch keine größere Finanzwirkung auf den Beitragssatz \(0,1 Prozentpunkte\)/, [[RATE, 2015, v(-0.1)]]);
  await said(AGE67, "btd-16-4583", 12, /auf 67 Jahre im Zusammenhang stünden, verminderten davon den Beitragssatz um 0,5 Prozentpunkte/, [[RATE, 2030,
    v(-0.5)]]);
  await said(FULL45, "btd-16-4583", 12, /um ca\. 2,1 Mrd\. Euro im Jahr 2030; .{0,90}Beitragssatzwirkung von 0,1 bis 0,2 Prozentpunkten/, [[SPEND, 2030, v(2.1),
    { note: "savings lost, prices not named" }], [RATE, 2030, v(0.1), { id: "small", note: "small end of the printed range" }], [RATE, 2030, v(0.2),
      { id: "large",
    note: "large end of the printed range" }]]);
  await said(AGE67, "btd-18-3127", 7,
    /Entlastung des Beitragssatzes zur allgemeinen Rentenversicherung von 0,5 Prozentpunkten und zu einem um 0,6 Prozentpunkte höheren/, [
    [RATE, 2030, v(-0.5)], [LEVEL, 2030, v(0.6)]]);
  const floor46 = { ...COUNCIL.floor, key: "floor-46", measure: "guaranteed pension level of 46% for good", to: 0.46, starts: "2025", assumes: "" };
  await said(floor46, "btd-17-3814", 19,
    /mit 44,5 Prozent im Jahr 2030.*auf knapp acht Milliarden Euro jährlich belaufen würde\. Dies entspricht einer Beitragssatzerhöhung um gut 0,7/, [
    [RATE, 2030, v(0.7), { note: "gut 0,7" }], [LEVEL, 2030, { without: 44.5, with: 46 }], [SPEND, 2030, v(8), { unit: ["billion euros of 2010", 0],
      note: "knapp acht, in values of today; the paper says money needed" }]]);
}

// ---------------------------------------------------------------- 16. Council 2020/21: figures 105 and 112, measured (curves.mjs)
{
  const doc = "svr-2020-21-ch6", curves = await measure(), at = "measured in the drawing of the PDF, good to about 0.02 points";
  const ENDED = { key: "full-pension-45-ended", measure: "no full pension after 45 years any more", lever: "early_full_pension_age", from: 65, to: "none",
    unit: "years",
    starts: "2021", assumes: "under the law then its age still rose in steps to 65 for birth year 1964" };
  const NOMOTHERS = { key: "child-years-taken-back", measure: "both mothers' pensions of 2014 and 2018 taken back", lever: "child_years_before_1992", from: 2.5,
    to: 1,
    unit: "years per child", starts: "2021" };
  const AGE = together({ key: "age-life-and-45-ended",
    measure: "regular retirement age follows life expectancy (two thirds of each gain), and no full pension after 45 years any more",
    starts: "2031", assumes: "working paper 06/2020 of the council, page 25, footnote 28, says that the full pension after 45 years ends too" },
  "retirement_age_share_of_longer_life 0.667 and early_full_pension_age none");
  const CAP = { key: "cap-20", measure: "highest contribution rate of 20%, pensions carry the rest", lever: "pension_contribution_rate_cap", from: "none",
    to: 0.2, unit: "share",
    starts: "2026" };
  const BOTH = together({ key: "cap-20-with-floor-48",
    measure: "highest contribution rate of 20% together with the guaranteed level of 48%, the federal budget pays the rest",
    starts: "2026" }, "pension_level_floor 0.48 and pension_contribution_rate_cap 0.2");
  const OUT = { rate: [RATE], level: [LEVEL], federal: ["federal_money_share"], age: ["average_age_at_pension_start", { unit: ["years", 0] }] };
  const add2020 = (figure, page, m, who, outcomes, years) => { for (const o of outcomes) for (const y of years) {
    const without = curves[figure][`${o} base ${y}`], after = curves[figure][`${o} ${who} ${y}`], [outcome, extra] = OUT[o];
    add(m, { doc, page }, outcome, y, { without, with: after }, { ...extra, note: `figure ${figure}, ${at}` });
  } };
  for (const [m, who] of [[ENDED, "ended45"], [NOMOTHERS, "mothers"]]) add2020(112, 33, m, who, ["rate", "level", "federal"], [2025, 2030, 2080]);
  add2020(112, 33, ENDED, "ended45", ["age"], [2030, 2080]);
  add2020(105, 18, AGE, "age", ["rate", "level", "federal", "age"], [2030, 2080]);
  add2020(105, 18, { ...COUNCIL.floor, assumes: "" }, "floor", ["rate", "level", "federal"], [2030, 2080]);
  add2020(105, 18, CAP, "cap", ["rate", "level", "federal"], [2030, 2080]);
  add2020(105, 18, BOTH, "both", ["federal"], [2030, 2080]);
}

// ---------------------------------------------------------------- 17. Council, working paper 05/2016
{
  const doc = "svr-ap-2016-05", base = "base on page 8", w = (without, after) => ({ without, with: after });
  await said({}, doc, 8, /Beitragssatz steigt bis 2060 auf 24,0 % und bis 2080 weiter auf 24,3 %; das Rentenniveau fällt bis 2060 auf 42,0 %, bis 2080 auf 41,3 %/, []);
  /** Rate and level in 2060 and 2080 against the base run. */
  async function four(m, page, words, rate, level, note = "", in2080 = m) {
    const extra = { note: base }, rounded = { note: [base, note].filter(Boolean).join("; ") };
    await said(m, doc, page, words, [[RATE, 2060, w(24, rate[0]), extra], [LEVEL, 2060, w(42, level[0]), rounded]]);
    await said(in2080, doc, page, words, [[RATE, 2080, w(24.3, rate[1]), extra], [LEVEL, 2080, w(41.3, level[1]), rounded]]);
  }
  const behave = "people retire three quarters of a year later for each year that the age rises";
  await four({ key: "age-65", measure: "regular retirement age back to 65 instead of rising to 67", lever: "retirement_age", from: 67, to: 65, unit: "years",
    starts: "2016",
    assumes: behave }, 13, /würde bis 2060 auf 40 % zurückgehen und dort verharren\. Der Beitragssatz würde 2060 25,0 % erreichen und bis 2080 leicht weiter auf 25,3 %/, [25, 25.3],
  [40, 40]);
  const later = { key: "age-69", measure: "regular retirement age rises by one month a year from 2031 on: 69 in 2060, 71 in 2080", lever: "retirement_age",
    from: 67, to: 69,
    unit: "years", starts: "2031", assumes: `\`to\` is the age reached in the year of the row; ${behave}` };
  await four(later, 14,
  /fällt bis 2060 auf rund 43 % und stabilisiert sich bis 2080 bei 42 %\. Der Beitragssatz steigt bis 2060 auf 23,0 % und bis 2080 weiter auf 23,8 %/, [23,
    23.8], [43, 42],
  "level rounded in the paper", { ...later, to: 71 });
  const floor45 = { ...COUNCIL.floor, key: "floor-45", measure: "guaranteed pension level of 45% for good", to: 0.45, starts: "2016",
    assumes: "binds from 2039 on" };
  await four(floor45, 16, /erhöht er sich nunmehr bis 2060 auf 25,5 % und bis 2080 weiter auf 26,2 %/, [25.5, 26.2], [45, 45]);
  const joined = /auf rund 44 %, .{0,120}jeweils auf etwa 43 %\. Der Beitragssatz steigt bis 2060 auf 23,2 %, 23,5 % bzw\. 23,6 %.*jeweils auf knapp 42 %, der Beitragssatz steigt auf 24,8 %, 24,6 % bzw\. 24,5 %/;
  const round = "level rounded in the paper";
  await four(together({ key: "civil-servants-and-self-employed", measure: "all new civil servants and all new self-employed insured in the public pension",
    starts: "2016" },
    "insured_new_civil_servants 1 and insured_new_self_employed 1"), 20, joined, [23.2, 24.8], [44, 42], round);
  const self = { ...COUNCIL.self, to: 1, starts: "2016" };
  await four({ ...self, key: "self-employed-with-professions", measure: "all new self-employed insured, also those with a scheme of their profession" }, 20,
    joined, [23.5, 24.6], [43, 42], round);
  await four({ ...self, key: "self-employed-all", measure: "all new self-employed without other cover insured" }, 20, joined, [23.6, 24.5], [43, 42], round);
  const moved = /bis 2060 auf rund 41 %, .{0,60}auf knapp 43 %\. Bis 2080 sinkt es weiter auf rund 40,5 % bzw\. auf rund 42 %\. Der Beitragssatz steigt bis 2060 auf 24,3 % bzw\. 23,6 % und bis 2080 weiter auf 24,5 % bzw\. 24,4 %/;
  const moves = { ...COUNCIL.migration, from: 100000, assumes: "" };
  await four({ ...moves, to: 200000, starts: "2019" }, 21, moved, [23.6, 24.4], [43, 42], round);
  await four({ ...moves, key: "migration-none", measure: "no net migration", to: 0, starts: "2023" }, 21, moved, [24.3, 24.5], [41, 40.5], round);
}

// ---------------------------------------------------------------- 18. Scientific Advisory Board at the economics ministry, 2021
{
  const doc = "bmwi-beirat-2021",
    words = /\(mindestens 46 % Sicherungsniveau\/maximal 23 % Beitragssatz bis mindestens 48 % Sicherungsniveau\/maximal 20 % Beitragssatz\) zwischen 25 und 83 Mrd\. Euro im Jahr 2045 bzw\. zwischen 51 und 109 Mrd\. Euro im Jahr 2060/;
  for (const [floor, cap, first, last] of [[46, 23, 25, 51], [48, 20, 83, 109]]) await said(together({ key: `floor-${floor}-cap-${cap}`, starts: "2025",
    measure: `guaranteed level of ${floor}% and contribution rate of at most ${cap}%, the federal budget pays the rest` },
  `pension_level_floor 0.${floor} and pension_contribution_rate_cap 0.${cap === 20 ? 2 : cap}`), doc, 24, words, [[2045, first], [2060, last]].map(([y,
    n]) => [FEDERAL, y, { change: n },
    { unit: ["billion euros, scaled to the federal budget of 2020", 0], note: "extra money on top of the subsidies of the law" }]));
}

// ---------------------------------------------------------------- 19. Council 2026/27 on the commission's proposals and the full pension after 45 years
{
  const doc = "svr-2026-27", v = (change) => ({ change }), SHARE = "federal_money_share";
  const five = together({ key: "commission-five", starts: "2028",
    measure: "five recommendations of the commission of 2026: retirement age tied to life expectancy, no full pension after 45 years, ageing factor 0.33, self-employed, funded pension" },
  "retirement_age_share_of_longer_life 0.667, early_full_pension_age none, pension_sustainability_weight 0.33, insured_new_self_employed 1 and funded_pension_contribution_rate 0.02");
  await said(five, doc, 150, /im Jahr 2040 eine Entlastung von 9,6 Mrd Euro bzw\. 0,17 % des BIP/, [[FEDERAL, 2040, v(-9.6)], [SHARE, 2040, v(-0.17)]]);
  await said(five, doc, 150,
    /Im Jahr 2030 fällt die Entlastung mit weniger als 1 Mrd Euro bzw\. 0,01 % des BIP.{0,60}bis zum Jahr 2035 jedoch auf rund 5,4 Mrd Euro bzw\. 0,1 % des BIP/, [
    [SHARE, 2030, v(-0.01), { note: "less than one billion euros" }], [FEDERAL, 2035, v(-5.4)], [SHARE, 2035, v(-0.1)]]);
  const ended = { key: "full-pension-45-ended", measure: "no full pension after 45 years any more", lever: "early_full_pension_age", from: 65, to: "none",
    unit: "years",
    starts: "", assumes: "people retire at the same age and accept the deduction; three to four years' new pensioners affected by 2030" };
  await said(ended, doc, 151, /bis zum Jahr 2030 auf rund 1,3 bis 1,7 Mrd Euro jährlich aufsummieren/, [[SPEND, 2030, v(-1.3), { id: "small",
    note: "small end of the printed range" }],
    [SPEND, 2030, v(-1.7), { id: "large", note: "large end of the printed range" }]]);
}

// ---------------------------------------------------------------- write
const quote = (v) => /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v);
const csv = (columns, list) => `${columns.join(",")}\n${list.map((r) => columns.map((c) => quote(r[c] ?? "")).join(",")).join("\n")}\n`;
const twice = rows.map((r) => r.id).filter((id, i, a) => a.indexOf(id) !== i);
if (twice.length) throw new Error(`same id twice: ${twice.slice(0, 5)}`);
const files = { "estimates.csv": csv(COLUMNS, rows), "documents.csv": csv("doc,title,published,entered,url,mark,read_by,checked_by".split(","),
  Object.entries(DOCUMENTS).map(([doc, d]) => ({ doc, ...d }))) };
if (process.argv.includes("--compare")) {
  for (const [name, content] of Object.entries(files)) if (readFileSync(join(HOME, name),
    "utf8") !== content) { console.error(`${name} is not what the papers give`); process.exitCode = 1; }
} else for (const [name, content] of Object.entries(files)) writeFileSync(join(HOME, name), content);
console.log(`${rows.length} rows from ${new Set(rows.map((r) => r.doc)).size} documents`);
