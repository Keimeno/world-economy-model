// The invented law of XX, worked out by hand. Nothing here is official: the country does not exist.
import assert from "node:assert/strict";
import { test } from "node:test";
import { steadyLife, type Economy } from "../../../packages/lives/index.ts";
import { alwaysThere, amount, annuityYears, balance, changed, inOtherUnits, LAW, pensionOf, regularAges, residenceShare } from "./pension.ts";
import data from "./law.json" with { type: "json" };

/** Nothing grows, savings earn nothing, and everybody of any age has 20 years to live. */
const still: Economy = { averagePay: () => 5_000_000, prices: () => 1, savingsReturn: () => 0, yearsToLive: () => 20 };
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${a} is not ${b}`);

test("every row of the law says that it is invented, how it goes on and where it stands", () => {
  for (const row of data.rows) assert.ok(row.source === "invented" && row.moves && row.paragraph && row.unit && row.note, row.what);
});

test("§ 2: one part of the flat pension for each year in the country, nothing below five years, never more than the full one", () => {
  assert.deepEqual([4, 5, 25, 50, 60].map((years) => residenceShare(LAW, years, 2026)), [0, 0.1, 0.5, 1, 1]);
  assert.equal(alwaysThere(LAW, 61 * 12, 2026), 46);
});

test("§ 1 and § 3: the flat pension goes on with prices, the limit on insured pay with pay, both back and forth", () => {
  const moving: Economy = { ...still, prices: (year) => 1.02 ** (year - 2000), averagePay: (year) => 100 * 1.03 ** (year - 2000) };
  near(amount(LAW, "flat_full", 2036, moving), 95_000 * 1.02 ** 10);
  near(amount(LAW, "flat_full", 2016, moving), 95_000 / 1.02 ** 10);
  near(amount(LAW, "account_pay_limit", 2036, moving), 10_000_000 * 1.03 ** 10);
  assert.throws(() => amount(LAW, "account_employee", 2026, still), /does not say how it goes on/);
});

test("§ 3: 12% of insured pay goes into the account, and pay above the limit does not count", () => {
  near(balance(LAW, steadyLife("one year", 1970, 20, 21 * 12), 61 * 12, still), 600_000);
  near(balance(LAW, steadyLife("three times average pay", 1970, 20, 21 * 12, 3), 61 * 12, still), 1_200_000);
  near(balance(LAW, steadyLife("half a year more", 1970, 20, 22 * 12), 21.5 * 12, still), 900_000);
  near(balance(LAW, steadyLife("two years at 10%", 1970, 20, 22 * 12), 22 * 12, { ...still, savingsReturn: () => 0.1 }), 1_260_000);
});

test("§ 4: the account is used up to the last unit after the years still to live", () => {
  const years = annuityYears(LAW, 61 * 12, 2026, still);
  let left = 1_000_000;
  for (let year = 0; year < 20; year += 1) left = left * 1.02 - 1_000_000 / years;
  assert.ok(Math.abs(left) < 1e-6);
  assert.equal(annuityYears(changed(LAW, "annuity_interest", 2026, 0), 61 * 12, 2026, still), 20);
});

test("a whole pension by hand: 41 years on average pay, start at 61", () => {
  const { parts } = pensionOf(LAW, steadyLife("average", 1965, 20, 61 * 12), 61 * 12, still);
  near(parts.flat!, (95_000 * 46) / 50);
  near(parts.account!, (41 * 600_000) / ((1 - 1.02 ** -20) / 0.02) / 12);
});

test("§ 5: three quarters of each gain in years to live, set at 55, in whole months, and it never falls", () => {
  const gains = (year: number) => 20 + (year <= 2010 ? 0 : year === 2015 ? 0.5 : (year - 2010) * 0.2); // 2015 is a bad year
  const age = regularAges(LAW, (_, year) => gains(year));
  assert.deepEqual([1900, 1945, 1955, 1956, 1959, 1960, 1961].map(age), [732, 732, 732, 733, 739, 739, 742]);
  const full = regularAges(changed(LAW, "age_share", 2016, 1), (_, year) => gains(year));
  assert.deepEqual([1960, 1961, 1965].map((born) => full(born) - age(born)), [0, 2, 3]);
});

test("impossible: a start before the regular age, and a change on top of a later one", () => {
  assert.throws(() => pensionOf(LAW, steadyLife("too early", 1965, 20, 60 * 12), 60 * 12, still), /no pension at 720 months, the regular age is 732/);
  assert.throws(() => changed(changed(LAW, "age_share", 2030, 1), "age_share", 2027, 0.5), /already changes/);
});

test("all money in another unit: only the two amounts of money change", () => {
  const other = inOtherUnits(LAW, 10);
  assert.deepEqual(LAW.filter((row, i) => other[i]!.value !== row.value).map(({ what }) => what), ["flat_full", "account_pay_limit"]);
});
