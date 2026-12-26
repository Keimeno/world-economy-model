// What one life earns from the German statutory pension: points from pay and from raising children, when the pension can start and what that changes, and
// what is left after contributions and tax. Taken over from Zenarios with the owner's agreement. Paragraphs are SGB VI, its numbers are in points.json.
// Left out: pay in the East before 2025 (annex 10), unemployment, care, study, miners, disability and survivors.
import data from "./points.json" with { type: "json" };

type ByYear<T> = Readonly<Record<string, T>>;

/** Ages at which a pension can start. All ages here are in months. */
export type Ages = { readonly earliest: number; readonly after45Years: number; readonly regular: number };

/** Full rates on a pension: 0.146 for 14.6%. */
export type ContributionRates = {
  readonly health: number;
  readonly healthExtra: number;
  readonly care: number;
  readonly careWithoutChildren: number;
};

/** One life. Everybody is born on 1 January, so years of life are calendar years. */
export type Life = {
  readonly name: string;
  readonly birthYear: number;
  /** Age at which work starts. */
  readonly workFrom: number;
  /** Pay as a multiple of average pay, one entry for each year of work. */
  readonly pay: readonly number[];
  /** Age at the birth of each child this person raises. */
  readonly births: readonly number[];
};

export type Earned = {
  readonly points: {
    readonly pay: number;
    readonly raisingChildren: number;
    readonly childUnderTen: number;
    /** Paid in full only up to an income limit for the household (§ 97a), which is not checked here. */
    readonly longService: number;
  };
  readonly total: number;
  readonly insuredMonths: number;
  /** Undefined if the law does not allow a pension at this age. */
  readonly factor: number | undefined;
};

export type TypicalLife = Life & { readonly ages: Ages; readonly atRegularAge: Earned };

type Span = { readonly from: number; readonly to: number };

type Month = {
  readonly pay: number;
  readonly raisingChildren: number;
  readonly childUnderTen: number;
  /** Work or child raising. Only this counts towards the five years of the regular pension (§ 51 (1)). */
  readonly contributes: boolean;
  /** Or a child under ten, which counts towards 25, 33, 35 and 45 years as well (§ 51 (3) and (3a)). */
  readonly insured: boolean;
};

// The hair of 1e-7 rounds up halves that binary numbers store a little too small.
const round = (x: number, decimals: number): number => Math.round(x * 10 ** decimals + 1e-7) / 10 ** decimals;
/** Points have four decimals (§ 121). */
const fourDecimals = (x: number): number => round(x, 4);
/** Money has two (§ 123). */
const cents = (x: number): number => round(x, 2);
const sum = (list: readonly number[]): number => list.reduce((total, x) => total + x, 0);

const LAST_YEAR = Math.max(...Object.keys(data.averagePay.byYear).map(Number));

/** Average pay and income limit of a year in euros, until 2024 those of the West. */
export function payFigures(year: number): { readonly averagePay: number; readonly incomeLimit: number } {
  const averagePay = (data.averagePay.byYear as ByYear<number>)[year];
  const incomeLimit = (data.incomeLimit.byYear as ByYear<number>)[year];
  if (averagePay === undefined || incomeLimit === undefined) throw new Error(`no average pay and income limit for ${year}`);
  const perEuro = year < data.euro.from ? data.euro.marks : 1;
  return { averagePay: averagePay / perEuro, incomeLimit: incomeLimit / perEuro };
}

/** Points for a year's pay (§ 70 (1)): pay up to the income limit, divided by average pay. */
export const pointsForPay = (pay: number, averagePay: number, incomeLimit: number): number => fourDecimals(Math.min(pay, incomeLimit) / averagePay);

/** The most points a year can bring (annex 2b). Limit and average pay both follow pay, so after the last known year their relation stays. */
export function mostPoints(year: number): number {
  const { averagePay, incomeLimit } = payFigures(Math.min(year, LAST_YEAR));
  return pointsForPay(incomeLimit, averagePay, incomeLimit);
}

/** Months of child raising that a pension of the year `year` counts for a child born in `born` (§§ 56 (5), 249 (1), 307d). */
function childRaisingMonths(born: number, year: number): number {
  const { birthsFrom, months, olderBirths } = data.raisingChildren;
  if (born >= birthsFrom) return months;
  const rule = olderBirths.findLast(({ from }) => from <= `${year}-12-31`);
  if (!rule) throw new Error(`no rule on child raising for pensions of ${year}`);
  return rule.months;
}

/** Points for raising one child (§ 70 (2)): 2.9988 for births since 1992, for older ones 2.499 until 2026 and 2.9988 from 2027. */
export const pointsForChild = (born: number, year: number): number =>
  fourDecimals(childRaisingMonths(born, year) * data.raisingChildren.pointsPerMonth);

const ageByBirthYear = (rule: { readonly years: number; readonly plusMonths: ByYear<number> }): ((birthYear: number) => number) => {
  const years = Object.keys(rule.plusMonths).map(Number), first = Math.min(...years), last = Math.max(...years);
  return (birthYear) => rule.years * 12 + rule.plusMonths[Math.min(Math.max(birthYear, first), last)]!;
};
const after45Years = ageByBirthYear(data.ages.after45Years), regular = ageByBirthYear(data.ages.regular);

/** Today's ages for people born in `birthYear` (§§ 35, 36, 38, 235, 236b). */
export const agesFor = (birthYear: number): Ages => ({
  earliest: data.ages.earliest.years * 12,
  after45Years: after45Years(birthYear),
  regular: regular(birthYear),
});

/** Share of the pension paid for life if it starts at `age` (§ 77 (2)): 0.856 four years early, 1.06 a year late. Undefined if it cannot start yet. */
export function startFactor(ages: Ages, age: number, insuredMonths: number): number | undefined {
  const needed = data.insuredMonths;
  const early = ages.regular - age;
  if (early <= 0) return insuredMonths >= needed.regular ? fourDecimals(1 - early * data.startFactor.latePerMonth) : undefined;
  if (age >= ages.after45Years && insuredMonths >= needed.after45Years) return 1;
  if (age >= ages.earliest && insuredMonths >= needed.earliest) return fourDecimals(1 - early * data.startFactor.earlyPerMonth);
  return undefined;
}

/** Extra points for long years on low pay (§ 76g), from the points of every month. */
export function longServicePoints(months: readonly number[], insuredMonths: number): number {
  const rule = data.longService;
  const counted = months.filter((points) => fourDecimals(points) >= rule.leastPerMonth);
  if (insuredMonths < rule.fromMonths || counted.length === 0) return 0;
  const cap = insuredMonths < rule.fullMonths ? fourDecimals(rule.capFrom + rule.capStep * (insuredMonths - rule.fromMonths)) : rule.capFull;
  const average = fourDecimals(sum(counted) / counted.length);
  const extra = Math.max(0, Math.min(2 * average, cap) - average);
  return fourDecimals(extra * rule.share * Math.min(counted.length, rule.mostMonths));
}

/** Months of life spent raising children. A span that would overlap the one before starts after it, so every child counts in full (§ 56 (5)). */
function raisingSpans(life: Life, pensionYear: number): Span[] {
  const spans: Span[] = [];
  for (const birth of life.births.toSorted((a, b) => a - b)) {
    const from = Math.max(birth + 1, spans.at(-1)?.to ?? 0);
    spans.push({ from, to: from + childRaisingMonths(life.birthYear + Math.floor(birth / 12), pensionYear) });
  }
  return spans;
}

/** Extra points in a month with children under ten (§ 70 (3a)). `together` is what pay and child raising bring in this month. */
function childUnderTenPoints(pay: number, together: number, children: number): number {
  const rule = data.childUnderTen;
  const extra = children > 1 ? rule.mostPerMonth : Math.min(pay * rule.shareOfPay, rule.mostPerMonth);
  return Math.max(0, Math.min(extra, rule.togetherAtMost - together));
}

function pointsInMonth(life: Life, month: number, raising: readonly Span[]): Month {
  const year = life.birthYear + Math.floor(month / 12);
  const relativePay = life.pay[Math.floor((month - life.workFrom) / 12)] ?? 0;
  const raises = raising.some(({ from, to }) => month >= from && month < to);
  const contributes = relativePay > 0 || raises;
  const most = contributes ? mostPoints(year) / 12 : 0;
  const pay = Math.min(relativePay / 12, most);
  const raisingChildren = raises ? Math.min(data.raisingChildren.pointsPerMonth, most - pay) : 0;
  const children = life.births.filter((birth) => month >= birth && month < birth + data.childUnderTen.untilMonths).length;
  const childUnderTen = children > 0 && year >= data.childUnderTen.fromYear ? childUnderTenPoints(pay, pay + raisingChildren, children) : 0;
  return { pay, raisingChildren, childUnderTen, contributes, insured: contributes || children > 0 };
}

/** What a life has earned if its pension starts at `age`. `ages` is today's law unless a reform is handed in. */
export function earnedAt(life: Life, age: number, ages: Ages = agesFor(life.birthYear)): Earned {
  const raising = raisingSpans(life, life.birthYear + Math.floor(age / 12));
  const months = Array.from({ length: age }, (_, month) => pointsInMonth(life, month, raising));
  const all = (part: "pay" | "raisingChildren" | "childUnderTen"): number => fourDecimals(sum(months.map((m) => m[part])));
  const count = (which: "contributes" | "insured"): number => months.filter((m) => m[which]).length;
  const insuredMonths = count("insured");
  const points = {
    pay: all("pay"),
    raisingChildren: all("raisingChildren"),
    childUnderTen: insuredMonths >= data.childUnderTen.insuredMonths ? all("childUnderTen") : 0,
    longService: longServicePoints(months.map((m) => m.pay + m.raisingChildren + m.childUnderTen), insuredMonths),
  };
  const factor = startFactor(ages, age, age < ages.regular ? insuredMonths : count("contributes"));
  return { points, total: fourDecimals(sum(Object.values(points))), insuredMonths, factor };
}

/** Gross old-age pension a month (§ 64): points times start factor, times the pension value. */
export const grossPension = (points: number, factor: number, pensionValue: number): number => cents(fourDecimals(points * factor) * pensionValue);

/** Contribution rates of a known year. Later years come from a path. */
export function contributionRates(year: number): ContributionRates {
  const rates = (data.pensionerContributions.byYear as ByYear<ContributionRates>)[year];
  if (!rates) throw new Error(`no contribution rates for ${year}`);
  return rates;
}

/** What is left of a gross pension, a month or a year. The pension insurance pays the other half of the health contribution. `tax` is for the same period. */
export function netPension(gross: number, rates: ContributionRates, hasChildren: boolean, tax: (gross: number, contributions: number) => number = () => 0) {
  const share = (rates.health + rates.healthExtra) / 2 + rates.care + (hasChildren ? 0 : rates.careWithoutChildren);
  const contributions = cents(gross * share);
  const taxDue = tax(gross, contributions);
  return { contributions, tax: taxDue, net: cents(gross - contributions - taxDue) };
}

/** Four working lives for each of four birth years, all with 45 years of work up to the regular age. */
export function typicalLives(): TypicalLife[] {
  const { birthYears, yearsOfWork, agesAtBirth, partTime } = data.typicalLives;
  const partTimeAt = (age: number): boolean => age >= partTime.fromAge && age < partTime.fromAge + partTime.years;
  return birthYears.flatMap((birthYear) => {
    const ages = agesFor(birthYear);
    const workFrom = ages.regular - yearsOfWork * 12;
    const career = (name: string, payAt: (age: number) => number, births: readonly number[] = []): TypicalLife => {
      const life = { name, birthYear, workFrom, births, pay: Array.from({ length: yearsOfWork }, (_, i) => payAt(workFrom / 12 + i)) };
      return { ...life, ages, atRegularAge: earnedAt(life, ages.regular) };
    };
    return [
      career("average pay", () => 1),
      career("half of average pay", () => 0.5),
      career("one and a half times average pay", () => 1.5),
      career("average pay, ten years of part time, two children", (age) => (partTimeAt(age) ? partTime.pay : 1), agesAtBirth.map((age) => age * 12)),
    ];
  });
}
