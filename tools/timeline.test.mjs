// node --test tools/timeline.test.mjs      Plants typical mistakes and expects the check to name each one.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, cpSync, rmSync, globSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { load, build, question, sameTime, valueAt } from "./timeline.mjs";
import { occurs } from "./source.mjs";
import { answerHouseholds } from "../cases/de/households.ts";
import { read } from "../cases/de/what-if.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), REAL = join(ROOT, "timeline"), WAGE = "events/DE/2014-07-minimum-wage.md", TAX = "events/DE/2024-12-income-tax-relief.md", CAP = "events/DE/2020-01-berlin-rent-cap.md";
const real = load();
let copy; // one copy of the timeline for all tests of this file, which run one after the other
after(() => copy && rmSync(copy, { recursive: true, force: true }));
/** Changes one file in the copy, returns what the check says, and puts the file back. */
function planted(file, from, to) {
  if (!copy) {
    copy = mkdtempSync(join(tmpdir(), "timeline-"));
    for (const d of ["events", "places", "rates", "lists"]) cpSync(join(REAL, d), join(copy, d), { recursive: true });
    for (const f of readdirSync(REAL).filter((f) => f.startsWith("levers"))) cpSync(join(REAL, f), join(copy, f)); // with proposals of agents that are not merged yet
  }
  const text = readFileSync(join(copy, file), "utf8");
  assert.ok(from instanceof RegExp ? from.test(text) : text.includes(from), `the test looks for "${from}", which is no longer in ${file}`);
  try { writeFileSync(join(copy, file), text.replace(from, to)); return load(copy, join(ROOT, "research")); } finally { writeFileSync(join(copy, file), text); }
}

test("the real timeline has no errors", () => assert.deepEqual(real.errors, []));

const MISTAKES = [
  ["unknown lever", WAGE, "| minimum_wage |", "| minimum_pay |", /unknown lever/],
  ["wrong unit", WAGE, "| 8.50 | euros an hour |", "| 8.50 | euros |", /unit must be/],
  ["percent instead of share", "events/DE/2006-05-vat-19-percent.md", "| 0.16 | 0.19 | share | 2007-01-01 |  |  |  | law |", "| 16 | 19 | share | 2007-01-01 |  |  |  | law |", /must be a number from 0 to 1/],
  ["unknown place", CAP, "places: [DE-BE]", "places: [DE-XX]", /unknown place/],
  ["place outside the event", CAP, "| rent_freeze | DE-BE |", "| rent_freeze | DE-BY |", /not one of the event's places/],
  ["wrong folder", WAGE, "decided_by: DE", "decided_by: RU", /was decided by RU/],
  ["file name and date disagree", WAGE, "decided: 2014-07-03", "decided: 2014-08-03", /file name must start with/],
  ["impossible date", WAGE, "effective: 2015-01-01", "effective: 2015-13-01", /must be YYYY/],
  ["announced after the vote", WAGE, "announced: 2014-05-28", "announced: 2014-09-28", /announced after/],
  ["ended before it began", CAP, "ended: 2021-03-25", "ended: 2019-03-25", /ended before/],
  ["row without source", WAGE, /(\| minimum_wage \|.*\| by decision \|)[^|]*\|/, "$1  |", /no source/],
  ["source not listed", WAGE, /(\| minimum_wage \|.*\| by decision \|)[^|]*\|/, "$1 newspaper |", /not in the table of sources/],
  ["search result as source", WAGE, "| 2014-07-03 | part |", "| 2014-07-03 | snippet |", /open the page/],
  ["amount without a rule for later", WAGE, "| by decision |", "|  |", /"moves" must say/],
  ["outcome sold as expectation", WAGE, "competitive market | 2014-02 |", "competitive market | 2018-02 |", /no expectation/],
  ["difference does not fit", "events/DE/2007-03-retirement-at-67.md", "| 2030 | 22.9 | 21.9 | -1.0 |", "| 2030 | 22.9 | 21.9 | 1.0 |", /with minus without/],
  ["forecast without version", WAGE, "| similar plan |", "|  |", /version must be/],
  ["column missing", WAGE, "| who | made | version |", "| who | made |", /exactly these columns/],
  ["field missing", WAGE, "reacts_to: []\n", "", /missing "reacts_to:"/],
  ["unknown field", WAGE, "ended:", "finished:", /unknown field/],
  ["link to an event that does not exist", WAGE, "[DE-2014-05-pension-at-63]", "[DE-2014-05-pension]", /no event/],
  ["research note that does not exist", WAGE, "[germany-minimum-wage-2015]", "[germany-minimum-wage]", /no research note/],
  ["law without changes", WAGE, "## Changes", "## Change", /needs "## Changes"/],
  ["two values for one day, no dates to decide", "rates/DE-work-family-health.csv", "DE,2006-11-30,2007-01-01", "DE,,2007-01-01", /do not tell which one holds/],
  ["lever listed twice", "levers.csv", "minimum_wage,work", "retirement_age,work", /listed twice/],
  ["checked without a day", WAGE, /^checked: .*$/m, "checked:", /need the day of the check/],
  ["range upside down", WAGE, "| none | 8.50 |", "| none | 9 to 8 |", /low to high/],
  ["unknown member of a group", "places/DE.csv", "DE-BE DE-BB DE-MV", "DE-BE DE-XX DE-MV", /unknown member/],
  ["forecast for a place we do not know", WAGE, "| similar plan | jobs | DE |", "| similar plan | jobs | Germany |", /unknown place "Germany"/],
  ["currency where none belongs", "events/DE/2006-05-vat-19-percent.md", "| 0.16 | 0.19 | share | 2007-01-01 |  |  |  | law |", "| 0.16 | 0.19 USD | share | 2007-01-01 |  |  |  | law |", /the lever counts in share/],
  ["list row with an unknown place", "lists/wars.csv", ",war,BO,", ",war,XX,", /unknown place "XX"/],
  ["unknown parent", "places/DE.csv", "DE-BE,Berlin,region,DE,", "DE-BE,Berlin,region,XX,", /unknown parent/],
];
for (const [name, file, from, to, says] of MISTAKES) test(`finds: ${name}`, () => {
  const { errors } = planted(file, from, to);
  assert.ok(errors.some((e) => says.test(e.text)), `expected ${says}, got: ${errors.map((e) => e.text).join(" | ") || "no error"}`);
});

test("warns when the same change is entered twice", () => {
  const dir = mkdtempSync(join(tmpdir(), "timeline-"));
  try {
    cpSync(REAL, dir, { recursive: true });
    writeFileSync(join(dir, "events/DE/2014-07-wage-floor.md"), readFileSync(join(dir, WAGE), "utf8").replace("id: DE-2014-07-minimum-wage", "id: DE-2014-07-wage-floor"));
    assert.ok(load(dir, join(ROOT, "research")).warnings.some((w) => /may be the same event/.test(w.text)));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test("a later decision replaces a rate that never applied", () => {
  const v = real.values.filter((x) => x.lever === "unemployment_contribution_rate" && x.starts === "2007-01-01");
  assert.deepEqual(v.map((x) => [x.value, Boolean(x.replaced)]).sort(), [["0.042", false], ["0.045", true]]);
});
test("a range set by the law is allowed, and 8.5 is the same as 8.50", () => {
  assert.deepEqual(planted(CAP, "| none | 9.80 |", "| none | 3.92 to 9.80 |").errors, []);
  assert.deepEqual(planted(WAGE, "| none | 8.50 |", "| none | 8.5 |").errors, []); // the rate list says 8.50 for the same day
  assert.ok(planted(WAGE, "| none | 8.50 |", "| 8.5 | 8.50 |").errors.some((e) => /nothing changes/.test(e.text)));
});
test("a late forecast about a later year is a warning, a late one about nothing in particular an error", () => {
  const late = (y) => planted(WAGE, "competitive market | 2014-02 | similar plan | jobs | DE | long run |", `competitive market | 2018-02 | similar plan | jobs | DE | ${y} |`);
  assert.deepEqual(late("2025").errors, []);
  assert.ok(late("2025").warnings.some((w) => /about a later time/.test(w.text)));
  assert.ok(late("2016").errors.length && late("long run").errors.length);
});
test("the former GDR overlaps with its states, not with the others", () => {
  assert.ok(real.overlap(["DE-EAST"], ["DE-SN"]) && real.overlap(["DE-14511"], ["DE-EAST"]) && real.overlap(["DE-EAST"], ["DE"]));
  assert.ok(!real.overlap(["DE-EAST"], ["DE-BY"]));
});
test("the legal value of a day, as known then", () => {
  const v = (lever, place, day, known) => valueAt(real, lever, place, day, known)?.value;
  assert.deepEqual(["2020-06-30", "2020-10-01", "2021-02-01"].map((d) => v("vat_standard_rate", "DE", d)), ["0.19", "0.16", "0.19"]); // temporary, then back
  assert.equal(v("top_rate", "DE", "2006-01-01"), "0.42"); // a law about 2004 does not cancel the step planned for 2005
  assert.deepEqual([v("unemployment_contribution_rate", "DE", "2007-02-01", "2006-07"), v("unemployment_contribution_rate", "DE", "2007-02-01")], ["0.045", "0.042"]);
  assert.equal(valueAt(real, "women_pension_age", "DE", "2002-01-01", "1995").from, "DE-1989-11-pension-reform-1992");
  assert.equal(valueAt(real, "women_pension_age", "DE", "2002-01-01").from, "DE-1996-09-early-pension-ages"); // names the law it replaces
  assert.equal(v("property_transfer_tax_rate", "DE-05315", "2020-01-01"), "0.065"); // Cologne has the rate of its state
  assert.deepEqual([v("east_special_grants", "DE-SN", "2010-06-01"), v("east_special_grants", "DE-BY", "2010-06-01")], ["8.743091", undefined]); // only in the former GDR
  assert.equal(v("pension_value_east", "DE", "2026-12-01"), "none"); // gone for good, not back to the value before
  assert.equal(v("pension_level_floor", "DE", "2027-01-01", "2024"), undefined);
  assert.deepEqual([v("deposit_insurance_limit", "US", "2010-03-01"), v("deposit_insurance_limit", "US", "2024-01-01")], ["250000", "250000"]); // extended in 2009, permanent since 2010
  assert.deepEqual(["2025-04-09", "2025-04-10", "2025-09-01"].map((d) => v("us_general_extra_tariff", "JP", d)), ["0.24", "0.10", "0 to 0.15"]); // one day at 24%, then suspended, then a new rate
  assert.equal(v("us_general_extra_tariff", "TH", "2025-09-01"), undefined); // later rates of this country are not in the data: no value instead of an old one
  assert.deepEqual(["1965-07-01", "1972-06-01", "1977-12-01", "1983-03-01"].map((known) => v("pension_contribution_rate", "US", "2011-07-01", known)), ["0.0925", "0.103", "0.119", "0.124"]); // what each law planned for 2011
  assert.deepEqual([v("minimum_wage", "US", "2008-03-01"), v("minimum_wage", "US-CA", "2008-03-01"), v("minimum_wage", "US-06075", "2008-03-01")], ["5.85", "8.00", "9.36"]); // nation, state, city
  assert.deepEqual([v("policy_rate", "DE", "1992-08-01"), v("policy_rate", "DE", "2023-10-01")], ["0.097", "0.045"]); // its own central bank first, then the rate of the EU
  assert.equal(valueAt(real, "minimum_wage", "US-06037", "2015-06-01").unit, "USD an hour"); // Los Angeles County: the national rate, in dollars
});
test("lists events at the same time, also across levels of places", () => {
  const near = sameTime(real), has = (a, b) => near.some((n) => n.event === a && n.other === b);
  assert.ok(has("DE-2014-05-pension-at-63", "DE-2014-07-minimum-wage"));
  assert.ok(!has("DE-2003-12-hartz-iv", "DE-2014-07-minimum-wage"));
  assert.ok(sameTime({ events: real.events.map((e) => (e.id === "DE-2018-11-pension-level-floor" ? { ...e, effective: "2020-01-01" } : e)), overlap: real.overlap }).some((n) => n.event === "DE-2020-01-berlin-rent-cap"));
});
test("every lever that a calculator can move stands in the table", () => {
  const files = globSync("cases/*/levers/*_*.ts", { cwd: ROOT }).map((f) => f.split("/").at(-1).replace(".ts", ""));
  assert.ok(files.length > 20);
  for (const lever of files) assert.ok(real.levers.has(lever), lever);
});
test("an event becomes a question that the calculator takes: the tax law of December 2024 raises take-home pay, more in 2026 than in 2025", () => {
  const q = question(real, "DE-2024-12-income-tax-relief", 2026, "2026-12-26"), result = read(q.question);
  assert.ok(result.ok, JSON.stringify(result.reasons));
  assert.deepEqual(q.skipped, ["child_benefit_first_child", "child_benefit_third_child"]);
  assert.deepEqual([q.question.known, q.question.changes.length, Object.keys(q.question.sources)], ["2024-12-18", 10, ["draft", "committee", "law", "law2024"]]);
  const { outcomes } = answerHouseholds(result.question, { draws: 1, seed: 1 }), [a, b] = [2025, 2026].map((y) => outcomes.filter((x) => x.year === y));
  assert.equal(a.length, b.length);
  a.forEach((x, i) => { assert.ok(x.change > 0); assert.ok(b[i].change > x.change); });
});
test("a question keeps the columns of the event: steps follow each other, and a slow one keeps its own start", () => {
  const { changes } = question(real, "DE-2014-05-pension-at-63").question;
  assert.deepEqual(changes.map((c) => [c.from, c.to, c.starts, c["full from"], c.ends, c.source]), [[65, 63, "2014-07-01", "", "2015-12-31", "draft"], [63, 65, "2016-01-01", "2029-01-01", "", "draft"]]);
  const steps = question(real, "DE-2024-12-income-tax-relief").question.changes.filter((c) => c.lever === "basic_allowance");
  assert.deepEqual(steps.map((c) => [c.from, c.to, c.starts, c.ends, c.moves]), [[11784, 12096, "2025-01-01", "2025-12-31", "by decision"], [11784, 12348, "2026-01-01", "", "by decision"]]);
});
test("a question goes on until the last day it names, or until a year; what starts later is left out", () => {
  assert.equal(question(real, "DE-2025-12-pension-level-until-2031").question.until, 2031);
  const early = question(real, "DE-2024-12-income-tax-relief", 2025, "2026-12-26").question;
  assert.ok(early.until === 2025 && early.changes.length === 5 && early.changes.every((c) => c.starts === "2025-01-01"));
  assert.ok(read(early).ok);
  assert.throws(() => question(real, "DE-2024-12-income-tax-relief", 2024), /starts by 2024/);
});
test("an event from before the days whose law we have is refused with the reason", () => {
  const { ok, reasons } = read(question(real, "DE-2014-05-pension-at-63", undefined, "2026-12-26").question);
  assert.ok(!ok && reasons.some(({ rule, text }) => rule === 4 && /not of 2014-05-22/.test(text)), JSON.stringify(reasons));
});
test("an event that no calculator can follow says so, and drafts are refused", () => {
  assert.throws(() => question(real, "DE-2014-07-minimum-wage"), /no calculator can move minimum_wage/);
  assert.throws(() => question(planted(TAX, "status: checked", "status: draft"), "DE-2024-12-income-tax-relief"), /is a draft/);
});
test("numbers are found in Chinese texts, and a part of a longer number does not count", () => {
  const yes = [["0.2", "share", "企业缴费一般不得超过企业工资总额的百分之二十"], ["0.25", "share", "企业所得税的税率为25％。"], ["0.015", "share", "税率为百分之一点五的税"], ["3500 CNY", "euros a month", "减除费用三千五百元后的余额"], ["2000 CNY", "euros a month", "减除费用两千元后的余额"], ["105 CNY", "euros a month", "每月一百零五元"], ["4000", "billion CNY", "总投资约4万亿元人民币"], ["850", "billion CNY", "各级政府需要投入8500亿元"], ["15", "years", "累计缴纳满十五年"]];
  const no = [["0.05", "share", "缴费比例为百分之二十五左右"], ["0.2", "share", "缴费比例为百分之二十五左右"], ["500 CNY", "euros a month", "减除费用三千五百元后的余额"], ["5", "years", "累计缴纳满十五年"], ["400", "billion CNY", "总投资约4万亿元人民币"]];
  for (const c of yes) assert.ok(occurs(...c), c.join(" | "));
  for (const c of no) assert.ok(!occurs(...c), c.join(" | "));
});
test("what is in built/ belongs to the event files", () => {
  const dir = mkdtempSync(join(tmpdir(), "timeline-"));
  try {
    build(real, dir);
    for (const f of ["events.csv", "rates.csv", "expected.csv", "same-time.csv", "TIMELINE.md"]) assert.equal(readFileSync(join(dir, f), "utf8"), readFileSync(join(REAL, "built", f), "utf8"), `${f} is out of date: run node tools/timeline.mjs build`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
