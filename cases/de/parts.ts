// Why Germany's index of contributors grows faster than the official number: the difference of every year in parts that can be looked up. Then the yearly
// correction of the index made of those parts. Rules: replays/work/RULES.md, part B. What came out: replays/work/GAP.md.
// Growth is in logs, so that parts which multiply to the whole add up. Figures: data/facts/de-work/parts.csv, and the ledger of de-pensions where it has them.
import { counted } from "../../blocks/work/replay.ts";
import type { Ledger } from "../../packages/records/index.ts";
import { lawKnownOn } from "../../rules/de/pension/law.ts";
import { table } from "./facts.ts";
import { knownBy, type Sources } from "./forecast.ts";
import { count, employees as seenEmployees, paidEmployees, payOf } from "./work.ts";

const TODAY = "2026-12-25", YEARS_BACK = 10, PLACES = ["DE-W", "DE-E"] as const;
type Maybe = number | undefined;
type ByYear = (year: number) => Maybe;

/** Growth in logs between two years, if both are known. */
const growth = (of: ByYear, year: number): Maybe => {
  const [now, before] = [of(year), of(year - 1)];
  return now === undefined || before === undefined ? undefined : Math.log(now / before);
};
const both = (a: Maybe, b: Maybe, make: (a: number, b: number) => number): Maybe => (a === undefined || b === undefined ? undefined : make(a, b));
const sum = (list: readonly Maybe[]): number => list.reduce<number>((all, x) => all + (x ?? 0), 0);
const mean = (list: readonly number[]): number => list.reduce((all, x) => all + x, 0) / list.length;
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const rows = new Map(table("de-work/parts.csv").filter((r) => r.sex === "both").map((r) => [[r.figure, r.place, r.date!.slice(0, 4)].join(), Number(r.value)]));
const figure = (name: string): ByYear => (year) => rows.get([name, "DE", year].join());
const part = {
  all: figure("contributions_all"), compulsory: figure("contributions_compulsory"), unemployed: figure("contributions_unemployed"),
  children: figure("contributions_children"), wages: figure("wages"), workers: figure("workers"), wagesInJobs: figure("wages_without_small_jobs"),
  workersInJobs: figure("workers_without_small_jobs"), smallWorkers: figure("workers_small_jobs"), fullTime: figure("workers_full_time"),
  partTime: figure("workers_part_time"), hoursFull: figure("hours_full_time"), hoursPart: figure("hours_part_time"),
  insuredFull: figure("employees_full_time"), insuredPart: figure("employees_part_time"), rate: figure("small_jobs_employer_rate"),
} as const;

const heads = (year: number): Maybe => {
  const row = seenEmployees.get(year);
  return row && sum([...row.men, ...row.women]);
};
const structure = (year: number): Maybe => (heads(year) === undefined ? undefined : paidEmployees(year) / heads(year)!);

/** What small jobs in firms bring in at the employers' flat rate. Estimated: private households pay less, and jobs with own contributions bring more. */
function fromSmallJobs(year: number): Maybe {
  const [old, now] = [part.rate(1999)!, part.rate(2006)!], rate = year < 2006 ? old : year === 2006 ? (old + now) / 2 : now;
  return both(part.wages(year), part.wagesInJobs(year), (all, inJobs) => (all - inJobs) * rate);
}
/** How much small jobs add to all compulsory contributions, 1 = nothing. */
const smallJobsAdd = (year: number): Maybe => both(part.compulsory(year), fromSmallJobs(year), (all, small) => all / (all - small));

/** Working time per head against full time, from the mix of full and part time. Part-time hours are those of all part-time workers, small jobs included. */
function timeWorked(full: Maybe, short: Maybe, year: number): Maybe {
  const shorter = both(part.hoursPart(year), part.hoursFull(year), (a, b) => a / b);
  return both(both(full, short, (f, s) => f + s * (shorter ?? NaN)), both(full, short, (f, s) => f + s), (time, people) => time / people);
}
/** Working time of insured employees against that of everybody with more than a small job. Only this moves the official number: average pay divides it. */
const hours = (year: number): Maybe => both(timeWorked(part.insuredFull(year), part.insuredPart(year), year),
  timeWorked(part.fullTime(year), both(part.partTime(year), part.smallWorkers(year), (all, small) => all - small), year), (own, all) => own / all);

/**
 * Growth of insured pay per head, as the law counts it: without civil servants, with people on unemployment benefit. The regulation two years later prints the
 * final figure and the year before in one count; until it is out, the report of the year itself has an estimate.
 */
export function insuredPayGrowth(ledger: Ledger, day: string, year: number): { readonly west: Maybe; readonly all: Maybe } {
  const document = (doc: string) => {
    try {
      return ledger.from(doc).some(({ published }) => published <= day);
    } catch {
      return false; // no such paper in the ledger
    }
  };
  const look = (name: string, about: number, doc: string, place: string, variant?: string): Maybe =>
    (document(doc) ? ledger.known(name, about, { place, world: day, doc, variant })?.value : undefined);
  const final = (place: string) => both(look("insured_pay_before_last", year, `rwb-${year + 2}`, place),
    look("insured_pay_third_last", year - 1, `rwb-${year + 2}`, place), (now, before) => Math.log(now / before));
  const printed = (place: string) => [look("insured_pay_growth", year, `rvb-${year + 1}`, place),
    look("insured_pay_growth", year, `rvb-${year}`, place, "pay-middle/work-middle")].find((x) => x !== undefined);
  const of = (place: string): Maybe => final(place) ?? both(printed(place), 1, (x) => Math.log(1 + x));
  const [west, east, together] = [of("DE-W"), of("DE-E"), of("DE")];
  const weight = eastShare(ledger, day, year - 1);
  return { west: west ?? together, all: together ?? both(west, east, (w, e) => Math.log((1 - weight) * Math.exp(w) + weight * Math.exp(e))) };
}

/** Share of the East in all contributions that the law counts. The last one printed stands in for later years. */
function eastShare(ledger: Ledger, day: string, year: number): number {
  for (let y = Math.max(2003, Math.min(year, 2018)); y >= 2003; y -= 1) {
    const [west, east] = PLACES.map((place) => ledger.known("contribution_volume", y, { place, world: day })?.value);
    if (west !== undefined && east !== undefined) return east / (west + east);
  }
  throw new Error(`no share of the East known on ${day}`);
}

// ---- The gap to the official number, in today's figures

export const OFFICIAL_PARTS = ["hours", "smallJobs", "insuredPay", "averagePay", "benefits", "others", "unexplained"] as const;
export type OfficialPart = (typeof OFFICIAL_PARTS)[number];
export type GapYear = {
  readonly year: number;
  /** Growth in logs of our index: `heads` and `structure` add up to it. */
  readonly index: number;
  readonly heads: number;
  readonly structure: number;
  /** Growth of the official equivalent contributors at final average pay: `heads` and all `parts` add up to it. Undefined where it cannot be formed. */
  readonly official: Maybe;
  /** From the volume the law counts (2004 to 2023), else from all contributions without those for children. */
  readonly byLaw: boolean;
  /** Undefined: not known, so it is inside `unexplained`. */
  readonly parts: Readonly<Record<OfficialPart, Maybe>>;
};

const LAW = lawKnownOn(TODAY, { withBills: true });
const withUnemployed = (year: number): Maybe => both(part.compulsory(year), part.unemployed(year), (work, benefits) => work + benefits);
/** Growth without the extra month of 2006, and without `lost`: what a law took off people on basic support in 2007 and 2011. */
const growthOfPaid = (of: ByYear, year: number, lost = 0, law: Pick<typeof LAW, "contributionsOnce"> = LAW): Maybe =>
  both(of(year), of(year - 1), (now, before) => Math.log((now - lost - law.contributionsOnce(year)) / (before - law.contributionsOnce(year - 1))));

/** Contributions as the law counts them for the ratio: people at work, small jobs and unemployment benefit. */
function volume(ledger: Ledger, year: number): Maybe {
  if (year < 2003) return undefined;
  const of = (place: string) => ledger.known("contribution_volume", year, { place, world: TODAY })?.value;
  return of("DE") ?? both(of("DE-W"), of("DE-E"), (west, east) => west + east);
}

export const FIRST_GAP = 2000, LAST_GAP = 2025;

export function gapYear(year: number, { ledger }: Pick<Sources, "ledger">): GapYear {
  const rate = (y: number) => ledger.known("contribution_rate", y, { place: "DE", world: TODAY })?.value;
  const known = (name: string, y: number, doc: string) => ledger.known(name, y, { place: "DE", world: TODAY, doc })?.value;
  const childrenPaid = (y: number) => part.children(y) ?? known("income_children", y, `rvb-${y + 1}`);
  const paid = (y: number) => both(part.all(y), childrenPaid(y), (all, children) => all - children);
  const byLaw = growth((y) => volume(ledger, y), year), index = growth(paidEmployees, year)!, own = growth(heads, year)!;
  // The final average pay of 2025 is set in the autumn of 2026 and not in our figures; pay per employee stands in.
  const averagePay = year <= 2024 ? growth((y) => count("btd-21-8020", "average_pay", y, "both", "all"), year)
    : Math.log(1 + known("pay_growth", year, `rvb-${year + 1}`)!);
  // In 1999 the rate changed in April and contributions for children began in June, so 2000 has no clean growth.
  const official = year <= 2000 ? undefined : (byLaw ?? growth(paid, year)!) - growth(rate, year)! - averagePay!;
  const perHead = (wages: ByYear, workers: ByYear) => growth((y) => both(wages(y), workers(y), (a, b) => a / b), year);
  const [everybody, inJobs] = [perHead(part.wages, part.workers), perHead(part.wagesInJobs, part.workersInJobs)];
  const insured = year < 2005 ? undefined : insuredPayGrowth(ledger, TODAY, year).all, time = growth(hours, year);
  const work = growthOfPaid(part.compulsory, year), withBenefits = growthOfPaid(withUnemployed, year, LAW.contributionsLost(year));
  const measured = {
    hours: insured === undefined ? undefined : time,
    smallJobs: both(both(inJobs, everybody, (a, b) => a - b), growth(smallJobsAdd, year), (pull, added) => pull + added),
    insuredPay: both(both(insured, inJobs, (a, b) => a - b), time, (all, t) => all - t),
    averagePay: both(everybody, averagePay, (a, b) => a - b),
    benefits: both(withBenefits, work, (a, b) => a - b),
    others: both(byLaw ?? growth(paid, year), withBenefits, (a, b) => a - b),
  };
  const rest = official === undefined ? undefined : official - own - sum(Object.values(measured));
  return { year, index, heads: own, structure: growth(structure, year)!, official, byLaw: byLaw !== undefined, parts: { ...measured, unexplained: rest } };
}

// ---- The correction for the yearly loop

/** The parts that can be in the item which the loop moves with contributors, insured pay and rate. Above 0: the index grows too fast by this. */
export const LOOP_PARTS = ["structure", "east", "smallJobs", "benefits", "others", "unexplained"] as const;
export type LoopPart = (typeof LOOP_PARTS)[number];
export type Correction = {
  readonly report: number;
  readonly published: string;
  /** Closed years behind the averages. */
  readonly years: readonly number[];
  /** Average of each part, in logs a year. */
  readonly parts: Readonly<Record<LoopPart, number>>;
  /** Parts whose contributions are in that item in this report. Only these are carried on. */
  readonly inside: ReadonlySet<LoopPart>;
  /** How much faster a year the index grows than what the loop needs, a share as `tooFast` in forecast.ts. */
  readonly tooFast: number;
  /** The same if people on benefits and other contributions always were items of their own, as in the reports since 2024. */
  readonly workOnly: number;
  /** Parts for which there are only figures of today. */
  readonly revisedOnly: readonly LoopPart[];
};

/** The first year with contributions by kind in two years running. */
const FIRST_SPLIT = 2002;
/** Since then the report prints contributions for the unemployed and others apart, and one pay for West and East a year later. */
const FIRST_APART = 2024, FIRST_ONE_PAY = 2025;

/**
 * The yearly correction made of parts, each as the average of the last ten closed years known on the day of the report. Contributions, rate and insured pay
 * are those published by then. Employees, contributions by kind and wages in small jobs exist as revised figures only.
 */
export function partsCorrection(report: number, ledger: Ledger, { employees }: Pick<Sources, "employees">): Correction {
  const published = ledger.from(`rvb-${report}`)[0]!.published, then = knownBy(ledger, published), pay = payOf(2003);
  const years = range(Math.max(FIRST_SPLIT, report - YEARS_BACK), report - 1);
  const yearly = years.map((year) => loopYear(year, then, published, (y) => counted(employees, pay, y), report >= FIRST_ONE_PAY));
  const parts = Object.fromEntries(LOOP_PARTS.map((name) => [name, mean(yearly.map((row) => row[name]))])) as Record<LoopPart, number>;
  const apart: readonly LoopPart[] = ["benefits", "others"], east: readonly LoopPart[] = report >= FIRST_ONE_PAY ? ["east"] : [];
  const without = (left: readonly LoopPart[]) => new Set(LOOP_PARTS.filter((name) => !left.includes(name)));
  const inside = without([...east, ...(report >= FIRST_APART ? apart : [])]);
  const together = (taken: ReadonlySet<LoopPart>) => Math.exp(sum(LOOP_PARTS.map((name) => (taken.has(name) ? parts[name] : 0)))) - 1;
  return {
    report, published, years, parts, inside, tooFast: together(inside), workOnly: together(without([...east, ...apart])),
    revisedOnly: ["structure", "smallJobs", "benefits", "others"],
  };
}

/** One closed year in the loop's own terms, with what was known on a day. Without what laws moved: the loop has their amounts as items of their own. */
export function loopYear(year: number, ledger: Ledger, day: string, index: ByYear, onePay = false): Readonly<Record<LoopPart, number>> {
  const law = lawKnownOn(day, { withBills: true }), known = (name: string, y: number, look: { doc?: string; variant?: string } = {}) =>
    ledger.known(name, y, { place: "DE", world: day, ...look })?.value;
  /** Reports print rounded amounts for children, in the year itself. Before 2005 only today's list has them. */
  const childrenPaid = (y: number) => (y < 2005 ? part.children(y) : known("income_children", y, { doc: `rvb-${y}`, variant: "pay-middle/work-middle" }))!;
  const lost = law.contributionsLost(year), rate = growth((y) => known("contribution_rate", y), year)!;
  const all = growthOfPaid((y) => known("income_contributions", y)! - childrenPaid(y), year, lost, law)! - rate;
  const withBenefits = growthOfPaid(withUnemployed, year, lost, law)! - rate, work = growthOfPaid(part.compulsory, year, 0, law)! - rate;
  const insured = year < 2005 ? undefined : insuredPayGrowth(ledger, day, year);
  // Without insured pay before 2005 the growth of average pay stands in, as in the correction in use.
  const pay = insured?.all ?? growth((y) => known("pay_per_employee", y), year)!, west = insured?.west ?? pay;
  const own = growth(heads, year)!, small = growth(smallJobsAdd, year) ?? 0, structured = growth(index, year)! - own;
  return {
    structure: structured,
    east: onePay ? 0 : west - pay,
    smallJobs: -small,
    benefits: work - withBenefits,
    others: withBenefits - all,
    unexplained: own + pay + small - work,
  };
}
