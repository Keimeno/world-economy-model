// Is law-money.json sound, and does lawKnownOn give the law that the pension reports describe? Entries of law-value.json are tested in law-value.test.ts.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { lawEntries, lawKnownOn, type KnownPensionLaw, type LawEntry } from "./law.ts";
import money from "./law-money.json" with { type: "json" };
import type { ValueInputs, ValueRules } from "./types.ts";
import { pensionValue } from "./value.ts";

const moneyEntries: readonly LawEntry[] = money;
const TODAY = "2026-12-25";
const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const nameOf = (e: LawEntry): string => `${e.what} ${e.part ?? ""} from ${e.from}, ${e.known_since ?? "bill"}`;

/** Day of each pension report. */
const REPORTS: Readonly<Record<number, string>> = {
  2005: "2006-03-09", 2006: "2006-12-05", 2007: "2007-11-22", 2008: "2008-11-21", 2009: "2009-11-20", 2010: "2010-11-29", 2011: "2011-11-16", 2012: "2012-11-29",
  2013: "2013-11-20", 2014: "2014-11-20", 2015: "2015-11-30", 2017: "2017-11-30", 2018: "2018-12-03", 2019: "2019-12-03", 2020: "2020-12-01", 2021: "2021-12-01",
  2023: "2023-11-30", 2024: "2024-12-02", 2025: "2025-11-28", 2026: "2026-12-03",
};
const inReport = (year: number) => lawKnownOn(REPORTS[year]!, { withBills: true });
const inForceAtReport = (year: number) => lawKnownOn(REPORTS[year]!);
/** Special federal money of one year that is not carried on. */
const onlyIn = (law: KnownPensionLaw, year: number): number => law.federalSpecial(year) - law.federalSpecialStays(year);

test("the days of the reports are those of the list of documents", () => {
  const folder = new URL("../../../data/facts/de-pensions/documents/", import.meta.url);
  const lists = ["2005-2008", "2009-2012", "2013-2016", "2017-2019", "2020-2022", "2023-2026"].map((span) => readFileSync(new URL(`rvb-${span}.csv`, folder), "utf8"));
  const lines = lists.join("\n").split("\n");
  for (const [year, day] of Object.entries(REPORTS)) assert.ok(lines.find((line) => line.startsWith(`rvb-${year},`))?.includes(`,${day},`), year);
});

const between = (low: number, high: number) => (v: LawEntry["value"]) => typeof v === "number" && v >= low && v <= high;
const ALLOWED: Readonly<Record<string, (v: LawEntry["value"]) => boolean>> = {
  reserveLowest: between(0.2, 0.5),
  reserveHighest: between(0.7, 1.5),
  rateLowest: between(0.18, 0.2),
  rateHighest: between(0.18, 0.22),
  rateFixed: between(0.18, 0.2),
  federalSpecial: between(-5_000, 10_000),
  federalRefundsFloor: (v) => typeof v === "boolean",
  firstRiseAbove: between(0.186, 0.186),
  firstRiseLowest: between(0.2, 0.2),
  notionalRate: (v) => typeof v === "boolean",
  preliminaryPay: (v) => typeof v === "boolean",
  healthExtraShared: (v) => typeof v === "boolean",
  reserveNotCounted: between(0, 2_000),
  rehabFactor: between(0.98, 1.02),
  rehabLimit: between(8_000, 10_000),
  rehabOver: between(0, 500),
  retirementAge: between(65 * 12, 67 * 12),
  longInsuredAge: between(63 * 12, 65 * 12),
  extraVolume: between(-0.02, 0.02),
  levelByFormula: (v) => typeof v === "boolean",
  eastSubsidyFollowsPensions: (v) => typeof v === "boolean",
  contributionsOnce: between(9_000, 11_000),
  contributionsLost: between(-2_500, 0),
  heldBack: between(0, 0.005),
  averagePay: between(28_000, 40_000),
  careRate: between(0.017, 0.0305),
  unemploymentRate: between(0.025, 0.065),
};
const ADDS_UP = ["federalSpecial", "extraVolume"];

test("every entry is complete, and only what adds up has parts", () => {
  for (const e of moneyEntries) {
    assert.ok(ALLOWED[e.what]?.(e.value), `${nameOf(e)}: value ${e.value}`);
    assert.ok(Number.isInteger(e.from) && (e.to === null || e.from <= e.to), `${nameOf(e)}: years`);
    assert.ok(e.page > 0 && e.source.startsWith("https://") && e.paragraph && e.note, nameOf(e));
    assert.equal(e.part !== undefined, ADDS_UP.includes(e.what), nameOf(e));
    if (e.known_since) assert.ok(e.source.includes(`/${e.known_since.slice(0, 4)}/`), `${nameOf(e)}: the gazette is of another year`);
  }
  assert.deepEqual([...new Set(moneyEntries.map((e) => e.what))].sort(), Object.keys(ALLOWED).sort());
});

test("a bill counts from the day of a report, and that comes before the gazette or the day the bill died", () => {
  for (const e of lawEntries) {
    if (e.known_since === null) assert.ok(e.in_reports_since, `${nameOf(e)}: neither a law nor in a report`);
    if (!e.in_reports_since) continue;
    assert.ok(Object.values(REPORTS).includes(e.in_reports_since), `${nameOf(e)}: no report of that day`);
    assert.ok(e.in_reports_since < (e.known_since ?? e.in_reports_until ?? TODAY), nameOf(e));
  }
});

test("no law gives a year two values for the same part", () => {
  const meets = (a: LawEntry, b: LawEntry) => a.from <= b.from && b.from <= (a.to ?? Infinity);
  const same = (a: LawEntry, b: LawEntry) =>
    a.what === b.what && a.part === b.part && a.known_since === b.known_since && a.in_reports_since === b.in_reports_since;
  for (const a of lawEntries) assert.deepEqual(lawEntries.filter((b) => a !== b && same(a, b) && meets(a, b)), [], nameOf(a));
});

test("on every day a law came out or a report was written, every rule has a value for every later year", () => {
  const days = [...new Set([...lawEntries.flatMap((e) => e.known_since ?? []), ...Object.values(REPORTS)])].filter((day) => day >= "2004");
  for (const day of days) {
    for (const withBills of [false, true]) {
      const law = lawKnownOn(day, { withBills });
      for (const year of years(Number(day.slice(0, 4)), 2060)) {
        assert.ok(Object.values(law.valueRules(year)).every((v) => v !== undefined));
        const { lowest, highest } = law.reserveMonths(year);
        assert.ok(lowest < highest && law.saving(year) >= 0);
      }
      for (const birthYear of years(1930, 2010)) assert.ok(law.longInsuredAge(birthYear) <= law.retirementAge(birthYear));
    }
  }
});

test("a date in another form and a year before the first law are refused", () => {
  assert.throws(() => lawKnownOn("25.12.2026"), /a day is written/);
  assert.throws(() => lawKnownOn("2000-01-01").reserveMonths(2005), /no law about reserveLowest for 2005/);
});

test("a law counts from the day of the gazette on", () => {
  assert.equal(lawKnownOn("2018-12-03").floorLevel(2025), undefined);
  assert.equal(lawKnownOn("2018-12-04").floorLevel(2025), 0.48);
});

// What each report says about the law it counts with. Pages are those of the report's PDF unless another paper is named.

test("report 2005 (16/905): retirement at 67 and the cut of 340 million are still bills", () => {
  assert.equal(inForceAtReport(2005).retirementAge(1964), 780);
  assert.equal(inReport(2005).retirementAge(1964), 804); // page 35
  assert.equal(inReport(2005).longInsuredAge(1964), 780); // page 35
  assert.equal(inReport(2005).valueRules(2006).fixedRise, 0); // page 28
  assert.deepEqual(years(2006, 2009).map((y) => inReport(2005).federalSpecial(y) + 409), [-170, -340, 600 - 340, -340]); // pages 8 and 34
});

test("report 2006 (16/3700): rate of 19.9% for 2007, skipped cuts are recorded now and made up from 2011 on, retirement at 67", () => {
  const law = inReport(2006);
  assert.equal(law.rateFixed(2007), 0.199); // page 8
  assert.deepEqual([2008, 2010, 2011, 2020].map((y) => law.valueRules(y).catchUp), ["record only", "record only", "halve rises", "halve rises"]); // page 8
  assert.deepEqual(law.reserveMonths(2007), { lowest: 0.2, highest: 1.5 }); // page 20
  assert.deepEqual([1946, 1947, 1958, 1959, 1963, 1964].map(law.retirementAge), [780, 781, 792, 794, 802, 804]); // page 7: from 2012 to 2029
  assert.equal(law.longInsuredAge(1964), 780); // page 7
  assert.equal(law.federalSpecial(2008), -340 - 409);
  assert.equal(law.floorLevel(2020), undefined);

  const before = inForceAtReport(2006);
  assert.deepEqual([before.rateFixed(2007), before.valueRules(2011).catchUp, before.retirementAge(1964)], [undefined, "off", 780]);
});

test("report 2012 (17/11740): 1 billion less in 2013 and 1.25 billion less in 2014 to 2016, rate of 18.9% for 2013", () => {
  const less = (year: number) => inReport(2012).federalSpecial(year) - inForceAtReport(2012).federalSpecial(year);
  assert.deepEqual(years(2012, 2017).map(less), [0, -1000, -1250, -1250, -1250, 0]); // page 7
  assert.equal(inReport(2012).rateFixed(2013), 0.189); // page 7
});

test("report 2013 (18/95): law in force only, before the pension package of 2014 and the law that kept the rate", () => {
  const law = inReport(2013);
  assert.equal(law.rateFixed(2014), undefined); // page 23: the rate falls by the standing rule
  assert.deepEqual(law.rateLimits(2014), {});
  assert.deepEqual(law.reserveMonths(2014), { lowest: 0.2, highest: 1.5 }); // page 22
  assert.deepEqual([law.retirementAge(1964), law.longInsuredAge(1952), law.longInsuredAge(1964)], [804, 780, 780]); // page 49
  assert.ok(years(2013, 2027).every((y) => law.extraVolume(y) === 0 && law.floorLevel(y) === undefined && law.federalSpecialStays(y) === 0));
  assert.deepEqual(years(2013, 2017).map(law.federalSpecial), [-1749, -1999, -1999, -1999, -749]);
  assert.equal(law.knownOn, "2013-11-20");
});

test("report 2017 (19/140): more federal money from 2022 on, longer counting for disability pensions, no floor", () => {
  const law = inReport(2017);
  const more = (year: number) => law.federalSpecial(year) - lawKnownOn("2016-12-02").federalSpecial(year);
  assert.deepEqual(years(2021, 2026).map(more), [0, 200, 600, 600, 600, 0]); // page 34: 200, then 600 more each year, 2 billion in the end
  assert.deepEqual(years(2018, 2026).map(law.federalSpecialStays), [0, 500, 500, 500, 700, 600, 600, 600, 0]);
  assert.deepEqual([1952, 1953, 1958, 1963, 1964].map(law.longInsuredAge), [756, 758, 768, 778, 780]);
  assert.deepEqual([law.floorLevel(2025), law.rateFixed(2019)], [undefined, undefined]); // page 28: the standing rule
  assert.deepEqual(law.reserveMonths(2018), { lowest: 0.2, highest: 1.5 }); // page 25
  assert.equal(law.valueEastShare(2024), 1); // page 47
});

test("report 2018 (19/6240): floor of 48% and rate between 18.6 and 20% until 2025, 500 million a year from 2022", () => {
  const law = inReport(2018);
  const old = inForceAtReport(2018);
  assert.deepEqual([2018, 2019, 2025, 2026].map(law.floorLevel), [undefined, 0.48, 0.48, undefined]); // page 33
  assert.deepEqual([2019, 2025, 2026].map(law.rateLimits), [{ lowest: 0.186, highest: 0.2 }, { lowest: 0.186, highest: 0.2 }, {}]); // page 33
  assert.equal(law.rateFixed(2019), 0.186);
  assert.deepEqual(years(2021, 2026).map((y) => law.federalSpecial(y) - old.federalSpecial(y)), [0, 500, 500, 500, 500, 0]); // page 33
  assert.deepEqual(law.setByLaw(2019), { netPayBefore: 32_064 });
  assert.equal(law.federalRefundsFloor(2019), false);
  assert.deepEqual([old.floorLevel(2025), old.rateFixed(2019)], [undefined, undefined]);
});

test("report 2020 (19/24925): 1.4 billion more for the basic pension from 2021 on", () => {
  assert.deepEqual(years(2018, 2023).map(inReport(2020).federalSpecialStays), [0, 500, 500, 500 + 1400, 700, 600]); // page 41
  assert.deepEqual(years(2018, 2023).map(lawKnownOn("2020-08-17").federalSpecialStays), [0, 500, 500, 500, 700, 600]);
  assert.deepEqual(years(2018, 2023).map(lawKnownOn("2016-12-02").federalSpecialStays), [0, 500, 500, 500, 500, 0]); // law of 2014
});

test("report 2023 (20/9400): 600 million less a year from 2024 to 2027, doubled by a law of March 2024", () => {
  const less = (law: KnownPensionLaw) => years(2022, 2028).map((y) => onlyIn(law, y) + 340 + 409);
  assert.deepEqual(less(inForceAtReport(2023)), [0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(less(inReport(2023)), [0, 0, -600, -600, -600, -600, 0]); // page 42
  assert.deepEqual(less(lawKnownOn("2024-03-27")), [0, 0, -1200, -1200, -1200, -1200, 0]);
});

test("report 2024 (20/14085): counts with two bills that died with that Bundestag", () => {
  const law = inReport(2024);
  assert.deepEqual([2025, 2026, 2039, 2040].map(law.floorLevel), [0.48, 0.48, 0.48, undefined]); // page 10
  assert.deepEqual([2026, 2036, 2037].map(law.rateLimits), [{ lowest: 0.186 }, { lowest: 0.186 }, {}]); // page 30
  assert.deepEqual([2024, 2025, 2028].map((y) => law.reserveMonths(y).lowest), [0.2, 0.3, 0.3]);
  assert.deepEqual([2026, 2039, 2040].map((y) => law.valueRules(y).catchUp), ["in full", "in full", "halve rises"]); // the bill, page 12
  assert.deepEqual([2023, 2024, 2025].map((y) => law.federalSpecialStays(y)), [600 - 340 - 409, 600, 600]);
  assert.deepEqual([2035, 2036].map((y) => onlyIn(law, y)), [0, 10_000]); // page 47
  assert.deepEqual(years(2024, 2028).map((y) => onlyIn(law, y)), [-1200, -2200, -1900, -1500, 0]); // page 47
  assert.equal(inForceAtReport(2024).floorLevel(2026), undefined);
  assert.equal(lawKnownOn("2025-03-25", { withBills: true }).floorLevel(2026), undefined);
  assert.equal(lawKnownOn("2025-03-25", { withBills: true }).federalSpecial(2026), -1200 - 340 - 409);
});

test("report 2025 (21/3080): floor until 2031 paid by the federal budget, reserve of 0.3 months, third year for mothers", () => {
  const law = inReport(2025);
  assert.deepEqual([2026, 2031, 2032].map(law.floorLevel), [0.48, 0.48, undefined]); // page 39
  assert.deepEqual([2025, 2026, 2039].map(law.federalRefundsFloor), [false, true, true]); // page 45: from 2032 on with the gap of 2031
  assert.deepEqual([2025, 2026].map((y) => law.reserveMonths(y).lowest), [0.2, 0.3]); // page 39
  assert.deepEqual(law.rateLimits(2026), {});
  assert.deepEqual([2026, 2031, 2032].map((y) => law.valueRules(y).catchUp), ["in full", "in full", "halve rises"]);
  assert.deepEqual(years(2026, 2028).map((y) => onlyIn(law, y)), [-1200, -1200, 0]); // page 45: 1.2 billion a year until 2027
  const mothers = (year: number) => law.extraVolume(year) - inForceAtReport(2025).extraVolume(year);
  assert.ok(Math.abs(mothers(2028) * 454_100 - 9900) < 10); // Bundestag 21/1929, page 22
  assert.ok(Math.abs(mothers(2029) * 468_500 + 4900) < 10);
  assert.deepEqual([inForceAtReport(2025).floorLevel(2026), inForceAtReport(2025).reserveMonths(2026).lowest], [undefined, 0.2]);
});

test("report 2026 (21/9300): the law of 2025 and 4.2 billion less in 2027", () => {
  const law = inReport(2026);
  assert.deepEqual(years(2026, 2028).map((y) => onlyIn(law, y)), [-1200, -4200, 0]); // page 48
  assert.equal(inForceAtReport(2026).federalSpecial(2027), -1200);
  assert.deepEqual([2031, 2032].map(law.floorLevel), [0.48, undefined]); // page 49
  assert.deepEqual(law.reserveMonths(2028), { lowest: 0.3, highest: 1.5 }); // page 28
  assert.deepEqual([law.rateLimits(2028), law.rateFixed(2027)], [{}, undefined]);
  assert.deepEqual([law.retirementAge(1961), law.longInsuredAge(1961)], [798, 774]); // 66 years and 6 months, 64 years and 6 months
});

test("federal money and the reserve: which rate counts, what is left out, and when the bills of 2024 and 2025 change that", () => {
  const rise = { above: 0.186, lowestMonths: 0.2 };
  assert.deepEqual([2023, 2024, 2025].map((report) => inReport(report).firstRise(2028)), [undefined, rise, rise]); // § 287h
  assert.equal(inForceAtReport(2025).firstRise(2028), undefined);
  assert.equal(lawKnownOn("2025-03-25", { withBills: true }).firstRise(2028), undefined);
  assert.deepEqual([2025, 2026].map(inReport(2023).notionalRate), [true, true]); // § 213 (2)
  assert.deepEqual([2025, 2026].map(inReport(2026).notionalRate), [true, false]);
  assert.deepEqual(years(2021, 2026).map(inReport(2020).reserveNotCounted), [0, 500, 1000, 1500, 2000, 0]); // § 287 (3)
  assert.equal(inReport(2023).reserveNotCounted(2025), 0);
  // § 213 (2a) comes off the general subsidy, the 409 and 1,200 million off the raised amount, and what is part of a new starting amount off neither.
  assert.deepEqual([2013, 2014, 2017].map(inReport(2013).federalSpecialGeneral), [-1340, -1590, -340]);
  assert.deepEqual([2024, 2025, 2026].map(inReport(2025).federalSpecialGeneral), [-340, 0, 0]);
  assert.deepEqual([2024, 2025, 2026].map((y) => onlyIn(inReport(2025), y)), [-1200 - 340 - 409, -1200, -1200]);
});

test("contributions that came early or fell away, and the subsidy for the East", () => {
  assert.deepEqual([2005, 2006, 2007].map(inReport(2005).contributionsOnce), [0, 9_500, 0]); // page 33
  assert.equal(inReport(2006).contributionsOnce(2006), 10_500); // page 33
  assert.deepEqual([2006, 2007, 2008].map(inReport(2005).contributionsLost), [0, -2_200, 0]); // page 9
  assert.deepEqual([2010, 2011, 2012].map(inReport(2010).contributionsLost), [0, -1_850, 0]); // page 77
  assert.deepEqual([2025, 2026].map(inReport(2017).eastSubsidyFollowsPensions), [true, false]); // § 287e
  assert.equal(inReport(2015).eastSubsidyFollowsPensions(2026), true);
});

test("the pension level: what it compares, and the other contribution rates", () => {
  assert.deepEqual([2018, 2019].map(inReport(2018).levelByFormula), [false, true]); // § 154 (3a)
  assert.equal(inReport(2017).levelByFormula(2031), false);
  assert.deepEqual([2007, 2008, 2009].map(inReport(2007).careRate), [0.017, 0.01825, 0.0195]); // page 29
  assert.deepEqual([2006, 2007].map(inReport(2005).unemploymentRate), [0.065, 0.045]);
  assert.deepEqual([2007, 2008].map(inReport(2007).unemploymentRate), [0.042, 0.033]); // page 29
  assert.deepEqual([2010, 2011].map(inReport(2009).unemploymentRate), [0.028, 0.03]); // page 26
  assert.deepEqual([2018, 2019, 2023].map(inReport(2018).unemploymentRate), [0.03, 0.025, 0.026]);
  // Average pay of 2007 comes by a decree of December 2008, whose income limit for 2009 the report of November prints.
  assert.deepEqual([2006, 2007, 2008].map(inReport(2008).averagePay), [29_494, 29_951, undefined]);
  assert.equal(inForceAtReport(2008).averagePay(2007), undefined);
});

test("average pay for counting contributors, the additional health rate, and rehabilitation", () => {
  assert.deepEqual([inReport(2020).preliminaryPay(2025), inReport(2023).preliminaryPay(2025)], [true, false]); // § 68 (4)
  assert.deepEqual([2018, 2019].map(inReport(2018).healthExtraShared), [false, true]); // § 249a SGB V
  assert.equal(inForceAtReport(2018).healthExtraShared(2019), false);
  assert.deepEqual([2013, 2014, 2031, 2050, 2051].map(inReport(2026).rehabFactor), [1, 1.0192, 0.9863, 0.9978, 1]); // § 287b
  assert.equal(inReport(2013).rehabFactor(2014), 1);
  assert.deepEqual(inReport(2026).rehabLimit(2026), { limit: 8700, overBefore: 58 }); // pages 27 and 51
  assert.deepEqual([inReport(2026).rehabLimit(2027), inReport(2025).rehabLimit(2026)], [undefined, undefined]);
});

// Whole tables from the gazettes and the bills.

test("reserve and fixed rates since 2003", () => {
  const months = (day: string, year: number) => Object.values(lawKnownOn(day).reserveMonths(year));
  assert.deepEqual([months("2002-12-31", 2003), months("2003-12-31", 2004), months("2004-12-31", 2005)], [[0.5, 0.7], [0.2, 0.7], [0.2, 1.5]]);
  const now = lawKnownOn(TODAY);
  const fixed = years(2003, 2030).filter((y) => now.rateFixed(y) !== undefined).map((y) => [y, now.rateFixed(y)]);
  assert.deepEqual(fixed, [[2004, 0.195], [2007, 0.199], [2013, 0.189], [2014, 0.189], [2019, 0.186]]);
});

test("409 million come off the raised amount from 2003 on", () => {
  assert.deepEqual([2002, 2003, 2010].map(lawKnownOn("2002-12-31").federalSpecial), [0, -409, -409]);
});

test("retirement ages of every birth year", () => {
  const now = lawKnownOn(TODAY);
  const above = (age: number, ages: readonly number[]) => ages.map((months) => months - age * 12);
  // Gazette 2007 no. 16, page 8.
  assert.deepEqual(above(65, years(1946, 1965).map(now.retirementAge)), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 24]);
  // Gazette 2014 no. 27, pages 4 and 5.
  assert.deepEqual(above(63, years(1951, 1965).map(now.longInsuredAge)), [0, 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 24]);
  assert.deepEqual([1900, 1940].map(now.retirementAge), [780, 780]);
});

/** Part, all pensions in million euros that the shares refer to, and the yearly cost by the bill in million euros. */
const COSTS: readonly (readonly [part: string, all: number, cost: Readonly<Record<number, number>>, proof: string])[] = [
  ["mothers, 2014", 246_185, { 2013: 0, 2014: 3300, 2015: 6700 }, "18/909, page 16"],
  ["disability, 2014", 246_185, { 2013: 0, 2014: 100, 2015: 200, 2016: 300, 2017: 400, 2018: 500, 2019: 700, 2020: 800, 2025: 1400, 2030: 2100 }, "18/909, page 16"],
  ["disability, 2018", 281_110, { 2017: 0, 2018: 10, 2019: 30, 2020: 70, 2021: 140, 2025: 700, 2030: 1500, 2035: 2100, 2040: 2800, 2045: 3200 }, "18/11926, page 16"],
  ["mothers, 2019", 281_830, { 2018: 0, 2019: 3800, 2025: 3800 }, "19/4668, page 26"],
  ["disability, 2019", 281_830, { 2018: 0, 2019: 100, 2020: 300, 2021: 500, 2022: 700, 2023: 800, 2024: 900, 2025: 1000 }, "19/4668, page 26"],
  ["basic pension, 2021", 330_392, { 2020: 0, 2021: 1300 }, "19/18473, page 5"],
  ["disability, 2024", 377_067, { 2023: 0, 2024: 1300 }, "20/1680, page 3"],
];

test("extra volume adds up to the cost that each bill prints", () => {
  for (const [part, all, cost, proof] of COSTS) {
    const entries = moneyEntries.filter((e) => e.part === part);
    const added = (year: number) => entries.filter((e) => e.from <= year && year <= e.to!).reduce((sum, e) => sum + (e.value as number), 0);
    const before = Math.min(...Object.keys(cost).map(Number));
    for (const [year, printed] of Object.entries(cost)) {
      const total = years(2010, Number(year)).reduce((sum, y) => sum + added(y), 0) * all;
      // Shares have six digits, which leaves up to 0.17 million a year.
      assert.ok(Math.abs(total - printed) <= 0.17 * (Number(year) - before), `${part}, ${year}: ${total} instead of ${printed}, see ${proof}`);
    }
  }
  const second = lawKnownOn("2022-06-30").extraVolume(2025) - lawKnownOn("2022-06-29").extraVolume(2025);
  assert.ok(Math.abs(second * 384_475 - 1300) < 1); // 20/1680, page 3: from 1.3 to 2.6 billion
});

test("subsidies paid in the first year of a new law lead to the starting amounts that this law prints", () => {
  const close = (is: number, should: number, tolerance: number) => assert.ok(Math.abs(is - should) <= tolerance, `${is} instead of ${should}`);
  // Rentenpaket 2025. Paid in 2025: report 2026, page 94, and Bundestag 21/1929, page 31 (West and East). Starting amounts: gazette, page 3.
  const now = lawKnownOn(TODAY);
  close(32_104 - 15_717.55 - onlyIn(now, 2025), 17_586.06, 1);
  close(48_207.87 + 12_875.25 + now.federalSpecialStays(2026), 60_798.12, 0.01);
  // Rentenpaket II. Paid in 2023: report 2024, page 22, in 100 million. Starting amount: Bundestag 20/11898, page 12.
  close(15_400 - onlyIn(inReport(2024), 2023), 15_423.2, 50);
});

test("a cut of old that becomes part of a starting amount is taken off once more and never again", () => {
  const now = lawKnownOn(TODAY);
  const before = lawKnownOn("2025-12-22");
  assert.deepEqual(years(2024, 2025).map(now.federalSpecial), years(2024, 2025).map(before.federalSpecial)); // paid by the old law
  assert.equal(now.federalSpecialStays(2025) - before.federalSpecialStays(2025), -340 - 409);
  assert.deepEqual(years(2026, 2030).map(now.federalSpecialStays), [-285, 0, 0, 0, 0]);
});

// The rules of value.examples.json were written down by hand with the examples. The law known on each 1 July has to say the same.

type Example = {
  readonly year: number;
  readonly place: string;
  readonly inputs: ValueInputs;
  readonly setByLaw?: readonly string[];
  readonly printed: Readonly<Record<string, number>>;
};
const { examples } = JSON.parse(readFileSync(new URL("value.examples.json", import.meta.url), "utf8")) as { examples: readonly Example[] };
const national = examples.filter((example) => example.place !== "DE-E");
test("rules, set values and floor of every example are those of the law known on that 1 July", () => {
  for (const { year, inputs, setByLaw = [] } of national) {
    const law = lawKnownOn(`${year}-07-01`);
    assert.deepEqual(law.valueRules(year), inputs.rules, `${year}`);
    assert.equal(law.floorLevel(year), inputs.floor?.level, `${year}`);
    assert.deepEqual(Object.keys(law.setByLaw(year)), setByLaw, `${year}`);
  }
});

/** Figures a paper leaves out because they play no part (value.test.ts shows that they do not). */
const NOT_PRINTED = {
  pay: { last: 1, beforeLast: 1, beforeLastThen: 1, thirdLastThen: 1, insuredBeforeLast: 1, insuredThirdLast: 1 },
  rate: { last: 0.2, beforeLast: 0.2 },
  saving: { last: 0, beforeLast: 0 },
  ratio: { last: 0.5, beforeLast: 0.5 },
};

/** Walks from year to year on its own results: only pay, rates and ratios come from the papers, all rules and set values from the law of the day. */
function walk(from: number, to: number) {
  let last = { value: national.find((e) => e.year === from)!.inputs.valueBefore, catchUp: 1, netPay: 0 };
  return national.filter((e) => e.year >= from && e.year <= to).map(({ year, inputs, printed }) => {
    const law = lawKnownOn(`${year}-07-01`);
    const set = law.setByLaw(year);
    const level = law.floorLevel(year);
    const { floor, ...rest } = inputs;
    const result = pensionValue({
      ...NOT_PRINTED, ...rest,
      pay: { ...NOT_PRINTED.pay, ...inputs.pay },
      valueBefore: last.value,
      catchUpBefore: set.catchUpBefore ?? last.catchUp,
      rules: law.valueRules(year),
      ...(floor && level !== undefined ? { floor: { ...floor, level, netPayBefore: set.netPayBefore ?? last.netPay } } : {}),
    });
    last = { value: result.value, catchUp: result.catchUp, netPay: result.netPay ?? 0 };
    return { year, value: result.value, catchUp: result.catchUp, printed };
  });
}

test("2007 to 2012 in a row: cuts are recorded without being made up until 2010, then every rise is halved", () => {
  const got = walk(2007, 2012);
  assert.deepEqual(got.map((g) => g.value), [26.27, 26.56, 27.2, 27.2, 27.47, 28.07]);
  assert.deepEqual(got.map((g) => g.catchUp), [0.9825, 0.9825, 0.9825, 0.9619, 0.9715, 0.9929]);
  for (const { year, value, catchUp, printed } of got) assert.deepEqual([value, catchUp], [printed["value"], printed["catchUp"]], `${year}`);
});

test("a cut skipped in 2008 would have been recorded, one skipped in 2006 not", () => {
  const example = national.find((e) => e.year === 2008)!;
  const skipped = (rules: ValueRules) => pensionValue({ ...example.inputs, catchUpBefore: 1, ratio: { last: 0.6, beforeLast: 0.5 }, rules });
  const recorded = skipped(lawKnownOn("2008-07-01").valueRules(2008));
  assert.equal(recorded.rule, "no cut");
  assert.ok(recorded.catchUp < 1);
  assert.equal(skipped(lawKnownOn("2005-12-31").valueRules(2007)).catchUp, 1);
});

test("2005 to 2026 in a row: with the law known on each 1 July every official value comes out to the cent", () => {
  const got = walk(2005, 2026);
  assert.equal(got.length, 22);
  for (const { year, value, catchUp, printed } of got) {
    assert.equal(value, printed["value"], `${year}`);
    assert.equal(catchUp, printed["catchUp"] ?? catchUp, `${year}`);
  }
});
