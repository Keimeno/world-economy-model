// Learns the profile (who gets how many points) from the figures known at the end of a year. From 2012 on there are tables of all pensions by single age.
// Before that only yearly totals are at hand, so points per person are the same at all ages, apart from the growth from one birth year to the next.
import { bySex, OLDEST, sum, type Ages, type BySex } from "../../blocks/people/history.ts";
import type { People } from "../../blocks/people/types.ts";
import { reached, startAges, startedShare, yearAverage, type Profile, type StartRules, type Starts } from "../../blocks/pensioners/points.ts";
import type { Facts, Kind, Sex, StockRow } from "./pensioner-tables.ts";

export const SETTINGS = {
  /** Growth and trends are learned from this many years, or from the nearest longer stretch in the series. */
  years: 10,
  /** So much of the past growth of points from one birth year to the next goes on. */
  growthKept: 0.5,
  /** So much of the past trend of disability and survivors' pensions at the same age goes on. */
  trendKept: 0.5,
};
export type Settings = typeof SETTINGS;

/** By the year in which they turn 68 everybody has reached the regular age. */
const FULL = 68;
const DISABLED = { from: 50, to: 64 }, OLD = 65;

/** `past`: the people of at least the last eleven years, up to 1 January after `knownUntil` (that one may be a forecast). */
export function learn(facts: Facts, past: People, knownUntil: number, law: StartRules, settings: Settings = SETTINGS): Profile {
  const table = Math.max(...facts.stock.map((row) => row.year).filter((year) => year <= knownUntil));
  return Number.isFinite(table) ? fromTable(facts, past, table, knownUntil, law, settings) : fromTotals(facts, past, knownUntil, law, settings);
}

function fromTable(facts: Facts, past: People, year: number, knownUntil: number, law: StartRules, settings: Settings): Profile {
  const rows = facts.stock.filter((row) => row.year === year), persons = yearAverage(past, year);
  const perPerson = (kind: Kind) => bySex((sex) => pointsByAge(facts, rows, kind, sex).map((points, age) => points / Math.max(1, persons[sex][age]!)));
  const disability = perPerson("disability"), widowed = perPerson("widowed"), oldNow = perPerson("old");
  const old = bySex((sex) => {
    const from = year - OLDEST, byBirthYear = Array.from({ length: OLDEST - FULL + 1 }, (_, i) => oldNow[sex][OLDEST - i]!);
    const growth = settings.growthKept * slope(byBirthYear.slice(-settings.years).map(Math.log));
    const last = byBirthYear.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const seen = [62, 63, 64, 65, 66, 67].map((age) => {
      const full = last * (1 + growth) ** (FULL + 1 - age);
      return { age, ages: startAges(sex, year - age, law), share: oldNow[sex][age]! / full };
    });
    return { from, byBirthYear, growth, starts: fitStarts(seen) };
  });
  const profile = { year, old, disability: withLateAges(disability, year, law), widowed };
  return { ...profile, trend: trends(facts, past, profile, knownUntil, settings) };
}

/** Disability pensions after 64 are cut short by the regular age. What they would be without it is the rate at 63 and 64. */
function withLateAges(disability: BySex<Ages>, year: number, law: StartRules): BySex<Ages> {
  return bySex((sex) => disability[sex].map((rate, age) => {
    if (age > 67) return 0;
    return age < OLD || reached(age, law.retirementAge(year - age)) === 0 ? rate : (disability[sex][63]! + disability[sex][64]!) / 2;
  }));
}

function fromTotals(facts: Facts, past: People, year: number, law: StartRules, settings: Settings): Profile {
  const persons = yearAverage(past, year), now = totals(facts, year)!, before = earlier(facts, year, settings.years);
  const then = yearAverage(past, before.year);
  const flat = (from: number, to: number, points: number, people: Ages) =>
    people.map((_, age) => (age >= from && age <= to ? points / sum(people, from, to + 1) : 0));
  // The regular age ends disability pensions, so the rate goes on until 67, the highest it can be.
  const disability = bySex((sex) => flat(DISABLED.from, DISABLED.to, now.disability[sex], persons[sex])
    .map((rate, age, all) => (age >= OLD && age < FULL ? all[DISABLED.to]! : rate)));
  const widowed = bySex((sex) => flat(OLD, OLDEST, now.widowed[sex], persons[sex]));
  const old = bySex((sex) => {
    const perPerson = now.old[sex] / sum(persons[sex], OLD), perPersonThen = before.points.old[sex] / sum(then[sex], OLD);
    const growth = settings.growthKept * ((perPerson / perPersonThen) ** (1 / (year - before.year)) - 1);
    const starts = startsOfNewPensions(facts, sex, year, disability[sex][60]! / perPerson), from = year - OLDEST;
    const shape = Array.from({ length: OLDEST - OLD + 1 }, (_, i) => (1 + growth) ** i);
    // Set so that the points of this year come out.
    const made = persons[sex].reduce((all, n, age) => {
      const points = age >= OLD ? shape[OLDEST - age]! : shape.at(-1)! * (1 + growth) ** (OLD - age);
      return all + n * points * startedShare(starts, age, startAges(sex, year - age, law));
    }, 0);
    return { from, byBirthYear: shape.map((s) => (s * now.old[sex]) / made), growth, starts };
  });
  const profile = { year, old, disability, widowed };
  return { ...profile, trend: trends(facts, past, profile, year, settings) };
}

/** Points of one kind by age, in points a month. West and East had their own pension values until 2023. */
function pointsByAge(facts: Facts, rows: readonly StockRow[], kind: Kind, sex: Sex): Ages {
  const out = new Float64Array(OLDEST + 1);
  for (const row of rows) if (row.sex === sex) out[row.age]! += row[kind].euros / facts.pensionValue(row.year, row.place);
  return out;
}

type Totals = Readonly<Record<Kind, BySex<number>>>;

/** Points by kind and sex from yearly spending. The books give spending for both sexes together, number and average amount share it out. */
function totals(facts: Facts, year: number): Totals | undefined {
  const value = facts.pensionValue(year, "DE") * 12, series = facts.series;
  const split = (kind: string, men: string, women: string, menSex: string, womenSex: string) => {
    const read = (who: string, sex: string, y: number) => [series(`stock_${who}`, sex, y), series(`stock_amount_${who}`, sex, y)];
    const shared = facts.near(year, (y) => [...read(men, menSex, y), ...read(women, womenSex, y)]);
    const spending = series(`spending_${kind}`, "all", year);
    if (!shared || spending === undefined) return undefined;
    const [n, amount, others, theirs] = shared as [number, number, number, number];
    const share = (n * amount) / (n * amount + others * theirs), all = (spending * 1e6) / value;
    return { men: all * share, women: all * (1 - share) };
  };
  const old = split("old", "old", "old", "men", "women"), disability = split("disability", "disability", "disability", "men", "women");
  const widowed = split("widowed", "widowers", "widows", "all", "all");
  return old && disability && widowed && { old, disability, widowed };
}

function earlier(facts: Facts, year: number, years: number): { readonly year: number; readonly points: Totals } {
  // The average pension value of 1992 would need that of 1991. The books skip years before 2005, so the nearest shorter stretch may have to do.
  const known = Array.from({ length: year - 1993 }, (_, i) => 1993 + i).filter((y) => facts.series("stock_old", "men", y) !== undefined);
  const then = known.findLast((y) => y <= year - years) ?? known[0], points = then && totals(facts, then);
  if (!points) throw new Error(`no totals about ${years} years before ${year}`);
  return { year: then, points };
}

/** New pensions by age at the start. `disabled` is the share of a birth year's old-age points that were disability pensions before. */
function startsOfNewPensions(facts: Facts, sex: Sex, year: number, disabled: number): Starts {
  const share = (figure: string) => facts.near(year, (y) => [facts.series(figure, sex, y)])![0]!, rest = 1 - disabled;
  const early = share("new_start_60"), between = ["61", "62", "63", "64"].reduce((all, age) => all + share(`new_start_${age}`), 0);
  return { early: rest * early, between: rest * between, after45Years: 0, regular: disabled + rest * (1 - early - between) };
}

type Seen = { readonly age: number; readonly ages: ReturnType<typeof startAges>; readonly share: number };

/** The four shares that come closest to what is paid at 62 to 67, tried in steps of 2%. Of equally good ones it takes the fewest starts after 45 years: in 2014
 * and 2015 both early kinds began at 63, and those who were there already had not waited for the new rule. */
export function fitStarts(seen: readonly Seen[]): Starts {
  const STEPS = 50;
  // The share is a weighted sum of the four kinds, so each kind is worked out once.
  const kinds = (["early", "between", "after45Years", "regular"] as const).map((kind) =>
    seen.map(({ age, ages }) => startedShare({ early: 0, between: 0, after45Years: 0, regular: 0, [kind]: 1 }, age, ages)));
  let best = { early: 0, between: 0, after45Years: 0, regular: 1 }, least = Infinity;
  for (let a = 0; a <= STEPS; a += 1) for (let e = 0; e <= STEPS - a; e += 1) for (let b = 0; b <= STEPS - a - e; b += 1) {
    const shares = [e, b, a, STEPS - e - b - a].map((n) => n / STEPS);
    const miss = seen.reduce((all, { share }, i) => all + (shares.reduce((s, part, k) => s + part * kinds[k]![i]!, 0) - share) ** 2, 0);
    if (miss < least - 1e-12) [best, least] = [{ early: shares[0]!, between: shares[1]!, after45Years: shares[2]!, regular: shares[3]! }, miss];
  }
  return best;
}

/** Yearly change in the number of disability and survivors' pensions against what the profile's rates by age give for the people of an earlier year. */
function trends(facts: Facts, past: People, profile: Omit<Profile, "trend">, knownUntil: number, settings: Settings): Profile["trend"] {
  const of = (kind: "disability" | "widowed") => bySex((sex) => {
    const { from, to, count } = facts.stretch(kind, sex, knownUntil, settings.years);
    const counts = (age: number) => kind === "widowed" || age < OLD;
    const relative = (year: number) =>
      count(year) / yearAverage(past, year)[sex].reduce((all, n, age) => all + (counts(age) ? n * profile[kind][sex][age]! : 0), 0);
    return settings.trendKept * ((relative(to) / relative(from)) ** (1 / (to - from)) - 1);
  });
  return { disability: of("disability"), widowed: of("widowed") };
}

/** Yearly rise of a straight line through the values. */
function slope(values: readonly number[]): number {
  const middle = (values.length - 1) / 2, mean = values.reduce((a, b) => a + b, 0) / values.length;
  const across = values.reduce((all, v, i) => all + (i - middle) * (v - mean), 0);
  return across / values.reduce((all, _, i) => all + (i - middle) ** 2, 0);
}
