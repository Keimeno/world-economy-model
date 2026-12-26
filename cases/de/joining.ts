// Who would join the German pension insurance if new civil servants or new self-employed people had to: how many of each age, and what they earn. All from
// data/facts/de-coverage/; how fast the old ones make room for new ones is blocks/work/joining.ts.
import { bySex, GROUPS, midYear, total, type BySex } from "../../blocks/work/history.ts";
import { payingIn } from "../../blocks/work/joining.ts";
import type { Range } from "../../packages/runner/index.ts";
import type { KnownPensionLaw } from "../../rules/de/pension/law.ts";
import { reached } from "../../blocks/pensioners/points.ts";
import { table } from "./facts.ts";
import type { PensionSetting } from "./levers/types.ts";
import { count, germanHistory } from "./work.ts";

type Sex = "men" | "women";
/** Newest year in which both groups are known by age, and the year of their pay. */
const COUNTED = 2025, PAID = 2024;
const AGES = 101;

const rows = new Map(table("de-coverage/figures/coverage.csv").map((r) => [[r.doc, r.figure, r.variant, r.about].join(), Number(r.value)]));
function figure(doc: string, name: string, variant: string, about: string): number {
  const found = rows.get([doc, name, variant, about].join());
  if (found === undefined) throw new Error(`coverage.csv: no ${name} for ${variant} in ${about} (${doc})`);
  return found;
}

const people = bySex((sex) => midYear(germanHistory.people.get(COUNTED)![sex]));
const DAY = `${COUNTED}-06-30`;
/** Final average pay of all insured, euros a year. */
const averagePay = (year: number): number => count("btd-21-8020", "average_pay", year, "both", "all");

/** Civil servants and judges as a share of all people. Soldiers are counted by groups of ages only, so they are taken off each age of a group alike. */
const civilServants: BySex<Float64Array> = (() => {
  const groups = [[0, 24, "under-25"], [25, 34, "25-34"], [35, 44, "35-44"], [45, 54, "45-54"], [55, 59, "55-59"], [60, AGES, "60+"]] as const;
  const of = (kind: string, group: string) => figure("public-service-web-2025", "civil_servants", `${group}/both/${kind}`, DAY);
  const withoutSoldiers = (age: number) => {
    const group = groups.find(([, to]) => age <= to)![2], civil = of("civil-servants-and-judges", group);
    return civil / (civil + of("soldiers", group));
  };
  return bySex((sex) => Float64Array.from({ length: AGES }, (_, age) => {
    const n = rows.get(["public-service-2025", "civil_servants", `${age}/${sex}/all`, DAY].join()) ?? 0;
    return (n * withoutSoldiers(age)) / people[sex][age]!;
  }));
})();

/** By groups of five ages. Past the last group hardly anybody would pay in, because the regular age ends the duty. */
const selfEmployed: BySex<Float64Array> = bySex((sex) => {
  const share = new Map<number, number>(GROUPS.filter((from) => from >= 20).map((from) =>
    [from, figure("eurostat-lfs", "self_employed", `${from}-${from + 4}/${sex}/all`, String(COUNTED)) / total(people[sex], from, from + 5)]));
  return Float64Array.from({ length: AGES }, (_, age) => share.get(Math.floor(age / 5) * 5) ?? 0);
});

/** Pay of civil servants against the average of all insured. */
const civilPay = bySex((sex) =>
  (12 * figure(`public-service-${PAID}`, "public_pay_month", `all/${sex}/civil-servants`, `${PAID}-06-30`)) / averagePay(PAID));

/** People aged 20 to 64 who start self-employment in a year as a share of those in it, less what the ages show anyway. */
function replacedAtMost(): number {
  const all = (year: number) => figure("eurostat-lfs", "self_employed", "15-64/both/all", String(year));
  const old = figure("bmas-643", "self_employed_entry_share", "65+/both/all", "2022");
  const starts = figure("bmas-643", "self_employed_entries", "all/both/all", "2022") * (1 - old);
  const grown = (["men", "women"] as const).reduce((sum, sex) => sum + selfEmployed[sex].reduce((n, share, age) =>
    (age === 0 || age > 64 ? n : n + Math.max(0, share - selfEmployed[sex][age - 1]!) * people[sex][age]!), 0), 0);
  return starts / all(2022) - grown / all(COUNTED);
}

/** What a self-employed person would pay on, against average pay: on the income itself up to the ceiling, or never on more than the average. */
function selfEmployedPay(): { readonly onAll: number; readonly atMostAverage: number } {
  const average = averagePay(2023), bands = [...rows].flatMap(([key, share]) => {
    const [, , from, to] = /^(diw-2026),self_employed_income_share,all\/both\/(\d+)[-+](\d*),2023$/.exec(key) ?? [];
    return from === undefined ? [] : [{ share, income: to ? (Number(from) + Number(to)) / 2 / average : CEILING }];
  });
  const all = bands.reduce((sum, { share }) => sum + share, 0);
  const mean = (most: number) => bands.reduce((sum, { share, income }) => sum + share * Math.min(income, most), 0) / all;
  return { onAll: mean(CEILING), atMostAverage: mean(1) };
}
/** The contribution ceiling is about twice the average pay (section 159 SGB VI). */
const CEILING = 2;

export type SelfEmployedChances = { readonly replaced: number; readonly joins: number; readonly pay: number };

/** What is uncertain about new self-employed people. Only questions that let them join ask for it. */
export function joiningInputs() {
  const replaced = replacedAtMost(), pay = selfEmployedPay();
  const uncovered = figure("btd-21-6666", "self_employed_not_insured", "all/both/main-job", "2021");
  const notInsured = 1 - figure("bmas-643", "self_employed_insured_share", "15-64/both/all", "2021");
  const shares = [uncovered / figure("eurostat-lfs", "self_employed", "all/both/all", "2021"), notInsured].toSorted((a, b) => a - b);
  const range = (low: number, middle: number, high: number): Range => ({ low, middle, high, min: 0 });
  return {
    selfEmployedReplaced: {
      input: range(0, replaced / 2, replaced), about: "how fast new self-employed people take the place of old ones",
      origin: `data/facts/de-coverage. High: people under 65 who started in 2022 against all, less what the ages show, ${(100 * replaced).toFixed(1)}% a year. `
        + "Many of them stop soon, so the middle is half of it and the low end none: both are our assumption",
    },
    selfEmployedJoin: {
      input: { ...range(shares[0]!, (shares[0]! + shares[1]!) / 2, shares[1]!), max: 1 }, about: "share of the new self-employed without a scheme of their own",
      origin: "data/facts/de-coverage, 2021: 2.15 million of all by main job (government), or all but those insured aged 15 to 64 (study for the ministry)",
    },
    selfEmployedPay: {
      input: range(pay.atMostAverage, 1, pay.onAll), about: "pay on which the self-employed pay contributions",
      origin: "Draft of 27 November 2026, page 114: a standard contribution on about average pay, or on the real income. Low: whoever earns more takes the "
        + "standard one; middle: all take it; high: all pay on their income up to the ceiling (incomes of 2023, data/facts/de-coverage)",
    },
  } as const;
}

/** Points that one living person of an age earns in a year as a new member: share of people who pay in, times their pay. Undefined if nobody has to join. */
export function joinedBy(
  { covers: { civilServants: civil, selfEmployed: own, newSince } }: PensionSetting, law: KnownPensionLaw, chances: () => SelfEmployedChances,
): { readonly points: (sex: Sex, age: number, year: number) => number; readonly civilServants: (sex: Sex, age: number, year: number) => number } | undefined {
  if (!civil && !own) return undefined;
  /** Nobody has to pay past the regular age. */
  const young = (age: number, year: number) => 1 - reached(age, law.retirementAge(year - age));
  const none = () => 0, uncertain = own && chances();
  const ofCivil = civil ? payingIn({
    inWork: civilServants, startedFrom: civil.from, paysFrom: civil.from, ...ending(civil.to), replaced: 0, joins: civil.share ?? 1,
  }) : none;
  const ofOwn = own && uncertain ? payingIn({
    inWork: selfEmployed, startedFrom: Math.min(own.from, newSince ?? own.from), paysFrom: own.from, ...ending(own.to), replaced: uncertain.replaced,
    joins: uncertain.joins * (own.share ?? 1),
  }) : none;
  const civilPoints = (sex: Sex, age: number, year: number) => ofCivil(sex, age, year) * civilPay[sex] * young(age, year);
  const ownPoints = (sex: Sex, age: number, year: number) => ofOwn(sex, age, year) * (uncertain?.pay ?? 0) * young(age, year);
  return { civilServants: civilPoints, points: (sex, age, year) => civilPoints(sex, age, year) + ownPoints(sex, age, year) };
}
const ending = (to: number | undefined) => (to === undefined ? {} : { paysTo: to });
