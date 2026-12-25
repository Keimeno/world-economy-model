// Is law-value.json sound, and does the law "as known on a day" say what the pension reports say about it?
// An entry holds for the rises of 1 July of the years from `from` to `to` (null: open); for `saving` these are calendar years.
// Of all entries for a year that were published by the day asked for, the latest counts.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { LawEntry, LawValue as Value } from "./law.ts";
import law from "./law-value.json" with { type: "json" };
import type { ValueRules } from "./types.ts";

type Published = LawEntry & { readonly known_since: string };

/** Bills that never became a law are tested in law.test.ts. */
const entries: readonly Published[] = (law as readonly LawEntry[]).filter((e): e is Published => e.known_since !== null);
const TODAY = "2026-12-25";
const LAST_YEAR = 2060;

const covers = (e: LawEntry, year: number): boolean => e.from <= year && year <= (e.to ?? Infinity);
const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function known(day: string, what: string, year: number): Value | undefined {
  const published = entries.filter((e) => e.what === what && e.known_since <= day && covers(e, year));
  return published.toSorted((a, b) => b.known_since.localeCompare(a.known_since))[0]?.value;
}

const between = (low: number, high: number) => (v: Value) => typeof v === "number" && v >= low && v <= high;
const oneOf = (...allowed: readonly Value[]) => (v: Value) => allowed.includes(v);
const GUARANTEES: readonly ValueRules["guarantee"][] = ["none", "damping factors only", "no cut at all"];
const CATCH_UPS: readonly ValueRules["catchUp"][] = ["off", "record only", "halve rises", "in full"];

const ALLOWED: Readonly<Record<string, (v: Value) => boolean>> = {
  saving: between(0, 0.04),
  ageingWeight: between(0, 1),
  insuredPayCorrection: oneOf(true, false),
  guarantee: oneOf(...GUARANTEES),
  catchUp: oneOf(...CATCH_UPS),
  catchUpBefore: between(0.9, 1),
  netPayBefore: between(25_000, 45_000),
  floorLevel: between(0.4, 0.6),
  fixedRise: between(-0.1, 0.1),
  valueEastShare: between(0.9, 1),
};

/** The laws in the file by the day printed on the front page of the gazette. A new law needs a line here. */
const LAWS: Readonly<Record<string, string>> = {
  "2001-03-26": "Altersvermögensergänzungsgesetz",
  "2003-12-30": "Zweites Gesetz zur Änderung des SGB VI",
  "2004-07-26": "RV-Nachhaltigkeitsgesetz",
  "2006-06-22": "Gesetz über die Weitergeltung der aktuellen Rentenwerte",
  "2007-04-30": "RV-Altersgrenzenanpassungsgesetz",
  "2008-06-30": "Gesetz zur Rentenanpassung 2008",
  "2009-07-21": "Gesetz zur Änderung des SGB IV, zur Errichtung einer Versorgungsausgleichskasse",
  "2017-07-24": "Rentenüberleitungs-Abschlussgesetz",
  "2018-12-04": "RV-Leistungsverbesserungs- und -Stabilisierungsgesetz",
  "2022-06-30": "Rentenanpassungsgesetz 2022",
  "2025-12-23": "Rentenpaket 2025",
};

/** Rules that need a value in every year, with the first year that counts for the rise of 2001. */
const ALWAYS: Readonly<Record<string, number>> = { saving: 1999, ageingWeight: 2001, insuredPayCorrection: 2001, guarantee: 2001, catchUp: 2001 };

test("every entry is complete and every value is allowed", () => {
  for (const e of entries) {
    const name = `${e.what} from ${e.from}, known since ${e.known_since}`;
    assert.ok(ALLOWED[e.what]?.(e.value), `${name}: value ${e.value}`);
    assert.ok(Number.isInteger(e.from) && (e.to === null || (Number.isInteger(e.to) && e.from <= e.to)), `${name}: years`);
    assert.match(e.paragraph, /^(§|Article) \d/, name);
    assert.ok(Number.isInteger(e.page) && e.page > 0, `${name}: page`);
  }
  assert.deepEqual([...new Set(entries.map((e) => e.what))].sort(), Object.keys(ALLOWED).sort());
});

test("every entry names its law, the day it came out and a gazette of that year", () => {
  for (const e of entries) {
    assert.ok(e.note.startsWith(LAWS[e.known_since] ?? "no law of that day"), `${e.what} from ${e.from}, ${e.known_since}: ${e.note}`);
    assert.match(e.source, new RegExp(`^https://\\S+/${e.known_since.slice(0, 4)}/\\S+$`));
  }
  assert.deepEqual([...new Set(entries.map((e) => e.known_since))].sort(), Object.keys(LAWS));
});

test("no gaps: whatever day a law came out, these rules have a value for every year", () => {
  for (const day of Object.keys(LAWS)) {
    for (const [what, first] of Object.entries(ALWAYS)) {
      for (const year of years(first, LAST_YEAR)) assert.notEqual(known(day, what, year), undefined, `${what} ${year}, known on ${day}`);
    }
  }
});

test("the other rules exist in the years a law names and in no other", () => {
  const yearsWith = (what: string) => years(2001, LAST_YEAR).filter((year) => known(TODAY, what, year) !== undefined);
  assert.deepEqual(yearsWith("floorLevel"), years(2019, 2031));
  assert.deepEqual(yearsWith("fixedRise"), [2004, 2006]);
  assert.deepEqual(yearsWith("catchUpBefore"), [2007, 2022]);
  assert.deepEqual(yearsWith("netPayBefore"), [2019, 2022]);
  assert.deepEqual(yearsWith("valueEastShare"), years(2018, LAST_YEAR));
});

/** Rule, first and last year, value (undefined: no such rule), and the Bundestag paper that says so, with the page of its PDF. */
type Proof = readonly [what: string, from: number, to: number, value: Value | undefined, proof: string];

const yearly = (what: string, first: number, values: readonly Value[], proof: string): Proof[] =>
  values.map((value, i) => [what, first + i, first + i, value, proof]);

/** What the pension reports say about the law of their time. Today's text of the law is on gesetze-im-internet.de. */
const PROOFS: Readonly<Record<string, readonly Proof[]>> = {
  "2001-12-31": [
    ["saving", 1999, 2001, 0, "14/7639, page 62: begins in 2002"],
    ...yearly("saving", 2002, [0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04], "14/7639, page 62: steps of half a point up to 4%"),
    ["ageingWeight", 2001, 2015, 0, "14/7639, page 23: pay, contribution rate and saving, nothing else"],
    ["insuredPayCorrection", 2001, 2015, false, "14/7639, page 23"],
    ["guarantee", 2001, 2015, "none", "16/11060, page 35: created by the law of 2004"],
  ],
  "2003-12-31": [["fixedRise", 2004, 2004, 0, "15/2144, page 9"]],
  "2005-12-31": [
    ["ageingWeight", 2005, 2019, 0.25, "16/905, page 34"],
    ["insuredPayCorrection", 2005, 2005, false, "15/4498, page 85: insured pay counts from 2006 on"],
    ["insuredPayCorrection", 2006, 2019, true, "16/905, page 81, no. 49"],
    ["guarantee", 2005, 2019, "damping factors only", "16/905, page 81, no. 50"],
    ["catchUp", 2005, 2019, "off", "16/905, page 81, nos. 51 and 53: only planned"],
    ["fixedRise", 2006, 2006, undefined, "16/905, page 82, no. 55: still a draft"],
    ["floorLevel", 2005, 2019, undefined, "16/905, page 23: below 46% the government has to propose something, no more"],
    ...yearly("saving", 2006, [0.02, 0.025, 0.03, 0.035, 0.04], "16/11060, page 80, nos. 40 and 42: even steps, 4% two years before 2012"),
  ],
  "2006-12-31": [
    ["fixedRise", 2006, 2006, 0, "16/3700, page 35"],
    ["catchUp", 2011, 2020, "off", "16/3700, page 36: halving is still a draft"],
  ],
  "2008-12-31": [
    ...yearly("saving", 2007, [0.02, 0.02, 0.025, 0.03, 0.035, 0.04], "16/11060, page 35, and page 80, no. 42"),
    ["ageingWeight", 2009, 2022, 0.25, "16/11060, page 34"],
    ["guarantee", 2009, 2022, "damping factors only", "16/11060, page 35"],
    ["catchUp", 2009, 2010, "record only", "16/11060, page 35"],
    ["catchUp", 2011, 2022, "halve rises", "16/11060, page 35"],
    ["floorLevel", 2009, 2022, undefined, "16/11060, page 25: the level falls to 46.2%"],
  ],
  "2009-12-31": [
    ["guarantee", 2010, 2023, "no cut at all", "17/52, page 32"],
    ["catchUp", 2010, 2010, "record only", "17/52, pages 32 and 33"],
    ["catchUp", 2011, 2023, "halve rises", "17/52, pages 32 and 75"],
  ],
  "2017-11-30": [
    ["ageingWeight", 2018, 2031, 0.25, "19/140, page 41"],
    ["guarantee", 2018, 2031, "no cut at all", "19/140, page 42"],
    ["catchUp", 2011, 2014, "halve rises", "19/140, page 42"],
    ["floorLevel", 2018, 2031, undefined, "19/140, page 31: the level falls to 44.6%"],
    ...yearly("valueEastShare", 2018, [0.958, 0.965, 0.972, 0.979, 0.986, 0.993, 1], "19/140, page 47"),
  ],
  "2019-12-01": [
    ["ageingWeight", 2020, 2033, 0.25, "19/15630, page 42"],
    ["guarantee", 2020, 2033, "no cut at all", "19/15630, page 43"],
    ["floorLevel", 2019, 2025, 0.48, "19/15630, page 43"],
    ["floorLevel", 2026, 2033, undefined, "19/15630, page 10: the level falls to 44.6%"],
    ["catchUp", 2019, 2025, "off", "19/24925, page 44: suspended by the law of 2018"],
    ["catchUp", 2026, 2033, "halve rises", "19/24925, page 102, no. 13: § 68a (3) is suspended until 30 June 2026"],
    ...yearly("valueEastShare", 2020, [0.972, 0.979, 0.986, 0.993, 1], "19/15630, page 49"),
  ],
  "2022-12-01": [
    ["floorLevel", 2022, 2025, 0.48, "20/4825, page 46"],
    ["catchUp", 2022, 2025, "in full", "20/4825, page 47, and page 102, no. 6"],
    ["catchUp", 2026, 2036, "halve rises", "20/1680, page 11: § 255h ends in 2025"],
  ],
  "2026-12-01": [
    ["ageingWeight", 2026, 2040, 0.25, "21/9300, page 49"],
    ["insuredPayCorrection", 2026, 2040, true, "21/9300, page 104, and today's § 68 (2)"],
    ["floorLevel", 2026, 2031, 0.48, "21/9300, page 49"],
    ["floorLevel", 2032, 2040, undefined, "21/9300, pages 34 and 49: from 2032 on the formula again"],
    ["saving", 2025, 2040, 0.04, "today's § 68 (5)"],
    ["guarantee", 2026, 2040, "no cut at all", "today's § 68a (1)"],
    ["catchUp", 2026, 2031, "in full", "today's § 255h (3)"],
    ["catchUp", 2032, 2040, "halve rises", "today's § 68a (3)"],
  ],
};

for (const [day, proofs] of Object.entries(PROOFS)) {
  test(`the law known on ${day} is the one the pension reports describe`, () => {
    for (const [what, from, to, value, proof] of proofs) {
      for (const year of years(from, to)) assert.equal(known(day, what, year), value, `${what} ${year}, see ${proof}`);
    }
  });
}

/** Shares for private saving printed in the official calculation of 1 July: two years before, last year, Bundesrat paper. */
const PRINTED: Readonly<Record<string, readonly [twoYearsBefore: number, lastYear: number, proof: string]>> = {
  2005: [0.005, 0.01, "242/05, page 16"],
  2007: [0.015, 0.02, "280/07, page 21"],
  2009: [0.02, 0.02, "380/09, page 10"],
  2010: [0.02, 0.025, "236/10, page 14"],
  2011: [0.025, 0.03, "203/11, page 16"],
  2012: [0.03, 0.035, "221/12, page 16"],
  2013: [0.035, 0.04, "287/13, page 20"],
  2014: [0.04, 0.04, "187/14, page 20"],
  2024: [0.04, 0.04, "188/24, page 18"],
};

test("the law known on 1 July gives the saving shares the government calculated with that day", () => {
  for (const [year, [twoYearsBefore, lastYear, proof]] of Object.entries(PRINTED)) {
    assert.equal(known(`${year}-07-01`, "saving", Number(year) - 2), twoYearsBefore, `${year}, see ${proof}`);
    assert.equal(known(`${year}-07-01`, "saving", Number(year) - 1), lastYear, `${year}, see ${proof}`);
  }
});
