// The German pension laws were read twice, by two groups that did not see each other: rules/de/pension/ and the figures of the calculator on one side
// ("rules"), the timeline on the other. This holds one against the other and prints every difference with the source that settles it.
//   node tools/compare-pension-laws.mjs          differences only
//   node tools/compare-pension-laws.mjs --all    also what agrees
// It changes nothing. A difference without an entry in SETTLED is new and makes it end with an error.
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readCsv } from "./notes.mjs";

const ROOT = join(import.meta.dirname, "..");
const LAST = 2027;

/** Who is right, by the first words of a difference. `missing`: the other side has no wrong figure, it has none. */
export const SETTLED = [
  { starts: "private saving, law of 2008", who: "timeline", kind: "missing",
    why: "The law of 26 June 2008 kept 2% for 2007 and 2008. So 4% is reached with the value for 2012 and the rise of 1 July 2013, not 2011. "
      + "The timeline ends with the law of 2004.",
    source: "https://media.offenegesetze.de/bgbl1/2008/bgbl1_2008_26.pdf", page: 4 },
  { starts: "lowest rate", who: "timeline", kind: "missing",
    why: "Section 287 (1) SGB VI: not below 18.6% until 2025. The event file says so under \"Not covered\", but there is no row.",
    source: "https://media.offenegesetze.de/bgbl1/2018/bgbl1_2018_40.pdf", page: 11 },
  { starts: "ceiling 2027", who: "timeline", kind: "missing",
    why: "The regulation for 2027 (106,200 euros), agreed on 20 November 2026, is not in the list yet.",
    source: "https://dserver.bundestag.de/brd/2026/0576-26.pdf", page: 6 },
  { starts: "average pay", who: "timeline", kind: "missing",
    why: "The timeline has no lever for average pay. Our table was held against annex 1 SGB VI instead: 1960 to 2024 and 2026 agree. "
      + "2025 and 2027 are in Bundesrat paper 576/26, page 6.",
    source: "https://www.gesetze-im-internet.de/sgb_6/anlage_1.html", page: 1 },
  { starts: "earliest age, men after unemployment", who: "timeline", kind: "missing",
    why: "Section 237 (3) and annex 19 SGB VI: from 60 to 63 for birth years 1946 to 1948. The event file of 2004 names the change under \"Not covered\".",
    source: "https://www.gesetze-im-internet.de/sgb_6/anlage_19.html", page: 1 },
];

// --- Reading ---

const text = (file) => readFileSync(join(ROOT, file), "utf8");
const json = (file) => JSON.parse(text(file));
const rowsOf = (file) => readCsv(text(file));

/** Everything that is compared. A test hands in changed copies. */
export function readBoth() {
  const figures = globSync("data/facts/de-pensions/figures/*.csv", { cwd: ROOT }).sort().flatMap(rowsOf)
    .filter(({ figure, variant }) => variant === "actual" && ["contribution_rate", "pension_value"].includes(figure));
  return {
    laws: [...json("rules/de/pension/law-value.json"), ...json("rules/de/pension/law-money.json")],
    points: json("rules/de/pension/points.json"), early: json("rules/de/pension/early-ages.json"), figures,
    timeline: rowsOf("timeline/built/rates.csv").filter(({ place, status }) => place === "DE" && status === "checked"),
  };
}

// --- Asking the two sides ---

/** The newest law about a year that ever reached the gazette. */
function byLaw(laws, what, year) {
  const known = laws.filter((law) => law.what === what && law.known_since && law.from <= year && year <= (law.to ?? Infinity));
  return known.sort((a, b) => b.known_since.localeCompare(a.known_since))[0]?.value;
}

/** One figure of the official papers. Two papers that differ are a finding of their own. */
function printed(figures, figure, about, places) {
  const found = [...new Set(figures.filter((f) => f.figure === figure && f.about === about && places.includes(f.place)).map((f) => Number(f.value)))];
  if (found.length > 1) throw new Error(`our own papers differ on ${figure} ${about}: ${found.join(", ")}`);
  return found[0];
}

const day = (date) => (/^\d{4}$/.test(date) ? `${date}-01-01` : /^\d{4}-\d\d$/.test(date) ? `${date}-01` : date);
const rowsAbout = (timeline, lever) => timeline.filter((row) => row.lever === lever && !row.replaced_before_start);

/** What the timeline says on a day: the row that started last. "none" is no value. */
export function onDay(timeline, lever, date) {
  const running = rowsAbout(timeline, lever).filter((row) => day(row.starts) <= date && (!row.ends || day(row.ends) >= date));
  const row = running.sort((a, b) => day(b.starts).localeCompare(day(a.starts)))[0];
  return row && row.value !== "none" ? Number(row.original ? row.original.split(" ")[0] : row.value) : undefined;
}

// --- The comparisons: each gives rows { topic, rules, timeline } ---

const years = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const pair = (topic, rules, timeline) => ({ topic, rules, timeline });

function yearly({ laws, points, figures, timeline }) {
  const law = (name, what, lever, from, to, month = "07-01") => years(from, to)
    .map((year) => pair(`${name} ${year}`, byLaw(laws, what, year), onDay(timeline, lever, `${year}-${month}`)));
  /** A new ceiling comes every year, so after the last row the timeline has not said "unchanged", it has said nothing. */
  const lastCeiling = rowsAbout(timeline, "pension_contribution_ceiling_west").map((row) => Number(row.starts.slice(0, 4))).sort().at(-1);
  const ceiling = (year) => (year > lastCeiling ? undefined : onDay(timeline, "pension_contribution_ceiling_west", `${year}-07-01`));
  const value = (name, places, lever, to) => years(2004, to)
    .map((year) => pair(`${name} ${year}-07-01`, printed(figures, "pension_value", `${year}-07-01`, places), onDay(timeline, lever, `${year}-07-01`)));
  return [
    ...years(2000, 2026).map((year) => pair(`rate ${year}`, printed(figures, "contribution_rate", String(year), ["DE"]),
      onDay(timeline, "pension_contribution_rate", `${year}-07-01`))),
    ...laws.filter(({ what, known_since }) => what === "rateFixed" && known_since)
      .map(({ from, value }) => pair(`rate fixed by law ${from}`, value, onDay(timeline, "pension_contribution_rate", `${from}-07-01`))),
    ...value("pension value, West", ["DE", "DE-W"], "pension_value_west", 2026), ...value("pension value, East", ["DE-E"], "pension_value_east", 2023),
    ...law("eastern value as a share of the western one", "valueEastShare", "pension_value_east_share", 2018, 2024),
    ...years(1960, LAST).map((year) =>
      pair(`ceiling ${year}, West`, points.incomeLimit.byYear[year], ceiling(year))),
    ...law("guaranteed level", "floorLevel", "pension_level_floor", 2018, 2032),
    ...law("highest rate", "rateHighest", "pension_contribution_rate_cap", 2018, 2026),
    ...law("lowest rate", "rateLowest", "pension_contribution_rate_floor", 2018, 2026),
    ...law("weight of ageing", "ageingWeight", "pension_sustainability_weight", 2004, 2027).map((row) => ({ ...row, rules: row.rules || undefined })),
  ];
}

function averagePay({ points, timeline }) {
  const ours = Object.keys(points.averagePay.byYear), theirs = timeline.filter(({ lever }) => /average_pay|average_wage/.test(lever));
  return [pair("average pay, years on each side", `${ours[0]} to ${ours.at(-1)}`, theirs.length > 0 ? `${theirs.length} rows` : undefined)];
}

/**
 * Ages. Ours: months for each birth year. The timeline has the first and the last age and the years in which they come: the first birth year that waits
 * longer reaches the old age in the year the step starts, the last one the new age in the year of the full step.
 */
function ages({ laws, points, early, timeline }) {
  const born = years(1940, 1970), steps = (what, table) => {
    const inLaw = (year) => byLaw(laws, what, year), { years: base, plusMonths } = points.ages[table];
    const ends = Object.keys(plusMonths).map(Number);
    const inPoints = (year) => 12 * base + plusMonths[Math.min(Math.max(year, ends[0]), ends.at(-1))];
    return { inLaw, inPoints, age: inLaw(1946), last: inLaw(1970),
      first: born.find((y) => inLaw(y) > inLaw(1946)), full: born.find((y) => inLaw(y) === inLaw(1970)) };
  };
  const rows = [], add = (name, ours, row) => {
    const at = (birthYear, months) => birthYear + Math.floor(months / 12);
    rows.push(pair(`${name}: first age`, ours.age / 12, Number(row?.from)), pair(`${name}: last age`, ours.last / 12, Number(row?.value)),
      pair(`${name}: first birth year that waits longer`, ours.first, Number(row?.starts.slice(0, 4)) - ours.age / 12),
      pair(`${name}: year in which the last step is reached`, at(ours.full, ours.last), Number(row?.full_from.slice(0, 4))));
  };
  const regular = steps("retirementAge", "regular"), long = steps("longInsuredAge", "after45Years");
  add("regular age", regular, rowsAbout(timeline, "retirement_age").find((row) => row.full_from));
  add("age after 45 years", long, rowsAbout(timeline, "early_full_pension_age").find((row) => row.full_from));
  for (const [name, { inLaw, inPoints }] of [["regular age", regular], ["age after 45 years", long]]) {
    rows.push(...born.filter((year) => inLaw(year) !== inPoints(year))
      .map((year) => pair(`our two files on ${name}, birth year ${year}`, inLaw(year), inPoints(year))));
  }
  const women = rowsAbout(timeline, "women_earliest_pension_age")[0];
  const before = timeline.find((row) => row.lever === "women_earliest_pension_age" && row.replaced_before_start);
  rows.push(pair("earliest age, women born 1952", early.women.months[1952] / 12, Number(women?.value)),
    pair("earliest age, women born 1951", early.women.months[1951] / 12, Number(before?.from)));
  rows.push(pair("earliest age, men after unemployment, born 1946 to 1948", `${early.men.months[1945] / 12} to ${early.men.months[1949] / 12}`,
    rowsAbout(timeline, "unemployed_earliest_pension_age")[0]?.value));
  return [...rows,
    pair("deduction for each month before the age", points.startFactor.earlyPerMonth, onDay(timeline, "early_pension_deduction_month", "2020-01-01"))];
}

function childYears({ points, timeline }) {
  const { months, olderBirths } = Object.values(points).find((block) => block.olderBirths);
  const first = rowsAbout(timeline, "child_years_before_1992")[0];
  return [
    pair("months for a child born from 1992 on", months, 12 * onDay(timeline, "child_years_from_1992", "2020-01-01")),
    ...olderBirths.map(({ from, months: ours }) => {
      const on = onDay(timeline, "child_years_before_1992", from);
      return pair(`months for a child born before 1992, from ${from}`, ours, 12 * (on ?? Number(first?.from)));
    }),
  ];
}

/** The share for private saving: our entry for a year counts in the rise of the year after. Each law is compared with what the timeline has from it. */
function saving({ laws, timeline }) {
  const byYear = laws.filter(({ what }) => what === "saving"), known = [...new Set(byYear.map((law) => law.known_since))].sort();
  return known.flatMap((since) => {
    const steps = byYear.filter((law) => law.known_since === since), top = Math.max(...steps.map(({ value }) => value));
    const full = steps.find(({ value }) => value === top).from + 1, name = `private saving, law of ${since.slice(0, 4)}`;
    const row = rowsAbout(timeline, "pension_private_saving_share").find(({ decided }) => decided.slice(0, 4) === since.slice(0, 4));
    return [pair(`${name}: highest share`, top, row && Number(row.value)),
      pair(`${name}: reached in the rise of`, full, row && Number(row.full_from.slice(0, 4)))];
  });
}

// --- The result ---

const same = (a, b) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-6 : a === b);
const empty = (x) => x === undefined || Number.isNaN(x);

/** Every comparison with `kind`: same, different, only rules, only timeline. What neither side has is left out. */
export function compare(both = readBoth()) {
  const rows = [...yearly(both), ...averagePay(both), ...ages(both), ...childYears(both), ...saving(both)];
  return rows.filter((row) => !(empty(row.rules) && empty(row.timeline))).map((row) => {
    const kind = empty(row.timeline) ? "only rules" : empty(row.rules) ? "only timeline" : same(row.rules, row.timeline) ? "same" : "different";
    return { ...row, kind, ...(kind === "same" ? {} : { settled: SETTLED.find(({ starts }) => row.topic.startsWith(starts)) }) };
  });
}

/** The report as lines of text. */
export function report(rows, all = false) {
  const found = rows.filter(({ kind }) => kind !== "same"), show = (x) => (empty(x) ? "nothing" : x);
  const lines = found.map((row) => `${row.settled ? "settled" : "OPEN   "}  ${row.topic}: rules ${show(row.rules)}, timeline ${show(row.timeline)}`);
  const reasons = SETTLED.filter((entry) => found.some(({ settled }) => settled === entry))
    .map(({ starts, who, kind, why, source, page }) => `\n${starts}: ${kind} in the ${who}. ${why}\n  ${source}, page ${page}`);
  const agreed = all ? rows.filter(({ kind }) => kind === "same").map(({ topic, rules }) => `same     ${topic}: ${rules}`) : [];
  return [`${rows.length} comparisons: ${rows.length - found.length} agree, ${found.length} do not`, ...agreed, ...lines, ...reasons].join("\n");
}

if (import.meta.main) {
  const rows = compare();
  console.log(report(rows, process.argv.includes("--all")));
  if (rows.some(({ kind, settled }) => kind !== "same" && !settled)) process.exitCode = 1;
}
