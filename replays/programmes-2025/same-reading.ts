// Is a miss in the reading or in the calculator? The institutes' own printed assumptions go into our calculator, and the result stands next to their number.
// Worked out after the comparison (compare.ts). It changes no mark.   node replays/programmes-2025/same-reading.ts      prints the table of RESULT.md
import { readFileSync } from "node:fs";
import { moneyBase, PARTIES, type Base, type Party } from "../../cases/de/programmes.ts";
import { taxMoney, type LawChange } from "../../cases/de/tax-money.ts";
import { readTable } from "../../packages/questions/index.ts";
import { taxLaw } from "../../rules/de/tax/law.ts";
import { cornersOf, incomeTax, tariffFrom } from "../../rules/de/tax/tariff.ts";

type Case = {
  readonly party: Party; readonly institute: string; readonly variant: string; readonly what: string; readonly printed: number; readonly law: 2024 | 2025;
  readonly changes: readonly LawChange[];
};
export type Same = Case & { readonly ours: number };

const read = (file: string) => readTable(readFileSync(new URL(`../../data/facts/programmes-2025/${file}`, import.meta.url), "utf8"));
const READINGS = read("readings.csv"), CHART = read("chart-read.csv"), PRINTED = read("institutes.csv");
const LEVERS = ["basic_allowance", "second_zone_from", "second_zone_rate", "top_rate_from", "top_rate", "highest_rate_from", "highest_rate", "solidarity_rate",
  "child_tax_allowance", "child_benefit_each_child", "single_parent_tax_relief", "work_expenses"];
const law = taxLaw(2025), today = cornersOf(law);

/** One straight line from the first euro to the top rate, with the institute's own corners. */
function straightRate(at: ReadonlyMap<string, number>): number {
  const from = at.get("basic_allowance") ?? today.basicAllowance, to = at.get("top_rate_from") ?? today.topRateFrom;
  const top = at.get("top_rate") ?? today.topRate;
  return today.entryRate + ((top - today.entryRate) * (today.secondZoneFrom - from)) / (to - from);
}

/** What IW prints about the curve, the surcharge, children and work expenses of one party. */
function iwReading(party: Party, variant: string): LawChange[] {
  const mine = READINGS.filter((row) => row.institute === "iw" && row.party === party && LEVERS.includes(row.lever!));
  const rows = mine.filter((row) => row.variant === "" || row.variant === variant);
  const at = new Map(rows.filter(({ value }) => value !== "" && value !== "none").map(({ lever, value }) => [lever!, Number(value)]));
  const isNone = (lever: string) => rows.some((row) => row.lever === lever && row.value === "none");
  if (isNone("child_tax_allowance")) at.set("child_tax_allowance", 0);
  if (isNone("second_zone_from")) at.set("second_zone_rate", straightRate(at));
  // Built into the curve: the surcharge as a rule of its own ends.
  if (party === "gruene") at.set("solidarity_rate", 0);
  return [...at].map(([lever, to]) => ({ lever, to }));
}
const chart = (party: Party, variant = "") =>
  Number(CHART.find((row) => row.institute === "iw" && row.party === party && row.variant === variant)!.change_read);
const printed = (institute: string, party: Party, part: string) =>
  Number(PRINTED.find((row) => row.institute === institute && row.party === party && row.part === part)!.change);

/** DIW on the SPD: 1,446 euros more at two corners. The top rate begins where the surcharge begins, as ZEW says of the same scenario (zew-2025, page 6). */
function diwOnSpd(): LawChange[] {
  const RISE = 1446, FREE_INCOME = 77200, basicAllowance = today.basicAllowance + RISE, secondZoneFrom = today.secondZoneFrom + RISE;
  const corners = { ...today, basicAllowance, secondZoneFrom, topRateFrom: FREE_INCOME, topRate: 0.45, highestRateFrom: 210_000, highestRate: 0.47 };
  return [
    { lever: "basic_allowance", to: basicAllowance }, { lever: "second_zone_from", to: secondZoneFrom },
    { lever: "top_rate_from", to: FREE_INCOME }, { lever: "top_rate", to: corners.topRate },
    { lever: "highest_rate_from", to: corners.highestRateFrom }, { lever: "highest_rate", to: corners.highestRate },
    { lever: "solidarity_free_tax", to: incomeTax(tariffFrom(corners), FREE_INCOME, false) },
  ];
}
const allowance = (to: number): LawChange[] => [{ lever: "basic_allowance", to }];
const iw = (party: Party, variant = ""): Case => ({ party, institute: "IW", variant, what: "income tax, surcharge on it, children",
  printed: chart(party, variant), law: 2025, changes: iwReading(party, variant) });
const diw = (party: Party, changes: readonly LawChange[], part = "income tax curve"): Case =>
  ({ party, institute: "DIW", variant: "", what: part, printed: printed("diw", party, part), law: 2025, changes });
/** Printed on page 7 of the study, a rise on top of the amount of 2024 (data/facts/zew-2025/assumptions.csv). */
const ZEW_ON_CDU_CSU: readonly LawChange[] = [
  { lever: "basic_allowance", to: 11_884 }, { lever: "second_zone_rate", to: 0.21 }, { lever: "top_rate_from", to: 80_000 },
  { lever: "highest_rate_from", to: 295_328 }, { lever: "solidarity_rate", to: 0 }, { lever: "child_benefit_each_child", to: 260 },
  { lever: "child_tax_allowance", to: 11_000 }, { lever: "single_parent_tax_relief", to: 4500 },
];

export const cases = (): Case[] => [
  diw("afd", allowance(15_000)),
  iw("bsw", "I"), iw("bsw", "II"),
  diw("cdu-csu", [{ lever: "second_zone_rate", to: 0.2 }, { lever: "top_rate_from", to: 80_000 }]), iw("cdu-csu"),
  { party: "cdu-csu", institute: "ZEW", variant: "", what: "total", printed: printed("zew", "cdu-csu", "total"), law: 2024, changes: ZEW_ON_CDU_CSU },
  iw("fdp"),
  diw("gruene", allowance(13_296)), iw("gruene"),
  diw("spd", diwOnSpd(), "income tax curve and solidarity surcharge"), iw("spd"),
];

/** All these numbers of the institutes hold the surcharge on the income tax of persons only, so ours leaves out the rest of it. */
export function sameReading(): Same[] {
  const bases = new Map<number, Base>([2024, 2025].map((year) => [year, moneyBase(year)]));
  return cases().map((one) => ({ ...one, ours: personsOnly(one, bases.get(one.law)!) }));
}
function personsOnly({ changes }: Case, base: Base): number {
  const { parts, total } = taxMoney(changes, base), others = parts.find(({ part }) => part === "surcharge on companies and capital income")?.total ?? 0;
  return (total - others) / 1000;
}

// --- Do the two reasons that we name for the misses at the top explain them? ---

/**
 * The first reason: incomes at the top have grown more slowly than pay since 2022. With what lies above today's start of the top rate this much smaller,
 * persons pay the 7.8 billion euros of surcharge in 2025 that the finance ministry counts (bmf-2026, page 66), and not the 9.1 of our calculator.
 */
export const SMALLER_TOP = 0.855;
function withSmallerTop({ law: year, people }: Base): Base {
  const cut = <G extends { readonly couple: boolean; readonly points: readonly { readonly income: number; readonly count: number }[] }>(group: G): G => {
    const persons = group.couple ? 2 : 1, from = persons * today.topRateFrom;
    return { ...group, points: group.points.map(({ income, count }) => ({ count, income: income > from ? from + (income - from) * SMALLER_TOP : income })) };
  };
  return { law: year, people: { ...people, families: people.families.map(cut), deducting: people.deducting.map(cut) } };
}
export type Reason = Same & { readonly smallerTop: number };
/** The cases of 2025 in which a rate at the top rises. */
export function reasons(): Reason[] {
  const risesAtTop = (one: Case) => one.changes.some(({ lever, to }) => lever === "top_rate" && Number(to) > today.topRate);
  const cut = withSmallerTop(moneyBase(2025));
  return sameReading().filter(risesAtTop).map((one) => ({ ...one, smallerTop: personsOnly(one, cut) }));
}
/** What persons pay in surcharge, billion euros, before and after the cut. */
export function surchargeOfPersons(): readonly [number, number] {
  const base = moneyBase(2025), ends = [{ lever: "solidarity_rate", to: 0 }];
  const of = (which: Base) => -taxMoney(ends, which).parts.find(({ part }) => part === "surcharge")!.total / 1000;
  return [of(base), of(withSmallerTop(base))];
}

const signed = (billions: number): string => `${billions > 0 ? "+" : ""}${billions.toFixed(1)}`;
export function sameTable(rows = sameReading()): string {
  const head = ["Programme", "Assumptions of", "What", "The institute, billion euros a year", "Our calculator with the same assumptions", "Difference"];
  const cells = rows.map(({ party, institute, variant, what, law: year, printed: theirs, ours }) => [
    PARTIES[party], institute + (variant ? `, reading ${variant}` : ""), year === 2025 ? what : `${what}, law of ${year}`,
    signed(theirs), signed(ours), signed(ours - theirs),
  ]);
  return [head, head.map(() => "---"), ...cells].map((row) => `| ${row.join(" | ")} |`).join("\n");
}
export const reasonTable = (rows = reasons()): string => {
  const head = ["Programme", "Assumptions of", "Difference", "Difference with smaller incomes at the top"];
  const cells = rows.map(({ party, institute, variant, printed: theirs, ours, smallerTop }) =>
    [PARTIES[party], institute + (variant ? `, reading ${variant}` : ""), signed(ours - theirs), signed(smallerTop - theirs)]);
  return [head, head.map(() => "---"), ...cells].map((row) => `| ${row.join(" | ")} |`).join("\n");
};
if (import.meta.main) console.log([sameTable(), reasonTable(), surchargeOfPersons().map((x) => x.toFixed(2)).join(" and ")].join("\n\n"));
