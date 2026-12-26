// Tables of Bundestag papers that exist only as a picture. Typed from the picture (node tools/source.mjs picture <url> <page>), numbers as printed, and checked by their printed sums.
//   node data/facts/de-measures/extract/typed.mjs     runs the sums
const line = (s) => s.trim().split(/\s+/).map(Number);
/** Pairs every year with its numbers: { without: [...], change: [...] } becomes [[2019, { without, change }], ...]. */
const by = (years, parts) => years.map((y, i) => [y, Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v[i]]))]);
const RATE = "pension_contribution_rate", LEVEL = "pension_level_before_tax", SPEND = "pension_spending", FEDERAL = "federal_money";
export const SUMS = []; // [name, parts, printed total, allowed gap from rounding]

// A law with several parts has the lever "package": its effect must not be compared with one lever of a calculator.

// ---- Bundestag paper 16/3794, page 57, tables 2 and 3
const Y07 = [2010, 2015, 2020, 2030];
const t07 = { age: line("0 -0.1 -0.2 -0.5"), madeUp: line("0 -0.5 -0.5 -0.6"), other: line("0 0 0 0"), all: line("0 -0.6 -0.7 -1.1"),
  subsidy: line("0 -1.5 -1.4 -3.2"), children: line("0 -0.4 -0.5 -0.9") };
SUMS.push(["16/3794 table 2", [t07.age, t07.madeUp, t07.other], t07.all, 0.001]);
const AGE67 = { key: "age-67", measure: "regular retirement age from 65 to 67 alone", lever: "retirement_age", from: 65, to: 67, unit: "years", starts: "2012",
  assumes: "in steps until 2031" };
const MADEUP = { key: "cuts-made-up", measure: "pension cuts prevented since 2005 made up by smaller rises from 2011 on", lever: "prevented_cuts_made_up",
  from: 0, to: 1, unit: "yes or no", starts: "2011" };
const WHOLE07 = { key: "whole", measure: "whole law of 2007: regular retirement age from 65 to 67, and pension cuts prevented since 2005 made up from 2011 on",
  lever: "package", from: "", to: "", unit: "", starts: "2011" };
const free = "without the rule that keeps the rate steady, so the parts add up to 0.1 more or less than table 1";

// ---- Bundestag paper 18/909, pages 16 to 18
const Y14 = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2025, 2030];
const t14 = {
  children: line("3.3 6.7 6.7 6.6 6.6 6.6 6.6 6.5 6.1"), full: line("0.9 1.9 2.2 2.0 1.9 1.8 1.8 2.1 3.1"), ill: line("0.1 0.2 0.3 0.4 0.5 0.7 0.8 1.4 2.1"),
    rehab: line("0.1 0.2 0.2 0.2 0.2 0.2 0.2 0.0 -0.3"),
  all: line("4.4 9.0 9.3 9.3 9.3 9.3 9.4 10.0 11.0"), rate: line("18.9 18.9 18.9 18.9 18.9 19.7 19.7 20.8 22.0"),
    level: line("47.9 47.8 47.7 47.5 47.4 47.4 46.9 45.4 43.7"),
  rateBefore: line("18.3 18.3 18.3 18.3 18.8 19.1 19.2 20.3 21.6"), levelBefore: line("47.8 48.0 48.3 48.2 48.3 48.0 47.5 46.0 44.4"),
};
SUMS.push(["18/909 table 1", [t14.children, t14.full, t14.ill, t14.rehab], t14.all, 0.11]);
const f14 = [line("929 951 977 1003"), line("246 251 261 271"), line("377 385 397 409"), line("-98 -153 -230 -254")], f14all = line("1454 1434 1405 1429");
SUMS.push(["18/909 table 3", f14, f14all, 1.01]);
const LAW14 = { key: "whole",
  measure: "whole law of 2014: full pension at 63 after 45 years, second child year, better pensions for people too ill to work, more rehabilitation",
  lever: "package", from: "", to: "", unit: "", starts: "2014-07" };
const FULL63 = { key: "full-pension-63", measure: "full pension at 63 instead of 65 after 45 years", lever: "early_full_pension_age", from: 65, to: 63,
  unit: "years", starts: "2014-07", assumes: "age goes back to 65 for people born from 1964 on" };
const CHILD2 = { key: "child-year-2", measure: "second child year for children born before 1992", lever: "child_years_before_1992", from: 1, to: 2,
  unit: "years per child", starts: "2014-07" };
const OLD = ["billion euros of 2014", 0],
  against13 = "without: pension report of 2013, so the difference also holds the law of February 2014 that kept the rate at 18.9%";

// ---- Bundestag paper 19/4668, pages 26, 27 and 29
const Y18 = [2019, 2020, 2021, 2022, 2023, 2024, 2025], Y18B = [2026, 2027, 2028, 2029, 2030];
const t18 = {
  children: line("3.8 3.8 3.8 3.8 3.8 3.8 3.8"), ill: line("0.1 0.3 0.5 0.7 0.8 0.9 1.0"), low: line("0.2 0.2 0.2 0.2 0.2 0.2 0.2"),
    all: line("4.1 4.3 4.5 4.7 4.8 4.9 5.0"),
  rate: line("18.6 18.6 18.6 18.6 19.3 19.9 20.0"), rateBefore: line("18.3 18.3 18.3 18.3 19.4 19.6 19.8"),
  levelBefore: line("48.2 48.4 48.5 48.3 48.5 48.0 47.4"), levelNoFloor: line("48.4 48.2 48.1 47.9 47.9 47.5 47.0"),
    level: line("48.4 48.2 48.1 48.0 48.1 48.0 48.0"),
};
SUMS.push(["19/4668 page 26", [t18.children, t18.ill, t18.low], t18.all, 0.001]);
const f18 = [line("0.25 0.26 0.28 0.28 -0.10 0.30 0.20"), line("0.66 0.68 0.70 0.72 -0.30 0.76 0.50"), line("0 0 0 0.50 0.53 0.57 0.58"),
  line("0 0 0 0 0 0 4.90"), line("-0.05 -0.09 -0.12 -0.11 -0.03 -0.05 0.06")];
const f18all = line("0.85 0.85 0.85 1.38 0.10 1.58 6.25");
SUMS.push(["19/4668 page 27", f18, f18all, 0.021]);
const f18b = [line("0.83 0.63 0.75 0.55 0.78"), line("2.26 1.73 2.09 1.51 2.21"), line("-0.03 -0.02 -0.07 -0.03 -0.08")],
  f18ball = line("3.06 2.34 2.77 2.03 2.91");
SUMS.push(["19/4668 page 29", f18b, f18ball, 0.011]);
export const LAW2018 = { key: "whole",
  measure: "whole law of 2018: level of at least 48% and rate of at most 20% until 2025, half a child year more, better pensions for people too ill to work, lower contributions for low pay",
  lever: "package", from: "", to: "", unit: "", starts: "2019", assumes: "without: law then, with equal shares in health contributions" };
const FLOOR18 = { ...LAW2018, lever: "pension_level_floor", from: "none", to: 0.48, unit: "share", key: "floor-48-alone",
  measure: "level of at least 48% until 2025 on top of the other parts of the law of 2018" };
const CAP18 = { key: "cap-20", measure: "contribution rate of at most 20% until 2025, the federal budget pays the rest",
  lever: "pension_contribution_rate_cap", from: "none", to: 0.2, unit: "share", starts: "2019", assumes: "together with the level of 48%" };
const HALF18 = { key: "child-half-year", measure: "half a child year more for children born before 1992", lever: "child_years_before_1992", from: 2, to: 2.5,
  unit: "years per child", starts: "2019" };

// ---- Bundestag paper 20/11898, page 30
const Y24 = [2024, 2025, 2026, 2027, 2028, 2030, 2035, 2040, 2045];
const t24 = {
  rate0: line("18.6 18.6 18.6 18.6 19.7 20.2 21.2 21.3 21.3"), level0: line("48.0 48.0 48.0 47.8 48.0 46.9 45.3 44.9 44.9"),
    spend0: line("372.4 392.9 412.3 433.8 453.6 482.0 566.9 653.6 754.7"),
  rate1: line("18.6 18.6 18.6 18.6 20.0 20.6 22.3 22.6 22.7"), level1: line("48 48 48 48 48 48 48 48 48"),
    spend1: line("372.4 392.9 412.3 434.6 453.9 491.1 595.1 693.2 799.7"),
  rate2: line("18.6 18.6 18.6 18.6 20.0 20.6 22.3 22.3 22.3"), spend2: line("372.4 392.9 412.3 434.6 453.9 491.1 595.1 694.5 802.0"),
};
const f24 = [line("-0.1 -0.2 -0.2 -0.3 0.5 1.8 5.6 5.9 6.7"), line("0 0 0 0 0.1 0.5 1.5 1.6 1.8"), line("0 0 0 0 -0.1 0.1 0.1 0.2 0.2")],
  f24all = line("-0.1 -0.2 -0.2 -0.3 0.5 2.3 7.2 7.7 8.7");
SUMS.push(["20/11898 federal money", f24, f24all, 0.11]);
const BILL24 = { key: "floor-48", measure: "level of at least 48% until 2039, paid by contributions and the usual federal share (bill Rentenpaket II)",
  lever: "pension_level_floor", from: "none", to: 0.48, unit: "share", starts: "2026",
  assumes: "with a higher smallest reserve and simpler rules for the subsidies; the bill did not become law" };
const FUND24 = { key: "fund-10-billion", measure: "10 billion euros a year from a state fund (Generationenkapital) for the pension insurance",
  lever: "yearly_payout_of_state_fund", from: 0, to: 10, unit: "billion euros", starts: "2036",
  assumes: "on average; without: the same bill without the fund" };

// ---- Bundestag paper 21/1929, page 22
const Y25 = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2035, 2040];
const t25 = {
  rate0: line("18.6 18.6 18.7 19.9 20.0 20.0 20.4 21.2 21.4"), level0: line("48.0 48.1 48.0 48.1 47.3 47.0 47.0 45.7 45.0"),
    spend0: line("394.4 413.1 433.6 454.1 468.5 483.3 502.7 572.7 659.1"),
  rate1: line("18.6 18.6 18.8 20.0 20.0 20.0 20.3 21.2 21.4"), level1: line("48.0 48.0 48.0 48.0 48.0 48.0 48.0 46.7 46.0"),
    spend1: line("394.4 412.9 433.5 463.0 476.3 496.9 518.3 589.9 677.5"),
  floor: line("0 0 0 0 3.6 9.3 11.0 13.2 15.1"), mothers: line("0 0 0 9.9 5.0 5.0 5.0 4.6 4.0"), all: line("0 -0.3 -0.4 10.4 8.7 14.5 15.9 18.5 19.9"),
};
SUMS.push(["21/1929 federal money", [line("0 -0.3 -0.3 0.4 0.1 0.1 -0.2 0.5 0.5"), line("0 0 0 0.1 0 0 -0.1 0 0"), line("0 0 0 0 0.1 0.2 0.2 0.2 0.2"),
  t25.floor, t25.mothers], t25.all, 0.11]);
const LAW25 = { key: "whole", measure: "whole law of 2025: level of at least 48% until 2031 and third child year, both refunded by the federal budget",
  lever: "package", from: "", to: "", unit: "", starts: "2026",
  assumes: "after 2031 pensions stay about one point higher; review in 2029" };
const FLOOR25 = { ...LAW25, lever: "pension_level_floor", from: "none", to: 0.48, unit: "share", key: "floor-48",
  measure: "level of at least 48% until 2031, refunded by the federal budget" };
const MOTHERS25 = { key: "child-year-3", measure: "third child year for children born before 1992, refunded by the federal budget",
  lever: "child_years_before_1992", from: 2.5, to: 3, unit: "years per child", starts: "2027", assumes: "the money for 2027 is paid in 2028" };

export const TABLES = [
  { measure: AGE67, doc: "btd-16-3794", page: 57, outcome: RATE, note: `table 2, ${free}`, values: by(Y07, { change: t07.age }) },
  { measure: MADEUP, doc: "btd-16-3794", page: 57, outcome: RATE, note: `table 2, ${free}`, values: by(Y07, { change: t07.madeUp }) },
  { measure: WHOLE07, doc: "btd-16-3794", page: 57, outcome: "federal_subsidy", note: "table 3", values: by(Y07, { change: t07.subsidy }) },
  { measure: WHOLE07, doc: "btd-16-3794", page: 57, outcome: "federal_contributions_for_children", note: "table 3", values: by(Y07, { change: t07.children }) },
  { measure: FULL63, doc: "btd-18-909", page: 16, outcome: SPEND, unit: OLD,
    note: "table 1, with health insurance of pensioners; lost contributions of about 0.6 billion in 2030 come on top (page 17)", values: by(Y14,
      { change: t14.full }) },
  { measure: CHILD2, doc: "btd-18-909", page: 16, outcome: SPEND, unit: OLD, note: "table 1, with health insurance of pensioners", values: by(Y14,
    { change: t14.children }) },
  { measure: LAW14, doc: "btd-18-909", page: 16, outcome: SPEND, unit: OLD, note: "table 1, with health insurance of pensioners", values: by(Y14,
    { change: t14.all }) },
  { measure: LAW14, doc: "btd-18-909", page: 17, outcome: RATE, note: `table 2; ${against13}`, values: by(Y14, { without: t14.rateBefore, with: t14.rate }) },
  { measure: LAW14, doc: "btd-18-909", page: 17, outcome: LEVEL, note: `table 2; ${against13}`, values: by(Y14, { without: t14.levelBefore,
    with: t14.level }) },
  { measure: LAW14, doc: "btd-18-909", page: 18, outcome: FEDERAL, note: `table 3, printed in million euros; ${against13}`, values: by(Y14.slice(0, 4),
    { change: f14all.map((x) => x / 1000) }) },
  { measure: LAW2018, doc: "btd-19-4668", page: 26, outcome: RATE, note: "", values: by(Y18, { without: t18.rateBefore, with: t18.rate }) },
  { measure: LAW2018, doc: "btd-19-4668", page: 26, outcome: LEVEL, note: "", values: by(Y18, { without: t18.levelBefore, with: t18.level }) },
  { measure: FLOOR18, doc: "btd-19-4668", page: 26, outcome: LEVEL,
    note: "without: the other parts of the law; the paper says the cost of the two limits cannot be put into a number on its own", values: by(Y18,
    { without: t18.levelNoFloor, with: t18.level }) },
  { measure: HALF18, doc: "btd-19-4668", page: 26, outcome: SPEND, note: "with health insurance of pensioners; prices not named", values: by(Y18,
    { change: t18.children }) },
  { measure: LAW2018, doc: "btd-19-4668", page: 27, outcome: FEDERAL, note: "2025 holds 4.90 billion for the rate of at most 20%", values: by(Y18,
    { change: f18all }) },
  { measure: CAP18, doc: "btd-19-4668", page: 27, outcome: FEDERAL,
    note: "line Beitragssatzgarantie; a yearly special payment of about 0.5 billion from 2022 on is not in it", values: by(Y18, { change: f18[3] }) },
  { measure: LAW2018, doc: "btd-19-4668", page: 29, outcome: FEDERAL, note: "both limits have ended", values: by(Y18B, { change: f18ball }) },
  { measure: BILL24, doc: "btd-20-11898", page: 30, outcome: RATE, note: "", values: by(Y24, { without: t24.rate0, with: t24.rate1 }) },
  { measure: BILL24, doc: "btd-20-11898", page: 30, outcome: LEVEL, note: "", values: by(Y24, { without: t24.level0, with: t24.level1 }) },
  { measure: BILL24, doc: "btd-20-11898", page: 30, outcome: SPEND, note: "", values: by(Y24, { without: t24.spend0, with: t24.spend1 }) },
  { measure: BILL24, doc: "btd-20-11898", page: 30, outcome: FEDERAL, note: "the table does not say whether the fund is counted", values: by(Y24,
    { change: f24all }) },
  { measure: FUND24, doc: "btd-20-11898", page: 30, outcome: RATE, note: "row 3 against row 2", values: by(Y24, { without: t24.rate1,
    with: t24.rate2 }).slice(6) },
  { measure: FUND24, doc: "btd-20-11898", page: 30, outcome: SPEND, note: "row 3 against row 2", values: by(Y24, { without: t24.spend1,
    with: t24.spend2 }).slice(6) },
  { measure: LAW25, doc: "btd-21-1929", page: 22, outcome: RATE, note: "", values: by(Y25, { without: t25.rate0, with: t25.rate1 }) },
  { measure: LAW25, doc: "btd-21-1929", page: 22, outcome: LEVEL, note: "", values: by(Y25, { without: t25.level0, with: t25.level1 }) },
  { measure: LAW25, doc: "btd-21-1929", page: 22, outcome: SPEND, note: "with health insurance of pensioners", values: by(Y25, { without: t25.spend0,
    with: t25.spend1 }) },
  { measure: LAW25, doc: "btd-21-1929", page: 22, outcome: FEDERAL, note: "all federal money", values: by(Y25, { change: t25.all }) },
  { measure: FLOOR25, doc: "btd-21-1929", page: 22, outcome: FEDERAL, note: "line Erstattungen Haltelinie", values: by(Y25, { change: t25.floor }) },
  { measure: MOTHERS25, doc: "btd-21-1929", page: 22, outcome: FEDERAL, note: "line Erstattungen Mütterrente", values: by(Y25, { change: t25.mothers }) },
];

/** Every printed total against its parts. Throws at the first that does not fit. */
export function checkSums() {
  for (const [name, parts, total, gap] of SUMS) total.forEach((printed, i) => {
    const sum = parts.reduce((a, p) => a + p[i], 0);
    if (parts.some((p) => p.length !== total.length) || !(Math.abs(
      sum - printed) <= gap)) throw new Error(`${name}, column ${i + 1}: parts add up to ${sum.toFixed(2)}, printed ${printed}`);
  });
  return SUMS.reduce((a, s) => a + s[2].length, 0);
}
if (process.argv[1] === import.meta.filename) console.log(`${checkSums()} printed sums fit`);
