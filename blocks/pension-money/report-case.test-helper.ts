// Turns a pension report (Rentenversicherungsbericht) into a case for the loop: its first year as the start, its assumptions on pay as the path, its tables as
// volumes. What the loop then says about rate, value, level and federal money can be held against the report's own forecast.
// Everything comes from documents published by the day of the report. Where a report does not print an assumption, the notes in the case say what stands in.
import type { Figure, Ledger } from "../../packages/records/index.ts";
import { lawEntries } from "../../rules/de/pension/law.ts";
import type { Accounts, PensionLaw } from "../../rules/de/pension/types.ts";
import type { History, LoopLaw, LoopPath, LoopVolumes } from "./index.ts";

export type Expected = { readonly year: number; readonly rate?: number; readonly level?: number; readonly value?: number; readonly federal?: number };

export type ReportCase = {
  readonly published: string;
  readonly accounts: Accounts;
  readonly history: History;
  readonly volumes: LoopVolumes;
  readonly path: LoopPath;
  readonly to: number;
  /** The report's own middle forecast. Federal money: all subsidies, without contributions for children and refunds. */
  readonly expected: readonly Expected[];
  readonly notes: readonly string[];
};

const FIRST_REPORT = 2005;
const LAST_REPORT = 2026;
const MIDDLE = "pay-middle/work-middle";
/** West first: until 2024 the formula ran on western figures, and points in the East were paid at a value that followed. */
const PLACES = ["DE", "DE-W"];
const AGEING_WEIGHT = 0.25;
/** Only the growth of pay matters where its level is not known; large, as the formula rounds pay to whole euros. */
const SCALE = 10 ** 6;
const CONTRIBUTIONS = ["income_compulsory", "income_unemployed", "income_children", "income_other_contributions"];

/** Limits for rehabilitation as the text of a report gives them, million euros (section 220). For all other years rehabUse stands in. */
const REHAB: Readonly<Record<number, NonNullable<History["rehab"]>>> = {
  // Bundestag 21/9300, pages 27 and 51: 58 above the limit in 2025; about 9,000 against a limit of about 8,700 in 2026.
  2026: { limit: 8700, overBefore: 58, over: 320 },
};

type Look = (figure: string, year: number, place?: string) => number | undefined;

export function reportCase(ledger: Ledger, year: number): ReportCase {
  const figures = ledger.from(`rvb-${year}`);
  const published = figures[0]!.published;
  const report = lookIn(figures, [MIDDLE, "actual"]);
  const regulation = lookIn(ledger.from(`rwb-${year}`), ["actual"]);
  // The regulation of the next year repeats the contribution rates of this one, which everybody knew by then. Nothing else is taken from it.
  const ratesOf: Look = year < LAST_REPORT ? lookIn(ledger.from(`rwb-${year + 1}`), ["actual"]) : () => undefined;
  const earlier: Look = year > FIRST_REPORT ? lookIn(ledger.from(`rvb-${year - 1}`), [MIDDLE, "actual"]) : () => undefined;
  const twoEarlier: Look = year > FIRST_REPORT + 1 ? lookIn(ledger.from(`rvb-${year - 2}`), [MIDDLE, "actual"]) : () => undefined;
  const withRates: Look = (figure, y) => regulation(figure, y) ?? (figure.endsWith("_rate") && y <= year ? ratesOf(figure, y) : undefined);
  const to = Math.max(...figures.filter((f) => f.figure === "contribution_rate" && f.variant === MIDDLE).map((f) => f.year));
  const notes: string[] = [];
  const later = range(year + 1, to);

  const path = pathOf({ report, regulation: withRates, earlier, year, to, notes });
  const accounts = accountsOf(report, year);
  const volumes = volumesOf({ published, report, regulation, path, accounts, year, to, notes });
  const expected = later.map((y) => {
    const federal = report("income_federal", y);
    // The fund of the Rentenpaket II counts here too: the law module has it among the special federal amounts.
    const special = specialPayment(report, y) + (report("income_capital_fund", y) ?? 0);
    return given({
      year: y,
      rate: report("contribution_rate", y),
      level: report("level_before_tax", y),
      value: report("pension_value", y),
      federal: federal === undefined ? undefined : federal + special,
    });
  });
  const history = historyOf({ published, report, regulation: withRates, earlier, twoEarlier, path, year, notes });
  return { published, accounts, history, volumes, path, to, expected, notes };
}

/** Looks a figure up by year, in the order of the variants, for all of Germany before the West. */
function lookIn(figures: readonly Figure[], variants: readonly string[]): Look {
  const all = new Map(figures.map((f) => [[f.figure, f.place, f.variant, f.year].join("|"), f.value]));
  return (figure, year, only) => {
    for (const variant of variants) {
      for (const place of only ? [only] : PLACES) {
        const found = all.get([figure, place, variant, year].join("|"));
        if (found !== undefined) return found;
      }
    }
    return undefined;
  };
}

/** Section 287a, 2022 to 2025: paid on top of the subsidies and printed apart from them, in the medium term only. */
function specialPayment(report: Look, year: number): number {
  const printed = [year, year - 1, year - 2].map((y) => report("income_federal_special", y));
  return printed[0] ?? (year <= 2025 ? (printed[1] ?? printed[2] ?? 0) : 0);
}

function accountsOf(report: Look, year: number): Accounts {
  const of = (figure: string) => report(figure, year) ?? 0;
  const children = of("income_children");
  const unemployed = of("income_unemployed");
  const otherContributions = of("income_other_contributions");
  const additional = of("income_federal_additional");
  const raised = of("income_federal_raised");
  return {
    year,
    rate: must(report, "contribution_rate", year),
    income: {
      compulsory: report("income_compulsory", year) ?? must(report, "income_contributions", year) - children,
      unemployed,
      children,
      otherContributions,
      // The parts are printed in tenths of a billion only, their sum in millions.
      federalGeneral: must(report, "income_federal", year) - additional - raised,
      federalAdditional: additional,
      federalRaised: raised,
      floorRefund: of("income_floor_refund"),
      mothersRefund: of("income_mothers_refund"),
      otherRefunds: of("income_other_refunds"),
      fromMiners: of("income_from_miners"),
      interest: of("income_interest"),
      other: of("income_other"),
    },
    spending: {
      pensions: must(report, "spending_pensions", year),
      health: must(report, "spending_health", year),
      rehab: of("spending_rehab"),
      toMiners: of("spending_to_miners"),
      minersBalance: of("spending_miners_balance"),
      refunds: of("spending_refunds"),
      admin: of("spending_admin"),
      other: of("spending_other") + of("spending_klg"),
    },
    reserve: must(report, "reserve", year),
    monthOwnSpending: must(report, "month_own_spending", year),
  };
}

type PathParts = { report: Look; regulation: Look; earlier: Look; year: number; to: number; notes: string[] };

function pathOf({ report, regulation, earlier, year, to, notes }: PathParts): LoopPath {
  const from = year - 1;
  const years = range(from, to);
  const before = payOf(regulation, year);
  const payLast = before && before.last / before.beforeLast - 1;
  const pay = hold(years, (y) => report("pay_growth", y) ?? (y === from ? earlier("pay_growth", y) ?? payLast : undefined), "pay_growth");
  const insuredPay = years.map((y, i) => report("insured_pay_growth", y) ?? (y === from ? earlier("insured_pay_growth", y) : undefined) ?? pay[i]!);
  const contributors = (y: number) => report("equivalent_contributors", y);
  const employees = years.map((y) => report("employees_growth", y) ?? (y === from ? earlier("employees_growth", y) : change(contributors, y)) ?? 0);

  const subsidyRate = report("health_subsidy_rate", year) ?? must(report, "spending_health", year) / must(report, "spending_pensions", year);
  const health = regulation("health_rate", year) ?? 2 * subsidyRate;
  const extraNow = regulation("health_extra_rate", year) ?? 0;
  const healthExtra = extraRates({ report, year, years, health, extraNow });
  if (regulation("care_rate", year) === undefined) notes.push("care and unemployment rates of the first year are not in the ledger: counted as zero");
  const unchanged = (figure: string) => years.map((y) => (y === from ? regulation(figure, y) : undefined) ?? regulation(figure, year) ?? 0);
  notes.push("care and unemployment rates stay as in the first year; value added tax grows like the sum of all wages (the report prints neither)");
  return {
    from,
    pay,
    insuredPay,
    prices: years.map(() => 0),
    valueAddedTax: years.map((_, i) => (1 + pay[i]!) * (1 + employees[i]!) - 1),
    health: years.map(() => health),
    healthExtra,
    care: unchanged("care_rate"),
    unemployment: unchanged("unemployment_insurance_rate"),
    interest: yields(report, years, year),
    fromOtherAssets: gains(report, years, year),
    otherIncome: hold(years, (y) => report("income_other", y) ?? (y === from ? 0 : undefined), "income_other"),
  };
}

/** Pay of the last two years in the formula of the first year, as the statistics had it then. In 2006 a law stopped the rise, so there was no such figure. */
function payOf(regulation: Look, year: number): History["pay"] | undefined {
  const last = regulation("pay_last", year - 1);
  const beforeLast = regulation("pay_before_last_now", year - 2) ?? regulation("pay_before_last_then", year - 2);
  return last === undefined || beforeLast === undefined ? undefined : { last, beforeLast };
}

/** The additional health rate: from the subsidy rate where it is printed, else from health subsidies per euro of pensions. */
function extraRates({ report, year, years, health, extraNow }: { report: Look; year: number; years: number[]; health: number; extraNow: number }): number[] {
  const perEuro = (y: number) => {
    const [subsidies, pensions] = [report("spending_health", y), report("spending_pensions", y)];
    return subsidies === undefined || pensions === undefined ? undefined : subsidies / pensions;
  };
  let current = extraNow;
  return years.map((y) => {
    if (y <= year) return current;
    const printed = report("health_subsidy_rate", y);
    const now = perEuro(y);
    if (printed !== undefined) current = 2 * printed - health;
    // Smoothed over the months by not solving for the two months at the old rate: the difference is far below a tenth of a point.
    else if (now !== undefined) current = (now / perEuro(year)!) * (health + extraNow) - health;
    return current;
  });
}

/** Yield that turns the average reserve into the interest printed. After the last printed year it stays. */
function yields(report: Look, years: readonly number[], year: number): number[] {
  let current = 0;
  return years.map((y) => {
    const [interest, before, now] = [report("income_interest", y), report("reserve", y - 1), report("reserve", y)];
    if (y > year && interest !== undefined && before !== undefined && now !== undefined) current = (2 * interest) / (before + now);
    return current;
  });
}

/** What the printed reserve rose by beyond the printed balance, per euro of spending. After the last year with both in millions it stays. */
function gains(report: Look, years: readonly number[], year: number): number[] {
  let current = 0;
  return years.map((y) => {
    const [balance, before, now] = [report("balance", y), report("reserve", y - 1), report("reserve", y)];
    // Only the medium term is printed in millions; later years are rounded to more than the gain itself.
    if (y > year && y <= year + 4 && balance !== undefined && before !== undefined && now !== undefined) {
      current = (now - before - balance) / must(report, "spending_total", y);
    }
    return current;
  });
}

type VolumeParts = { published: string; report: Look; regulation: Look; path: LoopPath; accounts: Accounts; year: number; to: number; notes: string[] };

function volumesOf({ published, report, regulation, path, accounts, year, to, notes }: VolumeParts): LoopVolumes {
  const at = (values: readonly number[], y: number) => values[y - path.from]!;
  const rate = (y: number) => must(report, "contribution_rate", y);
  const value = (y: number) => report("pension_value", y) ?? must(regulation, "pension_value", y);

  // Points: pensions by the average value of the year; without printed pensions, the report's count of standard pensions.
  const points = (y: number) => ratio(report("spending_pensions", y), (value(y - 1) + value(y)) / 2);
  // That count takes eastern pensions at the eastern value, so what the East catches up is added.
  const eastValue = (y: number) => ratio(report("pension_value", y, "DE-E") ?? value(y), value(y))!;
  const east = regulation("pension_volume", year - 1, "DE-E") ?? 0;
  const eastShare = east / (east + (regulation("pension_volume", year - 1, "DE-W") ?? 1));
  const eastGain = (y: number) => 1 + eastShare * ((eastValue(y) + eastValue(y - 1)) / (eastValue(y - 1) + eastValue(y - 2)) - 1);
  const pensionersGrowth = (y: number) => {
    const count = ratio(report("equivalent_pensioners", y), report("equivalent_pensioners", y - 1));
    return count === undefined ? undefined : count * eastGain(y) - 1;
  };
  // The report of 2024 has no such table: there pensions move like all spending.
  const spending = (y: number) => ratio(report("spending_total", y), (value(y - 1) + value(y)) / 2);
  const pointsGrowth = (y: number) => change(points, y) ?? pensionersGrowth(y) ?? change(spending, y);

  const federalRate = federalRateOf(report, path, published, year);
  const childrenGrowth = childrenGrowthOf(report, path, published, year);

  // Unemployed: undoing sections 166 and 170, then constant as well.
  const unemployedGrowth = (y: number): number => {
    const change = ratio(report("income_unemployed", y), report("income_unemployed", y - 1));
    return change === undefined ? 0 : (change * rate(y - 1)) / rate(y) / (1 + at(path.insuredPay, y)) - 1;
  };

  // Contributors: all other contributions by rate and insured pay.
  const others = new Map([[year, accounts.income.children + accounts.income.unemployed]]);
  let [children, unemployed] = [accounts.income.children, accounts.income.unemployed];
  for (const y of range(year + 1, to)) {
    children *= ((1 + childrenGrowth(y)) * (1 + at(path.pay, y - 2)) * federalRate(y)) / federalRate(y - 1);
    unemployed *= ((1 + unemployedGrowth(y)) * (1 + at(path.insuredPay, y)) * rate(y)) / rate(y - 1);
    others.set(y, children + unemployed);
  }
  const paidForWork = (y: number) => {
    const all = sumOf(report, y, CONTRIBUTIONS) ?? report("income_contributions", y) ?? leftForContributions(report, accounts, path, y);
    return all === undefined ? undefined : (all - others.get(y)!) / rate(y);
  };
  const contributorsGrowth = (y: number) => {
    const byMoney = change(paidForWork, y);
    return byMoney === undefined ? change((x) => report("equivalent_contributors", x), y) : (1 + byMoney) / (1 + at(path.insuredPay, y)) - 1;
  };
  const years = range(year, to);
  if (report("spending_pensions", to) === undefined) {
    notes.push("pensions are printed for the medium term only: later points follow the report's count of standard pensions");
  }
  const contributors = index(years, contributorsGrowth, "contributors");
  const pointsAtMiners = (y: number) => ratio(report("spending_to_miners", y), (value(y - 1) + value(y)) / 2);
  return {
    from: year,
    contributors,
    points: index(years, pointsGrowth, "points"),
    pointsAtMiners: index(years, (y) => change(pointsAtMiners, y) ?? pointsGrowth(y), "points at the miners' insurance"),
    childrenUnder3: index(years, (y) => childrenGrowth(y + 3), "children"),
    unemployed: index(years, unemployedGrowth, "unemployed"),
    // The limit itself is not in the ledger, so the printed spending is taken as a share of it that may change.
    ...(REHAB[year] ? {} : { rehabUse: rehabUse(report, path, published, year, to) }),
    refunded: years.map((y) => ratio(report("income_mothers_refund", y), report("spending_pensions", y)) ?? 0),
  };
}

type HistoryParts = Omit<PathParts, "to"> & { published: string } & { twoEarlier: Look; path: LoopPath };

function historyOf({ published, report, regulation, earlier, twoEarlier, path, year, notes }: HistoryParts): History {
  const value = must(report, "pension_value", year);
  const ratioNow = report("pensioners_per_contributor", year) ?? regulation("pensioners_per_contributor", year - 1) ?? 0.5;
  // Reports without that table: no change.
  const factorNext = report("ageing_factor", year + 1) ?? 1;
  const childrenGrowth = childrenGrowthOf(report, path, published, year);
  const payThen = (y: number) => regulation(y === year - 2 ? "pay_before_last_then" : "pay_third_last_then", y);
  const care = regulation("care_rate", year) ?? 0;
  const sharedExtra = year >= 2019 ? path.healthExtra[1]! / 2 : path.healthExtra[1]!;
  const netPension = regulation("net_share_pension", year) ?? 1 - path.health[1]! / 2 - sharedExtra - care;
  const netPay = regulation("net_average_pay", year);
  if (netPay === undefined) notes.push("net average pay of the first year is worked back from the printed level");
  return {
    value: {
      before: must(regulation, "pension_value", year - 1),
      now: value,
      nowWithoutFloor: report("pension_value_without_floor", year) ?? value,
    },
    catchUp: regulation("catch_up_factor", year) ?? report("catch_up_factor", year) ?? 1,
    following: regulation("pension_value_floor", year) === value,
    netPay: netPay ?? (value * 540 * netPension) / must(report, "level_before_tax", year),
    pay: payOf(regulation, year) ?? { last: SCALE * (1 + path.pay[0]!), beforeLast: SCALE },
    payGrowthBefore: twoEarlier("pay_growth", year - 2) ?? change(payThen, year - 2) ?? 0,
    rateBefore: report("contribution_rate", year - 1) ?? must(regulation, "contribution_rate", year - 1),
    ratio: { now: ratioNow, before: ratioNow / (1 - (factorNext - 1) / AGEING_WEIGHT) },
    ...(REHAB[year] ? { rehab: REHAB[year] } : {}),
    employeesGrowth: {
      [year - 1]: report("employees_growth", year - 1) ?? earlier("employees_growth", year - 1) ?? 0,
      [year]: report("employees_growth", year) ?? 0,
    },
    childrenGrowth: Object.fromEntries(range(year - 2, year).map((y) => [y, childrenGrowth(y + 3)])),
  };
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** An index that starts at 1 and moves by `growthOf`. */
function index(years: readonly number[], growthOf: (year: number) => number | undefined, name: string): number[] {
  let level = 1;
  return years.map((y, i) => {
    if (i === 0) return level;
    const growth = growthOf(y);
    if (growth === undefined || !Number.isFinite(growth)) throw new Error(`the report gives no ${name} for ${y}`);
    return (level *= 1 + growth);
  });
}

/** Rehabilitation as printed, against a limit that follows pay and age structure (section 287b). It stays after the last printed year. */
function rehabUse(report: Look, path: LoopPath, published: string, year: number, to: number): number[] {
  const { rehabFactor } = lawExtras(published);
  let [limit, use] = [must(report, "spending_rehab", year), 1];
  return range(year, to).map((y) => {
    if (y > year) limit *= (1 + path.pay[y - path.from]!) * rehabFactor!(y);
    const spent = report("spending_rehab", y);
    if (spent !== undefined) use = spent / limit;
    return use;
  });
}

/** Section 287h: in the year of the first rise federal money follows another rate, which the printed general subsidy gives away. */
function federalRateOf(report: Look, path: LoopPath, published: string, start: number): (year: number) => number {
  const rate = (y: number) => must(report, "contribution_rate", y);
  const { firstRise } = lawExtras(published);
  const riseYear = firstRise && range(start + 1, start + 4).find((y) => rate(y) > firstRise.above);
  return (y) => {
    if (y !== riseYear) return rate(y);
    const exact = (rate(y - 1) * generalOf(report, y)) / generalOf(report, y - 1) / (1 + path.pay[y - 2 - path.from]!);
    return Math.round(exact * 1000) / 1000;
  };
}

/** Number of children behind the contributions of a year: undoing section 177. After the last printed year it stays. */
function childrenGrowthOf(report: Look, path: LoopPath, published: string, start: number): (year: number) => number {
  const rate = federalRateOf(report, path, published, start);
  return (y) => {
    const step = ratio(report("income_children", y), report("income_children", y - 1));
    return step === undefined ? 0 : (step * rate(y - 1)) / rate(y) / (1 + path.pay[y - 2 - path.from]!) - 1;
  };
}

/** The general subsidy, worked back from the month of own spending (section 158 (1)), which the reports print for the medium term. */
function generalOf(report: Look, year: number): number {
  const refunds = ["income_floor_refund", "income_mothers_refund", "income_other_refunds", "income_from_miners"];
  const paidByOthers = refunds.reduce((sum, figure) => sum + (report(figure, year) ?? 0), 0);
  return must(report, "spending_total", year) - paidByOthers - 12 * must(report, "month_own_spending", year);
}

/** Contributions after the medium term: all income without federal money and without the small items, as the loop will count them. */
function leftForContributions(report: Look, { income }: Accounts, path: LoopPath, year: number): number | undefined {
  const [all, federal] = [report("income_total", year), report("income_federal", year)];
  if (all === undefined || federal === undefined) return undefined;
  const refunds = (report("income_floor_refund", year) ?? 0) + (report("income_mothers_refund", year) ?? 0);
  const at = (values: readonly number[] | undefined) => values![year - path.from]!;
  const interest = (at(path.interest) * (must(report, "reserve", year - 1) + must(report, "reserve", year))) / 2;
  return all - federal - specialPayment(report, year) - refunds - income.otherRefunds - income.fromMiners - at(path.otherIncome) - interest;
}

const ratio = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? undefined : a / b);

function change(of: (year: number) => number | undefined, year: number): number | undefined {
  const step = ratio(of(year), of(year - 1));
  return step === undefined ? undefined : step - 1;
}

/** Fills the years after the last printed one with its value. */
function hold(years: readonly number[], of: (year: number) => number | undefined, name: string): number[] {
  let current: number | undefined;
  return years.map((y) => {
    current = of(y) ?? current;
    if (current === undefined) throw new Error(`the report gives no ${name} for ${y}`);
    return current;
  });
}

function sumOf(report: Look, year: number, figures: readonly string[]): number | undefined {
  const amounts = figures.map((figure) => report(figure, year));
  return amounts.includes(undefined) ? undefined : amounts.reduce<number>((sum, amount) => sum + amount!, 0);
}

function must(look: Look, figure: string, year: number): number {
  const found = look(figure, year);
  if (found === undefined) throw new Error(`no ${figure} for ${year}`);
  return found;
}

/** Drops what is undefined, so that a missing figure is a missing key. */
const given = (row: Record<string, number | undefined>): Expected =>
  Object.fromEntries(Object.entries(row).filter(([, value]) => value !== undefined)) as Expected;

/**
 * Law that the loop needs and PensionLaw does not carry, as known when a report came out. The factors of section 287b
 * (gesetze-im-internet.de/sgb_6/__287b.html) have stood since the law of 26 June 2014; until then the limit followed pay alone.
 */
export function lawExtras(published: string): Omit<LoopLaw, keyof PensionLaw> {
  const from2014 = [
    1.0192, 1.0126, 1.0073, 1.0026, 0.9975, 0.9946, 0.9938, 0.9936, 0.9935, 0.9938, 0.9931, 0.9929, 0.9943, 0.9919, 0.9907, 0.9887, 0.9878, 0.9863, 0.9875,
    0.9893, 0.9907, 0.9914, 0.9934, 0.9924, 0.9948, 0.9963, 0.9997, 1.0033, 1.0051, 1.0063, 1.0044, 1.0032, 1.0028, 1.0009, 0.9981, 0.9979, 0.9978,
  ];
  // The Rentenpaket II, a bill until the Bundestag of 2021 ended (20/14085, page 46), and the Rentenpaket 2025 (21/1929, pages 20 and 31).
  const realRate = (published >= "2024-12-02" && published < "2025-03-25") || published >= "2025-11-28";
  return {
    // Section 287h.
    ...(realRate ? { firstRise: { above: 0.186, lowestMonths: 0.2 } } : {}),
    // Section 213 (2) names the real rate for 2026 on.
    notionalRate: (year) => !realRate || year <= 2025,
    // Section 287 (3), Bundestag 19/4668, page 13, taken back in 2022: the special payments of 2022 to 2025 (section 287a, 500 a year, their growth left out).
    ...(published >= "2018-10-01" && published < "2022-06-30" ? { reserveNotCounted: (year) => (year >= 2022 && year <= 2025 ? 500 * (year - 2021) : 0) } : {}),
    federalSpecialGeneral: (year) => cutOfGeneral(published, year),
    // Rentenanpassungsgesetz 2022.
    preliminaryPay: () => published < "2022-06-30",
    rehabFactor: (year) => (published < "2014-06-26" ? 1 : (from2014[year - 2014] ?? 1)),
    // GKV-Versichertenentlastungsgesetz of 11 December 2018; the report of 2018 already counted with it.
    healthExtraShared: (year) => published >= "2018-10-01" && year >= 2019,
  };
}

/** Section 213 (2a): of the special federal amounts, the cut that comes off the general subsidy. The law module lists its entries in the order of the laws. */
function cutOfGeneral(published: string, year: number): number {
  const known = lawEntries.filter(({ part, from, to, known_since: law, in_reports_since: bill, in_reports_until: end }) =>
    part === "cut of the general subsidy, 2006" && from <= year && year <= (to ?? year) && (bill ?? law!) <= published && (!end || published < end));
  const latest = known.at(-1);
  return latest && !latest.stays ? (latest.value as number) : 0;
}
