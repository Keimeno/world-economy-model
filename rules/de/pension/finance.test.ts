// Do the money rules give the numbers printed in the pension reports? Inputs and answers are both the report's own, for the middle calculation.
// The reports print the general subsidy only for the running year. For later years it follows from the printed month of own spending (`generalPrinted`).

import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { open } from "../../../packages/records/index.ts";
import people from "../../../data/facts/people/DE.json" with { type: "json" };
import {
  additionalSubsidy, childContributions, contributionRate, floorRefund, generalSubsidy, guaranteeSubsidy, healthShare, monthOwnSpending, notionalRate,
  preliminaryPayGrowth, raisedAmount, rateForReserve, ratesOfFirstRise, rehabLimit, unemployedContributions,
} from "./finance.ts";
import type { YearEnd } from "./finance.ts";
import { lawKnownOn } from "./law.ts";
import type { KnownPensionLaw } from "./law.ts";
import type { Accounts } from "./types.ts";

const ledger = open(fileURLToPath(new URL("../../../data/facts/de-pensions", import.meta.url)));
const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const MIDDLE = "pay-middle/work-middle";

/** `law` is the law of the day of the report, with the bills it counts. */
type Report = { readonly year: number; readonly law: KnownPensionLaw; readonly find: (figure: string, about: number | string) => number | undefined };
const reports: readonly Report[] = years(2005, 2026).map((year) => {
  const figures = ledger.from(`rvb-${year}`);
  const law = lawKnownOn(figures[0]!.published, { withBills: true });
  const printed = new Map(figures.filter((f) => f.place === "DE").map((f) => [`${f.figure} ${f.variant} ${f.about}`, f.value]));
  return { year, law, find: (figure, about) => printed.get(`${figure} ${MIDDLE} ${about}`) ?? printed.get(`${figure} actual ${about}`) };
});
const report = (year: number): Report => reports.find((r) => r.year === year)!;

function get(from: Report, figure: string, about: number | string): number {
  const value = from.find(figure, about);
  if (value === undefined) throw new Error(`report ${from.year} has no ${figure} for ${about}`);
  return value;
}

/** Off by a share of the printed number. */
const off = (ours: number, printed: number): number => ours / printed - 1;
function close(ours: number, printed: number, share: number, what: string): void {
  assert.ok(Math.abs(off(ours, printed)) <= share, `${what}: ours ${ours}, printed ${printed}, off by ${(100 * off(ours, printed)).toFixed(3)}%`);
}

/** Table B 1 of a report. What a report does not have (refunds that came later) is 0; the sum is checked below. */
function accounts(from: Report, year: number, federalGeneral: number): Accounts {
  const item = (figure: string) => from.find(figure, year) ?? 0;
  const split = from.find("income_compulsory", year) !== undefined;
  return {
    year,
    rate: get(from, "contribution_rate", year),
    income: {
      compulsory: split ? item("income_compulsory") : item("income_contributions"),
      unemployed: item("income_unemployed"),
      children: split ? item("income_children") : 0,
      otherContributions: item("income_other_contributions"),
      federalGeneral,
      // The table has one line for all subsidies. The other two stay together here.
      federalAdditional: item("income_federal") - federalGeneral,
      federalRaised: 0,
      floorRefund: item("income_floor_refund"),
      mothersRefund: item("income_mothers_refund"),
      otherRefunds: item("income_other_refunds"),
      fromMiners: item("income_from_miners"),
      interest: item("income_interest"),
      other: item("income_other") + item("income_federal_special"),
    },
    spending: {
      pensions: item("spending_pensions"),
      health: item("spending_health"),
      rehab: item("spending_rehab"),
      toMiners: item("spending_to_miners"),
      minersBalance: item("spending_miners_balance"),
      refunds: item("spending_refunds"),
      admin: item("spending_admin"),
      // The care contribution was still paid in the first months of 2004.
      other: item("spending_other") + item("spending_klg") + item("spending_care"),
    },
    reserve: get(from, "reserve", year),
    monthOwnSpending: get(from, "month_own_spending", year),
  };
}

const sum = (items: Readonly<Record<string, number>>): number => Object.values(items).reduce((a, b) => a + b, 0);
const generalPrinted = (from: Report, year: number): number =>
  12 * (monthOwnSpending(accounts(from, year, 0)) - get(from, "month_own_spending", year));
const printedAccounts = (from: Report, year: number): Accounts => accounts(from, year, generalPrinted(from, year));
const contributions = ({ income }: Accounts): number => income.compulsory + income.unemployed + income.children + income.otherContributions;

/** Until 2025 the general subsidy followed the notional rate, and reports up to 2023 kept that rule for later years. */
const followsRealRate = (from: Report, year: number): boolean => from.year >= 2024 && year >= 2026;

test("the accounts we read add up to the printed totals", () => {
  for (const from of reports) for (const year of years(from.year, from.year + 4)) {
    const { income, spending } = printedAccounts(from, year);
    assert.ok(Math.abs(sum(income) - get(from, "income_total", year)) <= 3, `income ${from.year} for ${year}: ${sum(income)}`);
    assert.ok(Math.abs(sum(spending) - get(from, "spending_total", year)) <= 5, `spending ${from.year} for ${year}: ${sum(spending)}`);
  }
});

// The subsidy is printed to 100 million, which is 0.02% of a month.
test("month of own spending, with the general subsidy printed in the text", () => {
  let checked = 0;
  for (const from of reports) {
    const general = from.find("income_federal_general", from.year);
    if (general === undefined) continue;
    close(monthOwnSpending(accounts(from, from.year, general)), get(from, "month_own_spending", from.year), 0.0005, `report ${from.year}`);
    checked++;
  }
  assert.equal(checked, 18);
});

test("months of reserve", () => {
  for (const from of reports) for (const year of years(from.year, from.year + 4)) {
    const { reserve, monthOwnSpending: month } = printedAccounts(from, year);
    assert.ok(Math.abs(reserve / month - get(from, "reserve_months", year)) <= 0.0051, `report ${from.year} for ${year}`);
  }
});

/** What comes off the general subsidy in this year only. The report of 2012 is the one of those tested in which that changes (section 213 (2a)). */
function cutOf({ year: start, law }: Report, year: number): number {
  const onlyIn = (y: number) => law.federalSpecial(y) - law.federalSpecialStays(y);
  return start === 2012 ? onlyIn(start) - onlyIn(year) : 0;
}

/** The rate that moves the general subsidy, before the special rule for the first rise. */
function subsidyRate(from: Report, year: number): number {
  const a = printedAccounts(from, year);
  // Contributions for children are part of the total up to report 2023, where they are not printed apart. That hardly moves a ratio of two years.
  return followsRealRate(from, year) ? a.rate : notionalRate(a.rate, a.income.federalAdditional, contributions(a));
}

/** Section 287h: the year of the first rise above 18.6%, with the rate for the subsidy that the printed subsidy implies. */
const FIRST_RISE = [
  { report: 2024, year: 2027, rate: 0.189, federalRate: 0.188 },
  { report: 2025, year: 2028, rate: 0.198, federalRate: 0.196 },
  { report: 2026, year: 2028, rate: 0.198, federalRate: 0.196 },
] as const;
const firstRise = (from: Report, year: number) => FIRST_RISE.find((f) => f.report === from.year && f.year === year);

function generalByLaw(from: Report, year: number): number {
  const rate = (y: number) => firstRise(from, y)?.federalRate ?? subsidyRate(from, y);
  // The first year of the real rate starts from last year's real rate, not from the notional one.
  const rateBefore = followsRealRate(from, year) && !firstRise(from, year - 1) ? get(from, "contribution_rate", year - 1) : rate(year - 1);
  return generalSubsidy({
    before: generalPrinted(from, year - 1) + cutOf(from, year - 1),
    payGrowthTwoYearsBefore: get(from, "pay_growth", year - 2),
    rateBefore,
    rate: rate(year),
    addedByLaw: from.law.federalSpecialStays(year),
  }) - cutOf(from, year);
}

test("general subsidy, year on year", () => {
  let checked = 0;
  for (const from of reports.filter((r) => r.year === 2012 || r.year >= 2019)) for (const year of years(from.year + 1, from.year + 4)) {
    if (from.find("pay_growth", year - 2) === undefined) continue;
    checked++;
    close(generalByLaw(from, year), generalPrinted(from, year), 0.005, `report ${from.year} for ${year}`);
  }
  assert.equal(checked, 34);
});

test("month of own spending, with the general subsidy by law", () => {
  for (const from of reports.filter((r) => r.year === 2012 || r.year >= 2019)) for (const year of years(from.year + 1, from.year + 4)) {
    if (from.find("pay_growth", year - 2) === undefined) continue;
    close(monthOwnSpending(accounts(from, year, generalByLaw(from, year))), get(from, "month_own_spending", year), 0.0015, `report ${from.year} for ${year}`);
  }
});

// Expected growth of value added tax: monthly report of the finance ministry, November 2025 and November 2026, table 5. The 2026 estimate is two weeks younger
// than the assumptions of report 2026.
// Starting amounts of 2025: section 213 (2) to (4) SGB VI. Cuts of the raised amount: 1.2 billion a year until 2027 (section 287g), 3 billion more in
// 2027 (report 2026, page 48).
const VAT: Readonly<Record<number, Readonly<Record<number, number>>>> = {
  2025: { 2026: 0.037, 2027: 0.036, 2028: 0.032, 2029: 0.027 },
  2026: { 2026: 0.032, 2027: 0.043, 2028: 0.033, 2029: 0.027, 2030: 0.029 },
};
const RAISED_CUTS: Readonly<Record<number, Readonly<Record<number, number>>>> = { 2025: { 2026: 1200, 2027: 1200 }, 2026: { 2026: 1200, 2027: 4200 } };

test("all three federal subsidies from the amounts in the law of 2025, five years on", () => {
  for (const from of [report(2025), report(2026)]) {
    let general = 60798.12, additional = 15717.55, raised = 17586.06;
    for (const year of years(2026, from.year + 4)) {
      const payGrowthTwoYearsBefore = year === 2026 ? get(report(2025), "pay_growth", 2024) : get(from, "pay_growth", year - 2);
      const employeesGrowthTwoYearsBefore = year === 2026 ? get(report(2025), "employees_growth", 2024) : get(from, "employees_growth", year - 2);
      const rateIn = (y: number) => firstRise(from, y)?.federalRate ?? get(from, "contribution_rate", y);
      general = generalSubsidy({ before: general, payGrowthTwoYearsBefore, rateBefore: rateIn(year - 1), rate: rateIn(year) });
      additional = additionalSubsidy(additional, VAT[from.year]![year]!);
      raised = raisedAmount({ before: raised, payGrowthTwoYearsBefore, employeesGrowthTwoYearsBefore });
      const all = general + additional + raised - (RAISED_CUTS[from.year]![year] ?? 0);
      close(all, get(from, "income_federal", year), 0.002, `report ${from.year} for ${year}`);
      if (year === 2026 && from.year === 2026) {
        assert.deepEqual([general, additional, raised - 1200].map((x) => Math.round(x / 100) / 10), [64, 16.2, 17.4]);
      }
    }
  }
});

const underThree = (year: number): number => {
  const { men, women } = people.population as unknown as Record<"men" | "women", Readonly<Record<string, readonly number[]>>>;
  // Figures are for 1 January, the law counts at the end of a year.
  return [men, women].reduce((all, sex) => all + sum(Object.fromEntries((sex[year + 1] ?? []).slice(0, 3).entries())), 0);
};

// 2025 is left out, there we are 2.7% short: Eurostat marks a break in its counts at the end of 2022 (census), and the law probably used the older ones.
test("contributions for children, year on year", () => {
  const cases = [
    { from: 2024, year: 2024, before: get(report(2024), "income_children", 2023), pay: get(report(2023), "pay_growth", 2022), allowed: 0.004 },
    { from: 2025, year: 2026, before: get(report(2025), "income_children", 2025), pay: get(report(2025), "pay_growth", 2024), allowed: 0.002 },
    { from: 2025, year: 2027, before: get(report(2025), "income_children", 2026), pay: get(report(2025), "pay_growth", 2025), allowed: 0.002 },
    { from: 2026, year: 2027, before: get(report(2026), "income_children", 2026), pay: get(report(2026), "pay_growth", 2025), allowed: 0.002 },
  ];
  for (const { from, year, before, pay, allowed } of cases) {
    const ours = childContributions({
      before, payGrowthTwoYearsBefore: pay, childrenGrowthThreeYearsBefore: underThree(year - 3) / underThree(year - 4) - 1, rateBefore: 0.186, rate: 0.186,
    });
    close(ours, get(report(from), "income_children", year), allowed, `report ${from} for ${year}`);
  }
});

/** The report's year at another rate. `federalRate` moves the subsidy and the contributions for children, `rate` the rest. */
function atRate(from: Report, year: number): (rate: number, federalRate?: number) => YearEnd {
  const a = printedAccounts(from, year);
  const paid = contributions(a) - a.income.children;
  const printedFederal = firstRise(from, year)?.federalRate ?? a.rate;
  const subsidyMoves = (rate: number) =>
    followsRealRate(from, year) ? rate : notionalRate(rate, a.income.federalAdditional, (contributions(a) * rate) / a.rate);
  // Special federal payments only served the 20% limit (report 2020, page 42), so they are no reserve for section 158.
  const setAside = years(from.year, year).reduce((all, y) => all + (from.find("income_federal_special", y) ?? 0), 0);
  // More money comes in over the year and earns interest for half of it on average.
  const interestOnGain = a.income.interest / (get(from, "reserve", year - 1) + a.reserve);
  return (rate, federalRate = rate) => {
    const federalGeneral = (a.income.federalGeneral * subsidyMoves(federalRate)) / subsidyMoves(printedFederal);
    const children = (a.income.children * federalRate) / printedFederal;
    const minersBalance = (a.spending.minersBalance * rate) / a.rate;
    const gained = federalGeneral - a.income.federalGeneral + children - a.income.children + paid * (rate / a.rate - 1)
      - (minersBalance - a.spending.minersBalance);
    const changed = { income: { ...a.income, federalGeneral }, spending: { ...a.spending, minersBalance } };
    return { reserve: a.reserve - setAside + gained * (1 + interestOnGain), monthOwnSpending: monthOwnSpending(changed) };
  };
}

test("contribution rate exactly as printed, four years of every report since 2005", () => {
  const wrong: string[] = [];
  for (const from of reports) for (const year of years(from.year + 1, from.year + 4)) {
    if (firstRise(from, year)) continue;
    const ours = contributionRate(atRate(from, year), get(from, "contribution_rate", year - 1), from.law.reserveMonths(year), from.law.rateLimits(year));
    const printed = get(from, "contribution_rate", year);
    if (ours !== printed) wrong.push(`report ${from.year} for ${year}: ours ${ours}, printed ${printed}`);
  }
  // Report 2006, page 8: a law set 19.9% for 2007. Section 158 alone would have asked for less.
  assert.deepEqual(wrong, ["report 2006 for 2007: ours 0.197, printed 0.199"]);
  assert.equal(report(2006).law.rateFixed(2007), 0.199);
});

test("the special federal payments do not count as reserve", () => {
  const from = report(2021);
  const { reserve, monthOwnSpending: month } = printedAccounts(from, 2024);
  const end = atRate(from, 2024)(0.194);
  const setAside = 500 + 517 + 557;
  assert.ok(end.reserve / end.monthOwnSpending < 0.2 && (end.reserve + setAside) / end.monthOwnSpending > 0.2, `${reserve / month} at the printed rate`);
});

test("first rise above 18.6%: the rate for contributions and the lower one for federal money", () => {
  for (const { report: r, year, rate, federalRate } of FIRST_RISE) {
    const from = report(r);
    const ours = ratesOfFirstRise(atRate(from, year), get(from, "contribution_rate", year - 1), from.law.reserveMonths(year), 0.2);
    assert.equal(ours.rate, get(from, "contribution_rate", year));
    assert.equal(rate, ours.rate);
    if (r === 2024) {
      // The one miss: we need 18.698%, so 18.7%, while the printed subsidy implies 18.8%. The gap to the edge is about 40 of 462,000 million euros of spending.
      const exact = rateForReserve(atRate(from, year), 0.2, 0.186);
      assert.ok(ours.federalRate === 0.187 && 0.187 - exact < 0.00002, `exact rate ${exact}`);
    } else assert.equal(ours.federalRate, federalRate, `report ${r}`);
    // The printed subsidy itself says which rate was used: nothing else fits within 0.1%.
    const general = (federal: number) =>
      generalSubsidy({ before: generalPrinted(from, year - 1), payGrowthTwoYearsBefore: get(from, "pay_growth", year - 2), rateBefore: 0.186, rate: federal });
    close(general(federalRate), generalPrinted(from, year), 0.001, `subsidy in report ${r}`);
    assert.ok(Math.abs(off(general(rate), generalPrinted(from, year))) > 0.004);
  }
});

test("the exact rate leaves exactly the months asked for, and rounding goes up only when it has to", () => {
  const line = (rate: number): YearEnd => ({ reserve: 1000 * (rate - 0.18) * 1000, monthOwnSpending: 10000 });
  assert.ok(Math.abs(rateForReserve(line, 0.2, 0.186) - 0.182) < 1e-9);
  assert.equal(contributionRate(line, 0.181, { lowest: 0.2, highest: 1.5 }), 0.182);
  assert.equal(contributionRate(line, 0.181, { lowest: 0.21, highest: 1.5 }), 0.183);
  assert.equal(contributionRate(line, 0.2, { lowest: 0.2, highest: 1.5 }), 0.195);
  assert.equal(contributionRate(line, 0.2, { lowest: 0.2, highest: 1.5 }, { lowest: 0.198 }), 0.198);
  assert.equal(contributionRate(line, 0.181, { lowest: 3, highest: 4 }, { highest: 0.2 }), 0.2);
  assert.throws(() => rateForReserve((rate) => ({ reserve: 1e9 * rate * rate, monthOwnSpending: 1 }), 0.2, 0.186));
});

test("guarantee subsidy fills the reserve up to its lowest level and never takes money", () => {
  const end = { reserve: 1000, monthOwnSpending: 20000 };
  assert.equal(guaranteeSubsidy(end, 0.2), 3000);
  assert.equal(guaranteeSubsidy({ ...end, reserve: 1000 + 3000 }, 0.2), 0);
  assert.equal(guaranteeSubsidy({ ...end, reserve: 9000 }, 0.2), 0);
});

test("health share: the rates printed in reports 2018 to 2020", () => {
  // General rate 14.6% (report 2019, page 44); additional rates as in the regulations on the pension value.
  const extra = (year: number) => ledger.known("health_extra_rate", year, { place: "DE", world: "2026-12-25" })!.value;
  assert.equal(healthShare(0.146, 0, 0), get(report(2018), "health_subsidy_rate", 2018));
  for (const year of [2019, 2020]) {
    // The reports take the new additional rate for the whole year; the law starts it in March.
    close(healthShare(0.146, extra(year), extra(year)), get(report(year), "health_subsidy_rate", year), 1e-9, `${year}`);
    close(healthShare(0.146, extra(year - 1), extra(year)), get(report(year), "health_subsidy_rate", year), 0.0025, `${year} with March`);
  }
});

test("spending on health follows share times pensions", () => {
  // Forecasts: 97 to 98% of the full share, the same in every year of a report.
  for (const from of [report(2013), report(2018), report(2019), report(2020)]) {
    const paid = years(from.year, from.year + 4).map((y) =>
      get(from, "spending_health", y) / (get(from, "spending_pensions", y) * get(from, "health_subsidy_rate", y)));
    assert.ok(Math.min(...paid) > 0.968 && Math.max(...paid) < 0.978 && Math.max(...paid) - Math.min(...paid) < 0.0003, `${from.year}: ${paid}`);
  }
  // Results: the official additional rate is an estimate made the autumn before, so the share moves more.
  const known = (figure: string, year: number) => ledger.known(figure, year, { place: "DE", world: "2026-12-25" })!.value;
  for (const year of years(2019, 2025)) {
    const share = healthShare(0.146, known("health_extra_rate", year - 1), known("health_extra_rate", year));
    const paid = known("spending_health", year) / (known("spending_pensions", year) * share);
    assert.ok(paid > 0.966 && paid < 0.999, `${year}: ${paid}`);
  }
});

test("refund for the floor: pensions, health and miners, without the mothers' pensions refunded already", () => {
  for (const from of [report(2025), report(2026)]) for (const year of years(2027, from.year + 4)) {
    const average = (figure: string) => (get(from, figure, `${year - 1}-07-01`) + get(from, figure, `${year}-07-01`)) / 2;
    const { income, spending } = printedAccounts(from, year);
    const follows = spending.pensions + spending.health + spending.toMiners - income.mothersRefund;
    const ours = floorRefund(average("pension_value"), average("pension_value_without_floor"), follows);
    assert.ok(Math.abs(ours - income.floorRefund) <= 6, `report ${from.year} for ${year}: ours ${ours}, printed ${income.floorRefund}`);
  }
});

test("preliminary average pay: the council's example for 2021 and 2022", () => {
  // Report 2020, page 103: 39,301 euros in 2019 after a rise of 2.85%, then 1% less in 2020. Each year is set two years ahead with twice the last change.
  const [in2021, in2022] = [39301 * (1 + 2 * 0.0285), 39301 * (1 - 0.01) * (1 - 2 * 0.01)];
  assert.ok(Math.abs(preliminaryPayGrowth(-0.01, 0.0285) - (in2022 / in2021 - 1)) < 1e-12);
});

test("rehabilitation: pay and the ageing factor of section 287b", () => {
  // Years that follow a year without cuts for spending above the limit.
  const cases = [[2023, 2027, 0.9919], [2024, 2027, 0.9919], [2025, 2029, 0.9887], [2026, 2030, 0.9878]] as const;
  for (const [r, year, ageing] of cases) {
    const from = report(r);
    close(rehabLimit(get(from, "spending_rehab", year - 1), get(from, "pay_growth", year), ageing), get(from, "spending_rehab", year), 0.0005, `report ${r}`);
  }
});

test("contributions for unemployed people", () => {
  // The reports print all unemployed people, not those who get unemployment benefit. In the years left out the two do not move together.
  const cases = [[2024, 2027], [2024, 2028], [2025, 2027], [2025, 2028], [2025, 2029], [2026, 2030]] as const;
  for (const [r, year] of cases) {
    const from = report(r);
    const ours = unemployedContributions({
      before: get(from, "income_unemployed", year - 1),
      recipientsGrowth: get(from, "unemployed", year) / get(from, "unemployed", year - 1) - 1,
      payGrowth: get(from, "pay_growth", year),
      rateBefore: get(from, "contribution_rate", year - 1),
      rate: get(from, "contribution_rate", year),
    });
    close(ours, get(from, "income_unemployed", year), 0.001, `report ${r} for ${year}`);
  }
});
