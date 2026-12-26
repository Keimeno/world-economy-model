// Option of the block: whoever works longer retires later. Off by default; points() without it is the tested method (README.md).
//
// Two things move the start of pensions here. A later age in the law moves a part of the people it concerns to a later start; the rest starts as before with a
// larger deduction. And people at work beyond the usual pattern have not started yet, apart from those who draw a pension while they work. Who starts later
// has a smaller deduction or a supplement for good, and has earned more points.
import { reached, startAges, startedShare, type Paid, type Profile, type StartRules, type Starts } from "./points.ts";

type Sex = "men" | "women";

export type Later = {
  /** The law under which the profile was seen, and the one of this run. */
  readonly usual: StartRules;
  readonly law: StartRules;
  /** Share of a later age that turns into longer work. */
  readonly worksOn: number;
  /** Share of the people who work longer and draw their pension all the same, before the regular age and after it. */
  readonly drawsAtWork: { readonly before: number; readonly after: number };
  /** What a month before the regular age takes off, and what a month after it adds. */
  readonly perMonth: { readonly early: number; readonly late: number };
  /** A new deduction for each month before the regular age, by birth year. Left out: the one under which the profile was seen. */
  readonly earlyNow?: (born: number) => number;
  /** More (or fewer) people at work than usual, as a share of all people of this age, on top of what a later age in the law explains. */
  readonly moreWork: (sex: Sex, age: number, year: number) => number;
  /**
   * Old-age points of one person of a birth year in a year, once everybody who gets a pension has one: those of the profile, and what longer work so far
   * has added to them.
   */
  readonly pointsPerPerson: (sex: Sex, born: number, year: number) => number;
};

/** The kinds of start, together 1. Of those at the regular age some were on a disability pension: they cannot choose. */
type Groups = Omit<Starts, "regular"> & { readonly regular: number; readonly disabled: number };

/** The last age before the regular one at which disability pensions are not cut short by it yet. */
const DISABLED_AT = 64;

function groupsOf(profile: Profile, sex: Sex): Groups {
  const { early, between, after45Years, regular } = profile.old[sex].starts;
  const disabled = Math.min(regular, profile.disability[sex][DISABLED_AT]! / profile.old[sex].byBirthYear.at(-1)!);
  return { early, between, after45Years, regular: regular - disabled, disabled };
}

/** Months by which a law moves the regular age and the age after 45 years for a birth year. */
function shiftOf(sex: Sex, born: number, { usual, law }: Pick<Later, "usual" | "law">) {
  const before = startAges(sex, born, usual), now = startAges(sex, born, law);
  return { before, now, regular: now.regular - before.regular, after45Years: now.after45Years - before.after45Years };
}

/** Average wait of people who start evenly over `span` months, if the first `blocked` of them are closed. */
const waitOfAll = (blocked: number, span: number): number => (span > 0 ? Math.min(blocked, blocked ** 2 / (2 * span)) : blocked);

/** Months that people of a birth year work longer because of the law, on average over all who leave work for an old-age pension. */
export function longerWork(profile: Profile, option: Pick<Later, "usual" | "law" | "worksOn">, sex: Sex, born: number): number {
  const { early, between, after45Years, disabled } = groupsOf(profile, sex), shift = shiftOf(sex, born, option), { before, now } = shift;
  const blocked = Math.max(0, now.earliest - before.earliest - shift.regular);
  const all = (1 - disabled - after45Years) * shift.regular + after45Years * shift.after45Years
    + early * blocked + between * waitOfAll(blocked, before.regular - before.earliest);
  return (option.worksOn * all) / (1 - disabled);
}

export function laterStarts(profile: Profile, option: Later): Paid {
  const bySex = { men: ofSex(profile, option, "men"), women: ofSex(profile, option, "women") };
  return (sex, age, year) => bySex[sex](age, year);
}

const only = (kind: keyof Starts): Starts => ({ early: 0, between: 0, after45Years: 0, regular: 0, [kind]: 1 });
const BETWEEN = only("between");

function ofSex(profile: Profile, option: Later, sex: Sex): (age: number, year: number) => ReturnType<Paid> {
  const { usual, law, worksOn, drawsAtWork, perMonth, moreWork, pointsPerPerson, earlyNow = () => perMonth.early } = option, { starts } = profile.old[sex];
  const groups = groupsOf(profile, sex);
  /** Of a later age this much ends up as a later start: people who work on and do not draw a pension already. */
  const moves = worksOn * (1 - drawsAtWork.before);
  const factorAt = (early: number) => (monthsEarly: number) => (monthsEarly > 0 ? 1 - early * monthsEarly : 1 - perMonth.late * monthsEarly);
  const usually = factorAt(perMonth.early);

  /** Share of a birth year's points that is paid at an age if nobody works more or less than usual under this law. */
  const started = (born: number, age: number): number => {
    const { before, now, regular: s, after45Years: s45 } = shiftOf(sex, born, option);
    if (s === 0 && s45 === 0 && now.earliest === before.earliest && earlyNow(born) === perMonth.early) return startedShare(starts, age, before);
    const factor = factorAt(earlyNow(born));
    /** Those who start when they always did, with a deduction for the new distance, and those who start later at the old distance. */
    const both = (start: number, months: number, shift: number, share: (from: number) => number) => {
      const stay = Math.max(start, now.earliest), move = Math.max(start + shift, now.earliest), old = usually(months);
      const paid = (from: number) => (share(from) * factor(months + s - (from - start))) / old;
      return moves * paid(move) + (1 - moves) * paid(stay);
    };
    const at = (from: number) => reached(age, from), distance = before.regular - before.earliest;
    const early = both(before.earliest, distance, s, at);
    /** Spread evenly. Whoever would start before the new earliest age waits for it, the others do not. */
    const spread = (shift: number) => {
      const from = before.earliest + shift, share = startedShare(BETWEEN, age, { ...before, earliest: from, regular: from + distance });
      const monthsEarly = distance / 2 + s - shift - waitOfAll(Math.max(0, now.earliest - from), distance);
      return (Math.min(share, at(now.earliest)) * factor(monthsEarly)) / usually(distance / 2);
    };
    const between = moves * spread(s) + (1 - moves) * spread(0);
    const regular = both(before.regular, 0, s, at);
    // A full pension after 45 years stays full as long as its own age stays.
    const stays45 = s45 > 0 ? factor(now.regular - before.after45Years) : 1;
    const after45Years = moves * at(now.after45Years) + (1 - moves) * at(before.after45Years) * stays45;
    return groups.early * early + groups.between * between + groups.after45Years * after45Years + groups.regular * regular + groups.disabled * at(now.regular);
  };

  /** Share of a birth year that has not started at an age because it works beyond the usual pattern; below zero if it has started earlier. */
  const waits = (born: number, age: number, share: number): number => {
    const more = moreWork(sex, age, born + age);
    if (more === 0) return 0;
    const allowed = reached(age, startAges(sex, born, law).earliest), old = reached(age, law.retirementAge(born));
    const draws = drawsAtWork.before * (1 - old) + drawsAtWork.after * old;
    return Math.min(share, Math.max(share - allowed, (1 - draws) * more * allowed));
  };

  /** By birth year and age: the share paid, and what later starts so far have added to the pension for good. */
  const lives = new Map<number, { readonly share: Float64Array; readonly added: Float64Array }>();
  const lifeOf = (born: number) => {
    const known = lives.get(born);
    if (known) return known;
    const share = new Float64Array(profile.disability[sex].length), added = new Float64Array(share.length);
    const { regular, earliest } = startAges(sex, born, law), first = Math.floor(Math.min(earliest, startAges(sex, born, usual).earliest) / 12) - 1;
    let sum = 0, planned = 0;
    for (let age = first; age < share.length; age += 1) {
      // Once everybody has started nothing changes any more.
      if (!(age > first && reached(age - 1, regular) === 1 && reached(age - 1, usual.retirementAge(born)) === 1)) planned = started(born, age);
      const waiting = waits(born, age, planned), old = reached(age, regular);
      share[age] = planned - waiting;
      added[age] = sum;
      // After 45 years there is no deduction that waiting could make smaller.
      sum += waiting * 12 * (earlyNow(born) * (1 - groups.after45Years) * (1 - old) + perMonth.late * old);
    }
    const life = { share, added };
    lives.set(born, life);
    return life;
  };

  const disability = profile.disability[sex], lastAge = disability.findLastIndex((rate) => rate > 0);
  return (age, year) => {
    const born = year - age, { share, added } = lifeOf(born);
    // A higher regular age keeps people on a disability pension for longer than anybody was so far.
    const rate = age > lastAge && age * 12 < law.retirementAge(born) + 12 ? disability[lastAge]! : disability[age]!;
    const disabled = rate * (1 + profile.trend.disability[sex]) ** (year - profile.year) * (1 - reached(age, law.retirementAge(born)));
    return { old: pointsPerPerson(sex, born, year) * share[age]! * (1 + added[age]!), disabled };
  };
}
