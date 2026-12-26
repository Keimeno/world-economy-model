// The yearly loop of the general pension insurance: pay and volumes come in, accounts, contribution rate, pension value and level come out (BUILD.md).
// The block knows no law. The functions of the law and its numbers are handed in, so that the same loop runs under the law of any day.
import type * as finance from "../../rules/de/pension/finance.ts";
import type { Accounts, PayPath, PensionLaw, ValueInputs, ValueResult, Volumes, YearRow } from "../../rules/de/pension/types.ts";
import type * as value from "../../rules/de/pension/value.ts";

export type Rules = Pick<typeof value, "pensionValue" | "netAveragePay" | "pensionLevel"> & Omit<typeof finance, "rateForReserve">;

export type LoopVolumes = Volumes & {
  /** Share of all pensions that the federal budget refunds as mothers' pensions (section 291c). `points` contains them. */
  readonly refunded?: readonly number[];
  /** Points paid out by the miners' insurance for periods in the general one. Left out: they move like all points. */
  readonly pointsAtMiners?: readonly number[];
  /**
   * A second area with its own pension value and average pay (eastern Germany): what its catching up adds to all pensions and to all insured pay, as an
   * index. `points` and `contributors` contain it; the ratio of the formula counts heads and does not. `perFirstArea`: all pensions per euro of pensions
   * in the first area, which also depends on how many people live where. Left out: no second area.
   */
  readonly secondArea?: { readonly [item in AreaItem]: readonly number[] };
  /** How much of the limit for rehabilitation is spent, 1 in the first year. Left out: always the same share. */
  readonly rehabUse?: readonly number[];
  /** Everybody at work for pay, whom the raised amount follows (section 213 (4)). Left out: `contributors`, as long as nobody new has to join them. */
  readonly workers?: readonly number[];
};

/** Pensions in payment that go their own way from a year on, while new ones still start at the pension value. */
export type OwnRise = {
  readonly from: number;
  /** Rise of the pensions in payment on 1 July of a year, or undefined if they rise with the pension value that year. */
  readonly rise: (year: number) => number | undefined;
  /** Volume in points for each year from `from` on: first of all pensions that started before `from`, then by the year of the start. */
  readonly byStart: readonly (readonly number[])[];
};

type AreaItem = "pensions" | "contributions" | "perFirstArea";

/** Has to begin the year before the accounts. */
export type LoopPath = PayPath & {
  /** Yield on the reserve. */
  readonly interest?: readonly number[];
  /**
   * What the reserve gains beyond income minus spending, as a share of spending. Part of spending is no money going out but wear of the insurance's buildings;
   * the other assets fall by it, not the reserve. About 0.2% in the pension reports.
   */
  readonly fromOtherAssets?: readonly number[];
  /** Other income, million euros. Left out: as in the first year. The pension reports count on 0 or 100 instead, though 150 to 300 come in every year. */
  readonly otherIncome?: readonly number[];
};

type ByYear = Readonly<Record<number, number>>;

/** What happened up to the year of the accounts ("now"). */
export type History = {
  readonly value: { readonly before: number; readonly now: number; /** Without the guaranteed level, section 291b. */ readonly nowWithoutFloor: number };
  readonly catchUp: number;
  /** The value already follows the guaranteed level (section 255i). */
  readonly following: boolean;
  /** Net average pay of this year. */
  readonly netPay: number;
  /**
   * Before 2019 the level took off what employees pay on average, saving included. That is less than the full rates, as nobody pays on income above the
   * limit: the share of the full rates that average pay loses in the first year. Left out: all of them, as the law has it since.
   */
  readonly paidOfRates?: number;
  /** Gross pay per employee of last year and the year before, as used in this year's regulation. */
  readonly pay: { readonly last: number; readonly beforeLast: number };
  /** Growth of the average pay of the insured (Anlage 1) in years for which it is already set. Left out: as all pay. */
  readonly averagePayGrowth?: ByYear;
  readonly rateBefore: number;
  readonly ratio: { readonly before: number; readonly now: number };
  /** Growth in the years before the volumes begin: employees one year back, children under three two years back, both up to now. */
  readonly employeesGrowth: ByYear;
  readonly childrenGrowth: ByYear;
  /** Limit for rehabilitation this year, and what was spent above it last year and this year. Left out: spending is at the limit. */
  readonly rehab?: { readonly limit: number; readonly overBefore: number; readonly over: number };
};

/** A question may go beyond the laws there have been. Left out: as the law has it. */
export type LoopLaw = PensionLaw & {
  /**
   * Is the refund of a guaranteed level still measured anew this year? If not, contributions pay for what is added, and the refund stays the share of
   * pensions that it was in the last year measured, as section 291b (3) has it after the last guaranteed 1 July.
   */
  readonly floorRefundMeasured?: (year: number) => boolean;
};

export type LoopInput = {
  readonly accounts: Accounts;
  readonly history: History;
  readonly volumes: LoopVolumes;
  readonly path: LoopPath;
  readonly law: LoopLaw;
  readonly rules: Rules;
  readonly to: number;
  /** Left out: all pensions rise with the pension value. */
  readonly ownRise?: OwnRise;
};

/** `inPayment`: all pensions paid in the year against what they would be at the pension value. Only if they go their own way. */
export type LoopRow = YearRow & { readonly inPayment?: number };

/** A finished year with everything the next one builds on. */
type Year = {
  readonly year: number;
  readonly accounts: Accounts;
  readonly value: number;
  readonly rise: number;
  readonly rule: ValueResult["rule"];
  readonly catchUp: number;
  readonly following: boolean;
  /** Both values on the last 1 July with a guaranteed level. Their distance sets the refund for good (section 291b (3)). */
  readonly compared: { readonly value: number; readonly without: number };
  readonly netPay: number;
  readonly ratio: number;
  /** Rate that contributions for children and the general subsidy start from next year: the real one, or that of section 287h. */
  readonly federalRate: number;
  /** Federal amounts without what holds for this year only. */
  readonly carried: { readonly general: number; readonly additional: number; readonly raised: number };
  readonly rehab: { readonly limit: number; readonly over: number; readonly overBefore: number };
  /** Pensions paid against the same points at the pension value: 1 as long as all rise with it. */
  readonly inPayment: number;
};

type Valued = Pick<Year, "value" | "rise" | "rule" | "catchUp" | "following" | "compared" | "netPay">;
type Rates = { readonly rate: number; readonly federalRate: number };

export function run(input: LoopInput): LoopRow[] {
  const years = [firstYear(input)];
  while (last(years).year < input.to) years.push(nextYear(input, years));
  return years.map((year, i) => toRow(input, year, years[i - 1]?.value ?? input.history.value.before));
}

const last = (years: readonly Year[]): Year => years.at(-1)!;

function firstYear({ accounts, history, law }: LoopInput): Year {
  const { year, income } = accounts;
  const once = onlyThisYear(law, year);
  const { limit, over, overBefore } = history.rehab ?? { limit: accounts.spending.rehab, over: 0, overBefore: 0 };
  return {
    year,
    accounts,
    value: history.value.now,
    rise: history.value.now / history.value.before - 1,
    rule: history.following ? "floor" : "formula",
    catchUp: history.catchUp,
    following: history.following,
    compared: { value: history.value.now, without: history.value.nowWithoutFloor },
    netPay: history.netPay,
    ratio: history.ratio.now,
    federalRate: accounts.rate,
    carried: { general: income.federalGeneral - once.general, additional: income.federalAdditional, raised: income.federalRaised - once.raised },
    rehab: { limit, over, overBefore },
    inPayment: 1,
  };
}

function nextYear(input: LoopInput, years: readonly Year[]): Year {
  const before = last(years);
  const year = before.year + 1;
  const { rate, federalRate } = nextRate(input, years);
  const valued = valueOf(input, years, rate);
  const atRate = (guarantee?: number) => accountsOf(input, years, valued, { rate, federalRate }, guarantee);
  const plain = atRate();
  // Section 287 (2) belongs to the highest rate allowed.
  const isHighest = rate === input.law.rateLimits(year).highest;
  const { accounts, carried, inPayment } = isHighest ? atRate(input.rules.guaranteeSubsidy(plain.accounts, input.law.reserveMonths(year).lowest)) : plain;
  checkBooks(before.accounts, accounts, otherAssets(input.path, year));
  return {
    year,
    accounts,
    ...valued,
    ratio: ratioOf(input, before, accounts, inPayment / before.inPayment),
    federalRate,
    carried,
    rehab: { limit: rehabLimitOf(input, before), over: 0, overBefore: before.rehab.over },
    inPayment,
  };
}

/** Section 68 (4): standard pensions per standard contributor. Pensions that the federal budget refunds do not count, the unemployed do. */
function ratioOf(input: LoopInput, before: Year, now: Accounts, inPaymentGrowth: number): number {
  const { volumes } = input;
  const ownPoints = (year: number) => at(volumes.points, volumes.from, year, "points") * (1 - refundedShare(volumes, year));
  // Section 68 (4) counts people at work and the unemployed, so what a law moves without them is left out.
  const lost = input.law.contributionsLost(now.year);
  const paidPerRate = ({ year, income, rate }: Accounts) =>
    (income.compulsory + income.unemployed - input.law.contributionsOnce(year) - (year === now.year ? lost : 0)) / rate;
  const contributorsGrowth = paidPerRate(now) / paidPerRate(before.accounts) / (1 + averagePayGrowth(input, now.year));
  const catchingUp = areaGrowth(volumes, "pensions", now.year) / areaGrowth(volumes, "contributions", now.year);
  // The section divides what is paid by a pension at the pension value, so pensions that fall behind it count for less.
  return ((before.ratio * ownPoints(now.year)) / ownPoints(before.year) / contributorsGrowth / catchingUp) * inPaymentGrowth;
}

/** Average pay of the insured (Anlage 1) follows the national accounts, not insured pay. */
function averagePayGrowth({ history, path, law, rules }: LoopInput, year: number): number {
  const payGrowth = (y: number) => history.averagePayGrowth?.[y] ?? at(path.pay, path.from, y, "pay");
  return law.preliminaryPay(year) ? rules.preliminaryPayGrowth(payGrowth(year - 2), payGrowth(year - 3)) : payGrowth(year);
}

/**
 * The rate of the coming year, set in autumn with the forecast for that year. While a level is guaranteed, the rate changes net pay, so the value, so the rate:
 * try until it stays. If two neighbouring rates call for each other, the higher one keeps the reserve above its limit.
 */
function nextRate(input: LoopInput, years: readonly Year[]): Rates {
  const { law, rules } = input;
  const before = last(years);
  const year = before.year + 1;
  const fixed = law.rateFixed(year);
  if (fixed !== undefined) return { rate: fixed, federalRate: fixed };

  const needed = (valued: Valued): Rates => {
    const end = (rate: number, federalRate: number) => {
      const { reserve, monthOwnSpending } = accountsOf(input, years, valued, { rate, federalRate }).accounts;
      return { reserve: reserve - law.reserveNotCounted(year), monthOwnSpending };
    };
    const firstRise = law.firstRise(year);
    const months = law.reserveMonths(year);
    const rate = rules.contributionRate((r) => end(r, r), before.accounts.rate, months, law.rateLimits(year));
    const isFirstRise = firstRise && rate > firstRise.above && years.every(({ accounts }) => accounts.rate <= firstRise.above);
    return isFirstRise ? rules.ratesOfFirstRise(end, before.accounts.rate, months, firstRise.lowestMonths) : { rate, federalRate: rate };
  };

  const tried: Rates[] = [];
  let next = needed(valueOf(input, years, before.accounts.rate));
  let assumed = before.accounts.rate;
  while (next.rate !== assumed) {
    if (tried.some(({ rate }) => rate === next.rate)) return tried.at(-1)!.rate > next.rate ? tried.at(-1)! : next;
    tried.push(next);
    assumed = next.rate;
    next = needed(valueOf(input, years, assumed));
  }
  return next;
}

/** The pension value of 1 July and what belongs to it, if the contribution rate of the year is `rate`. */
function valueOf(input: LoopInput, years: readonly Year[], rate: number): Valued {
  const before = last(years);
  const year = before.year + 1;
  const twoBefore = years.at(-2);
  const { history, path, law, rules } = input;
  const byLaw = law.setByLaw(year);
  const level = law.floorLevel(year);
  const now = netShares(law, path, year, rate);
  const leftOfPay = (share: number) => (law.levelByFormula(year) ? share : 1 - (history.paidOfRates ?? 1) * (1 - share));
  const net = {
    netPayBefore: byLaw.netPayBefore ?? before.netPay,
    netShareBefore: leftOfPay(netShares(law, path, year - 1, before.accounts.rate).pay),
    netShareNow: leftOfPay(now.pay),
  };
  const common: ValueInputs = {
    year,
    valueBefore: before.value,
    pay: payFigures(input, year),
    rate: { last: before.accounts.rate, beforeLast: twoBefore?.accounts.rate ?? history.rateBefore },
    saving: { last: law.saving(year - 1), beforeLast: law.saving(year - 2) },
    ratio: { last: before.ratio, beforeLast: twoBefore?.ratio ?? history.ratio.before },
    catchUpBefore: byLaw.catchUpBefore ?? before.catchUp,
    rules: law.valueRules(year),
  };
  const levelPay = (payFactor: number) => (law.levelByFormula(year) ? payFactor : 1 + at(path.pay, path.from, year, "pay"));
  if (level === undefined) {
    const result = rules.pensionValue(common);
    return { ...result, following: false, compared: before.compared, netPay: rules.netAveragePay(net, levelPay(result.payFactor)) };
  }
  const result = rules.pensionValue({ ...common, floor: { level, ...net, netSharePension: now.pension, following: before.following } });
  const refunds = law.federalRefundsFloor(year);
  // Section 291b (2) names section 68 alone, so nothing of section 68a: no protection against a cut, nothing to make up.
  const kept = law.floorRefundMeasured?.(year) === false ? before.compared.without / before.compared.value : undefined;
  const byFormula = () => rules.pensionValue({ ...common, valueBefore: before.compared.without }).byFormula;
  const without = kept !== undefined ? result.value * kept : refunds ? byFormula() : result.value;
  return {
    ...result,
    // Section 255i came with the rule "in full" of section 255h. Before 2022 the formula went on after a year in which the floor had decided.
    following: common.rules.catchUp === "in full" && (before.following || result.rule === "floor"),
    compared: { value: result.value, without },
    netPay: result.netPay ?? rules.netAveragePay(net, levelPay(result.payFactor)),
  };
}

/** Pay in the formula for `year`. Later corrections of the statistics cannot be foreseen, so today's figures and those used then are the same. */
function payFigures({ accounts, history, path }: LoopInput, year: number): ValueInputs["pay"] {
  const now = accounts.year;
  const pay = (y: number): number => {
    if (y === now - 2) return history.pay.beforeLast;
    return y === now - 1 ? history.pay.last : pay(y - 1) * (1 + at(path.pay, path.from, y, "pay"));
  };
  const insuredGrowth = at(path.insuredPay, path.from, year - 2, "insured pay");
  return {
    last: pay(year - 1),
    beforeLast: pay(year - 2),
    beforeLastThen: pay(year - 2),
    thirdLastThen: pay(year - 3),
    insuredBeforeLast: 1 + insuredGrowth,
    insuredThirdLast: 1,
  };
}

/** What contributions leave of average pay and of the standard pension. */
function netShares(law: PensionLaw, path: LoopPath, year: number, rate: number): { pay: number; pension: number } {
  const of = (name: "health" | "healthExtra" | "care" | "unemployment") => at(path[name], path.from, year, name);
  const health = of("health") / 2 + (law.healthExtraShared(year) ? of("healthExtra") / 2 : of("healthExtra"));
  return { pay: 1 - health - (rate + of("care") + of("unemployment")) / 2, pension: 1 - health - of("care") };
}

function toRow({ law, path, rules, ownRise }: LoopInput, { year, accounts, value, rise, rule, netPay, inPayment }: Year, valueBefore: number): LoopRow {
  const compared = law.levelByFormula(year) ? value : (valueBefore + value) / 2;
  const level = rules.pensionLevel(compared, netShares(law, path, year, accounts.rate).pension, netPay);
  return { year, accounts, value, rise, level, reserveMonths: accounts.reserve / accounts.monthOwnSpending, rule, ...(ownRise ? { inPayment } : {}) };
}

/** The year in money, at any rate and with the value already known. `guarantee` raises the additional subsidy of this year only (section 287 (2)). */
function accountsOf(
  input: LoopInput, years: readonly Year[], valued: Valued, rates: Rates, guarantee = 0,
): { accounts: Accounts } & Pick<Year, "carried" | "inPayment"> {
  const { law, path, rules } = input;
  const before = last(years);
  const year = before.year + 1;
  const { spending, minersAndPensions, mothersRefund, inPayment } = spendingOf(input, years, valued, rates.rate);
  const contributions = contributionsOf(input, before, rates);
  const { federal, carried } = subsidiesOf(input, before, rates, contributions);
  const floorRefund = law.federalRefundsFloor(year) ? refundOfFloor(input, before, valued, minersAndPensions - mothersRefund) : 0;
  const { otherRefunds, fromMiners } = before.accounts.income;
  const other = path.otherIncome ? at(path.otherIncome, path.from, year, "other income") : before.accounts.income.other;
  const federalAdditional = federal.federalAdditional + guarantee;
  const income = { ...contributions, ...federal, federalAdditional, floorRefund, mothersRefund, otherRefunds, fromMiners, other };
  const surplus = sum(income) - sum(spending) * (1 - otherAssets(path, year));
  const interest = interestOn(before.accounts.reserve, surplus, path, year);
  const books = { income: { ...income, interest }, spending };
  const reserve = before.accounts.reserve + surplus + interest;
  return { accounts: { year, rate: rates.rate, ...books, reserve, monthOwnSpending: rules.monthOwnSpending(books) }, carried, inPayment };
}

/** Section 291b: averages of the year. Once no level is guaranteed, both values stay those of the last 1 July, and so does their distance. */
function refundOfFloor({ rules }: LoopInput, before: Year, { compared }: Valued, spending: number): number {
  return rules.floorRefund((before.compared.value + compared.value) / 2, (before.compared.without + compared.without) / 2, spending);
}

/** The reserve earns interest on its average over the year; interest itself is part of what is added, hence the division. */
function interestOn(reserveBefore: number, surplus: number, path: LoopPath, year: number): number {
  const rate = path.interest ? at(path.interest, path.from, year, "interest") : 0;
  return (rate * (reserveBefore + surplus / 2)) / (1 - rate / 2);
}

type Contributions = Pick<Accounts["income"], "compulsory" | "unemployed" | "children" | "otherContributions">;

function contributionsOf({ history, volumes, path, law, rules }: LoopInput, before: Year, { rate, federalRate }: Rates): Contributions {
  const year = before.year + 1;
  const { income, rate: rateBefore } = before.accounts;
  const payGrowth = at(path.insuredPay, path.from, year, "insured pay");
  const change = ((1 + payGrowth) * (1 + growth(volumes.contributors, volumes.from, year, "contributors")) * rate) / rateBefore;
  return {
    compulsory: (income.compulsory - law.contributionsOnce(year - 1)) * change + law.contributionsLost(year) + law.contributionsOnce(year),
    otherContributions: income.otherContributions * change,
    unemployed: rules.unemployedContributions({
      before: income.unemployed,
      recipientsGrowth: growth(volumes.unemployed, volumes.from, year, "unemployed"),
      payGrowth,
      rateBefore,
      rate,
    }),
    children: rules.childContributions({
      before: income.children,
      payGrowthTwoYearsBefore: at(path.pay, path.from, year - 2, "pay"),
      childrenGrowthThreeYearsBefore: history.childrenGrowth[year - 3] ?? growth(volumes.childrenUnder3, volumes.from, year - 3, "children under 3"),
      rateBefore: before.federalRate,
      rate: federalRate,
    }),
  };
}

type Subsidies = Pick<Accounts["income"], "federalGeneral" | "federalAdditional" | "federalRaised">;

function subsidiesOf(
  { history, volumes, path, law, rules }: LoopInput,
  before: Year,
  { federalRate }: Rates,
  contributions: Contributions,
): { federal: Subsidies; carried: Year["carried"] } {
  const year = before.year + 1;
  const payGrowthTwoYearsBefore = at(path.pay, path.from, year - 2, "pay");
  const additional = rules.additionalSubsidy(before.carried.additional, at(path.valueAddedTax, path.from, year, "value added tax"));
  const raised = rules.raisedAmount({
    before: before.carried.raised,
    payGrowthTwoYearsBefore,
    employeesGrowthTwoYearsBefore: history.employeesGrowth[year - 2] ?? growth(volumes.workers ?? volumes.contributors, volumes.from, year - 2, "contributors"),
  });
  const notional = law.notionalRate(year);
  // What came in for one year only says nothing about the rate that would be needed.
  const lasting = ({ compulsory, unemployed, children, otherContributions }: Contributions, y: number) =>
    compulsory + unemployed + children + otherContributions - law.contributionsOnce(y);
  const subsidyRate = (rate: number, subsidies: number, paid: number) => (notional ? rules.notionalRate(rate, subsidies, paid) : rate);
  const general = rules.generalSubsidy({
    before: before.carried.general,
    payGrowthTwoYearsBefore,
    rateBefore: subsidyRate(before.federalRate, before.carried.additional + before.carried.raised, lasting(before.accounts.income, year - 1)),
    rate: subsidyRate(federalRate, additional + raised, lasting(contributions, year)),
    secondAreaGrowth: law.eastSubsidyFollowsPensions(year) ? areaGrowth(volumes, "perFirstArea", year) : 1,
    addedByLaw: law.federalSpecialStays(year),
  });
  const once = onlyThisYear(law, year);
  return {
    carried: { general, additional, raised },
    federal: { federalGeneral: general + once.general, federalAdditional: additional, federalRaised: raised + once.raised },
  };
}

function spendingOf(input: LoopInput, years: readonly Year[], { value }: Valued, rate: number) {
  const { history, volumes, path, law, rules } = input;
  const before = last(years);
  const year = before.year + 1;
  const old = before.accounts.spending;
  const valueTwoBefore = years.at(-2)?.value ?? history.value.before;
  const averageValue = (before.value + value) / (valueTwoBefore + before.value);
  const pay = 1 + at(path.pay, path.from, year, "pay");
  const contributionsPerHead = ((1 + at(path.insuredPay, path.from, year, "insured pay")) * rate) / before.accounts.rate;

  const inPayment = inPaymentOf(input, years, value), ownWay = inPayment / before.inPayment;
  const pensions = old.pensions * averageValue * (1 + growth(volumes.points, volumes.from, year, "points")) * ownWay;
  const health = (old.health * (pensions / old.pensions) * healthOf(year)) / healthOf(year - 1);
  const pointsAtMiners = growth(volumes.pointsAtMiners ?? volumes.points, volumes.from, year, "points at the miners' insurance");
  const toMiners = old.toMiners * averageValue * (1 + pointsAtMiners) * ownWay;
  const rehabUse = volumes.rehabUse ? at(volumes.rehabUse, volumes.from, year, "use of the limit for rehabilitation") : 1;
  const spending = {
    pensions,
    health,
    toMiners,
    // Section 220 (3): what was spent above the limit comes off two years later.
    rehab: rehabLimitOf(input, before) * rehabUse - before.rehab.overBefore,
    // Section 223 (6): the contribution on average pay for everybody that mining lost since 1991, a number that hardly changes any more.
    minersBalance: (old.minersBalance * pay * rate) / before.accounts.rate,
    refunds: old.refunds * contributionsPerHead,
    admin: old.admin * pay,
    other: old.other,
  };
  return { spending, minersAndPensions: pensions + health + toMiners, mothersRefund: pensions * refundedShare(volumes, year), inPayment };

  function healthOf(y: number): number {
    // Not until 2018: pensioners paid the additional rate alone then.
    const extra = (of: number) => (law.healthExtraShared(y) ? at(path.healthExtra, path.from, of, "additional health rate") : 0);
    return rules.healthShare(at(path.health, path.from, y, "health rate"), extra(y - 1), extra(y));
  }
}

/** What all pensions of the coming year pay against the same points at the pension value. Values are averages of the year: half before 1 July, half after. */
function inPaymentOf({ ownRise }: LoopInput, years: readonly Year[], value: number): number {
  const before = last(years), year = before.year + 1;
  if (!ownRise || year < ownRise.from) return 1;
  const valueOn = (y: number) => (y === year ? value : years[y - years[0]!.year]!.value);
  const riseOn = (y: number) => 1 + (ownRise.rise(y) ?? valueOn(y) / valueOn(y - 1) - 1);
  /** Pensions that started in a year, or in any year before the rule, half a year each at their worth before and after 1 July. */
  const paid = (start: number): number => {
    if (start === year) return before.value + value;
    let worth = valueOn(start);
    for (let y = start + 1; y < year; y += 1) worth *= riseOn(y);
    return worth * (1 + riseOn(year));
  };
  const parts = ownRise.byStart[year - ownRise.from];
  if (!parts) throw new Error(`no volume by year of start for ${year}`);
  const paidIn = parts.reduce((all, points, i) => all + points * paid(ownRise.from - 1 + i), 0);
  return paidIn / parts.reduce((all, points) => all + points, 0) / (before.value + value);
}

const rehabLimitOf = ({ law, path, rules }: LoopInput, before: Year): number =>
  rules.rehabLimit(before.rehab.limit, at(path.pay, path.from, before.year + 1, "pay"), law.rehabFactor(before.year + 1));

/** Refused at once: a number that is none, a negative item, or a reserve that does not follow from income and spending. */
function checkBooks(before: Accounts, now: Accounts, fromOtherAssets: number): void {
  for (const [item, amount] of Object.entries({ ...now.income, ...now.spending })) {
    if (!Number.isFinite(amount)) throw new Error(`${now.year}: ${item} is not a number`);
    if (amount < 0 && item !== "interest" && item !== "federalRaised") throw new Error(`${now.year}: ${item} is below zero (${amount.toFixed(0)} million)`);
  }
  const gap = now.reserve - before.reserve - (sum(now.income) - sum(now.spending) * (1 - fromOtherAssets));
  if (!(Math.abs(gap) < 0.01)) throw new Error(`${now.year}: the books do not balance, ${gap.toFixed(2)} million are missing`);
}

const sum = (items: Readonly<Record<string, number>>): number => Object.values(items).reduce((total, item) => total + item, 0);

/** Federal amounts that hold for one year and are not carried on. */
function onlyThisYear(law: PensionLaw, year: number): { general: number; raised: number } {
  const general = law.federalSpecialGeneral(year);
  return { general, raised: law.federalSpecial(year) - law.federalSpecialStays(year) - general };
}

const otherAssets = (path: LoopPath, year: number): number =>
  path.fromOtherAssets ? at(path.fromOtherAssets, path.from, year, "gain from other assets") : 0;

const refundedShare = ({ refunded, from }: LoopVolumes, year: number): number => (refunded ? at(refunded, from, year, "refunded pensions") : 0);

/** How much faster both areas together grow than the first alone. */
const areaGrowth = ({ secondArea, from }: LoopVolumes, item: AreaItem, year: number): number =>
  secondArea ? 1 + growth(secondArea[item], from, year, `second area, ${item}`) : 1;

const growth = (values: readonly number[], from: number, year: number, name: string): number =>
  at(values, from, year, name) / at(values, from, year - 1, name) - 1;

function at(values: readonly number[], from: number, year: number, name: string): number {
  const value = values[year - from];
  if (value === undefined) throw new Error(`no ${name} for ${year}: the series runs from ${from} to ${from + values.length - 1}`);
  return value;
}
