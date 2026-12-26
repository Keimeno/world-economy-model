// Our range for each programme next to what the institutes print for the same taxes. Marks by questions/programmes/RULES.md, rules 4, 13, 15 and 16.
//   node replays/programmes-2025/compare.ts      prints the tables of RESULT.md
import { readFileSync } from "node:fs";
import { PARTIES, type Party } from "../../cases/de/programmes.ts";
import { readTable } from "../../packages/questions/index.ts";

/** What of an institute's table belongs to a set of ours. `law`: the year whose law and incomes the institute names. */
type Comparable = {
  readonly party: Party; readonly institute: "diw" | "iw" | "zew"; readonly set: string; readonly law: 2024 | 2025; readonly parts: readonly string[];
};
const CURVE = "income tax curve", SURCHARGE = "solidarity surcharge", BOTH = "curve and surcharge", ALL = "everything we count";
const WITH_CHILDREN = ["income tax with child benefit", SURCHARGE] as const;
export const COMPARABLE: readonly Comparable[] = [
  { party: "afd", institute: "diw", set: BOTH, law: 2025, parts: [CURVE, SURCHARGE] },
  { party: "bsw", institute: "iw", set: ALL, law: 2025, parts: ["income tax with child benefit"] },
  { party: "cdu-csu", institute: "diw", set: BOTH, law: 2025, parts: [CURVE, SURCHARGE] },
  { party: "cdu-csu", institute: "iw", set: ALL, law: 2025, parts: WITH_CHILDREN },
  { party: "cdu-csu", institute: "zew", set: "curve, surcharge, children, single parents", law: 2024, parts: ["total"] },
  { party: "fdp", institute: "diw", set: BOTH, law: 2025, parts: [CURVE, SURCHARGE] },
  { party: "fdp", institute: "iw", set: ALL, law: 2025, parts: WITH_CHILDREN },
  { party: "gruene", institute: "diw", set: BOTH, law: 2025, parts: [CURVE, SURCHARGE, "solidarity surcharge on corporation tax"] },
  { party: "gruene", institute: "iw", set: ALL, law: 2025, parts: WITH_CHILDREN },
  { party: "spd", institute: "diw", set: BOTH, law: 2025, parts: ["income tax curve and solidarity surcharge"] },
  { party: "spd", institute: "iw", set: ALL, law: 2025, parts: ["income tax with child benefit"] },
];
/** Rule 4: printed only together with something that our tables do not carry. */
export const NOT_COMPARED: readonly (readonly [party: Party, institute: string, why: string])[] = [
  ["afd", "IW", "one number together with the split of income among all family members"],
  ["afd", "ZEW", "one total together with that split, work expenses and the allowance for savers"],
  ["bsw", "ZEW", "one total together with wealth tax, minimum wage and income from capital"],
  ["die-linke", "IW", "one number together with couples taxed one by one"],
  ["die-linke", "ZEW", "one total together with wealth tax and basic support"],
  ["fdp", "ZEW", "one total together with housing benefit and basic support"],
  ["gruene", "ZEW", "one total together with a tax credit, wealth tax and climate payment"],
  ["spd", "ZEW", "one total together with wealth tax, minimum wage and climate payment"],
];

const read = (path: string) => readTable(readFileSync(new URL(path, import.meta.url), "utf8"));
const INSTITUTES = read("../../data/facts/programmes-2025/institutes.csv"), OURS = read("results/money.csv");

export type Compared = Comparable & {
  /** Billion euros a year, plus is more money for the state. */
  readonly printed: number;
  /** Undefined if the programme names nothing that moves these taxes. */
  readonly ours?: { readonly middle: number; readonly marked: readonly [number, number]; readonly known: readonly [number, number] };
  readonly inside: boolean;
  readonly insideKnown: boolean;
};
export const compared = (): Compared[] => COMPARABLE.map((one) => {
  const printed = one.parts.reduce((sum, part) => sum + partOf(one, part), 0), year = String(one.law);
  // Rows with a note and a number are the asides at the end of the file: they answer other questions.
  const row = OURS.find((r) => r.party === one.party && r.set === one.set && r.law_and_incomes_of === year && (r.note === "" || r.middle === ""));
  if (!row) throw new Error(`no row of ours for ${one.party}, ${one.set}, ${year}`);
  if (row.middle === "") return { ...one, printed, inside: false, insideKnown: false };
  const at = (name: string) => Number(row[name]);
  const marked = [at("marked_from"), at("marked_to")] as const, known = [at("known_miss_from"), at("known_miss_to")] as const;
  const within = ([from, to]: readonly [number, number]) => printed >= from && printed <= to;
  return { ...one, printed, ours: { middle: at("middle"), marked, known }, inside: within(marked), insideKnown: within(known) };
});

function partOf({ party, institute }: Comparable, part: string): number {
  const rows = INSTITUTES.filter((row) => row.party === party && row.institute === institute && row.part === part && row.behaviour === "none");
  // IW prints the curve of two parties once more in a magazine, next to its table. The table counts.
  const [row] = rows.filter(({ adds_up }) => adds_up !== "no").concat(rows);
  if (!row || row.change === "") throw new Error(`${institute} prints no "${part}" for ${party}`);
  return Number(row.change);
}

export type Mark = { readonly party: Party; readonly compared: number; readonly inside: number; readonly verdict: string; readonly tooWide?: boolean };
/** How many times as wide as the distance between the institutes a range may be before covering them says little. */
const WIDE = 3;
export function marks(rows = compared()): Mark[] {
  return (Object.keys(PARTIES) as Party[]).map((party) => {
    const mine = rows.filter((row) => row.party === party), inside = mine.filter((row) => row.inside).length;
    const verdict = mine.length < 2 ? "not testable: fewer than two institutes" : inside === mine.length ? "covered" : "not covered";
    const printed = mine.map((row) => row.printed), distance = Math.max(...printed) - Math.min(...printed), width = Math.min(...mine.flatMap(({ ours }) =>
      (ours ? [ours.marked[1] - ours.marked[0]] : [])));
    return { party, compared: mine.length, inside, verdict, ...(mine.length >= 2 && Number.isFinite(width) ? { tooWide: width > WIDE * distance } : {}) };
  });
}
/** Rule 16: every number of every party has to lie inside, and every party needs two institutes. */
export const passed = (rows = marks()): boolean => rows.every(({ verdict }) => verdict === "covered");

const NAMES = { diw: "DIW", iw: "IW", zew: "ZEW" } as const;
const signed = (billions: number): string => `${billions > 0 ? "+" : ""}${billions.toFixed(1)}`;
const span = ([from, to]: readonly [number, number]): string => `${signed(from)} to ${signed(to)}`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");

export function comparisonTable(rows = compared()): string {
  const head = ["Programme", "Institute", "Taxes compared", "Institute, billion euros a year", "Ours, middle", "Our range", "Inside?",
    "Inside with our known miss at the top?"];
  return table(head, rows.map(({ party, institute, set, law, printed, ours, inside, insideKnown }) => {
    const what = [PARTIES[party], NAMES[institute], law === 2025 ? set : `${set}, law of ${law}`, signed(printed)];
    if (!ours) return [...what, "nothing to count", "", "**no**", "no"];
    return [...what, signed(ours.middle), span(ours.marked), inside ? "yes" : "**no**", insideKnown ? "yes" : "no"];
  }));
}
const TOO_WIDE = `, but our range is more than ${WIDE === 3 ? "three" : WIDE} times as wide as the distance between the institutes`;
export const markTable = (rows = marks()): string => table(["Programme", "Numbers compared", "Inside", "Result"],
  rows.map(({ party, compared: count, inside, verdict, tooWide }) =>
    [PARTIES[party], String(count), String(inside), verdict + (verdict === "covered" && tooWide ? TOO_WIDE : "")]));
export const leftOutTable = (): string =>
  table(["Programme", "Institute", "Why not compared"], NOT_COMPARED.map(([party, institute, why]) => [PARTIES[party], institute, why]));

if (import.meta.main) {
  console.log([comparisonTable(), markTable(), `Passed: ${passed() ? "yes" : "no"}`, leftOutTable()].join("\n\n"));
}
