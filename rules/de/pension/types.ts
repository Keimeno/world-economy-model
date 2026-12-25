// Types shared by everything that calculates German pensions. Shares are 0.186, growth is 0.034, amounts are euros unless a name says millions.

/** What the law needs to set the pension value on 1 July of `year` (sections 68, 68a, 154a, 255e to 255i SGB VI). `t` is `year`. */
export type ValueInputs = {
  readonly year: number;
  /** Pension value until 30 June. */
  readonly valueBefore: number;
  readonly pay: {
    /** BE t-1: gross pay per employee last year, national accounts. */
    readonly last: number;
    /** BE** t-2: the year before, in today's state of the data. */
    readonly beforeLast: number;
    /** BE* t-2 and BE* t-3: the figures used in last year's regulation. */
    readonly beforeLastThen: number;
    readonly thirdLastThen: number;
    /** bBE t-2 and bBE t-3: insured pay per employee without civil servants. */
    readonly insuredBeforeLast: number;
    readonly insuredThirdLast: number;
  };
  /** Contribution rate of last year and the year before. */
  readonly rate: { readonly last: number; readonly beforeLast: number };
  /** Share for private saving in the formula (Altersvorsorgeanteil), same two years. */
  readonly saving: { readonly last: number; readonly beforeLast: number };
  /** Pensioners per contributor (Rentnerquotient), same two years. */
  readonly ratio: { readonly last: number; readonly beforeLast: number };
  /** Cuts that were skipped and still have to be made up (Ausgleichsbedarf), 1 = none. */
  readonly catchUpBefore: number;
  /** Only while a law guarantees a pension level. */
  readonly floor?: {
    readonly level: number;
    /** Net average pay of last year (verfügbares Durchschnittsentgelt). */
    readonly netPayBefore: number;
    /** What is left of average pay after employee contributions, last year and this year. */
    readonly netShareBefore: number;
    readonly netShareNow: number;
    /** What is left of the standard pension after the pensioner's contributions, this year. */
    readonly netSharePension: number;
    /** The value already follows the floor (section 255i): true from the year after `rule` was "floor", and it stays true until that law ends. */
    readonly following: boolean;
  };
  /** Which rules apply on this 1 July. */
  readonly rules: ValueRules;
};

export type ValueRules = {
  /** Weight of the ageing factor, 0.25 since 2005; 0 switches it off. */
  readonly ageingWeight: number;
  /** Whether pay before last is corrected by insured pay (section 68 (2) sentence 3). */
  readonly insuredPayCorrection: boolean;
  /** Whether a cut is ruled out for every factor or only for pay-damping factors (section 68a as it stood). */
  readonly guarantee: "none" | "damping factors only" | "no cut at all";
  /**
   * How skipped cuts are made up: not recorded at all; recorded but not yet made up (2007 to 2010); by halving rises (from 2011); or, since 2022, by the
   * highest of three values: the floor, half of the rise, or everything made up at once (section 255h (3)).
   */
  readonly catchUp: "off" | "record only" | "halve rises" | "in full";
  /** Changes set by a law of their own, for example a year without a rise. */
  readonly fixedRise?: number;
};

export type ValueResult = {
  readonly value: number;
  readonly rise: number;
  readonly payFactor: number;
  readonly rateFactor: number;
  readonly ageingFactor: number;
  readonly byFormula: number;
  readonly byFloor?: number;
  readonly netPay?: number;
  readonly catchUp: number;
  readonly rule: "formula" | "no cut" | "floor" | "fixed by law";
};

/** Accounts of the general pension insurance for one year, million euros. Items follow table B 1.1 of the yearly pension report. */
export type Accounts = {
  readonly year: number;
  readonly rate: number;
  readonly income: {
    readonly compulsory: number;
    readonly unemployed: number;
    readonly children: number;
    readonly otherContributions: number;
    /** General subsidy (section 213 (2)), additional subsidy (3), raised amount (4). */
    readonly federalGeneral: number;
    readonly federalAdditional: number;
    readonly federalRaised: number;
    readonly floorRefund: number;
    readonly mothersRefund: number;
    readonly otherRefunds: number;
    readonly fromMiners: number;
    readonly interest: number;
    readonly other: number;
  };
  readonly spending: {
    readonly pensions: number;
    readonly health: number;
    readonly rehab: number;
    readonly toMiners: number;
    readonly minersBalance: number;
    readonly refunds: number;
    readonly admin: number;
    readonly other: number;
  };
  readonly reserve: number;
  readonly monthOwnSpending: number;
};

/** Quantities that drive the money, as an index with 1 in the first year. */
export type Volumes = {
  readonly from: number;
  /** Contributors without civil servants, weighted by relative pay. */
  readonly contributors: readonly number[];
  /** Points paid out as pensions, yearly average. */
  readonly points: readonly number[];
  readonly childrenUnder3: readonly number[];
  readonly unemployed: readonly number[];
};

/** Yearly growth and contribution rates from outside. Index 0 is the first year. */
export type PayPath = {
  readonly from: number;
  /** Growth of gross pay per employee, national accounts. */
  readonly pay: readonly number[];
  /** Growth of insured pay per employee. */
  readonly insuredPay: readonly number[];
  readonly prices: readonly number[];
  readonly valueAddedTax: readonly number[];
  /** Full rates: health general, health additional, care, unemployment. */
  readonly health: readonly number[];
  readonly healthExtra: readonly number[];
  readonly care: readonly number[];
  readonly unemployment: readonly number[];
};

/** Pension law as it was known on a day, for every year from then on. */
export type PensionLaw = {
  readonly knownOn: string;
  readonly valueRules: (year: number) => ValueRules;
  readonly saving: (year: number) => number;
  /** Inputs of the formula that a law set anew for one 1 July, for example the catch-up factor and net pay for 2022. */
  readonly setByLaw: (year: number) => { readonly catchUpBefore?: number; readonly netPayBefore?: number };
  /** Guaranteed level on 1 July of the year, if any. */
  readonly floorLevel: (year: number) => number | undefined;
  readonly reserveMonths: (year: number) => { readonly lowest: number; readonly highest: number };
  readonly rateLimits: (year: number) => { readonly lowest?: number; readonly highest?: number };
  /** Rate fixed by a law of its own, if any. */
  readonly rateFixed: (year: number) => number | undefined;
  /** Special federal amounts of the year, million euros, on top of (or taken from) section 213 (2) to (4). */
  readonly federalSpecial: (year: number) => number;
  readonly federalRefundsFloor: (year: number) => boolean;
  /** Regular retirement age in months for a birth year. */
  readonly retirementAge: (birthYear: number) => number;
  readonly longInsuredAge: (birthYear: number) => number;
  /** Extra pension volume by law, for example mothers' pensions, as a share of all pensions in the year it starts. */
  readonly extraVolume: (year: number) => number;
};

export type YearRow = {
  readonly year: number;
  readonly accounts: Accounts;
  readonly value: number;
  readonly rise: number;
  readonly level: number;
  readonly reserveMonths: number;
  readonly rule: ValueResult["rule"];
};
