// What the programmes bring or cost the state, for every set of taxes that an institute may have counted and for three years of law and incomes.
// Written before the institutes' numbers were opened (questions/programmes/RULES.md, rule 18).
//   node replays/programmes-2025/money.ts        writes results/money.csv, the three years side by side in about half a minute
//   node replays/programmes-2025/money.ts 2025   prints the rows of one year
import { execFile } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { countedFor, moneyBase, moneyRange, PARTIES, programmeOf, SETS, stateMoney, type Party, type Programme } from "../../cases/de/programmes.ts";

export const YEARS = [2024, 2025, 2026] as const, MAIN_YEAR = 2025;
const COLUMNS = ["party", "set", "law_and_incomes_of", "least", "middle", "most", "marked_from", "marked_to", "known_miss_from", "known_miss_to", "note"];
const NOTHING_NAMED = "the programme names nothing that moves these taxes", BOTH = "curve and surcharge";
const billions = (million: number): string => (million / 1000).toFixed(2);
const inCsv = (cell: string): string => (cell.includes(",") ? `"${cell}"` : cell);
const lines = (rows: readonly (readonly string[])[]): string => rows.map((cells) => cells.map(inCsv).join(",")).join("\n");

export function rowsOf(year: number, parties = Object.keys(PARTIES) as Party[]): string {
  const base = moneyBase(year), programmes = parties.map(programmeOf);
  return lines(programmes.flatMap((programme) => Object.entries(SETS).map(([set, levers]) => {
    const only = countedFor(programme, levers), head = [programme.party, set, String(year)];
    if (only.length === 0) return [...head, ...Array.from({ length: 7 }, () => ""), NOTHING_NAMED];
    const { least, middle, most, marked, known } = moneyRange(programme, base, only);
    return [...head, ...[least, middle, most, ...marked, ...known].map(billions), ""];
  })));
}

/** Two other ways to read a rule, named on the page. They change no mark. */
function asides(): string {
  const base = moneyBase(MAIN_YEAR), fdp = programmeOf("fdp"), spd = programmeOf("spd"), empty = ["", "", "", ""];
  const kept = spd.dropped.map(({ row }) =>
    ({ lever: row.lever, low: row.low, middle: row.middle, high: row.high, found: "by one, a third agrees", same: false, rows: [row] }) as const);
  const withAll: Programme = { ...spd, changes: [...spd.changes, ...kept] };
  const { least, middle, most } = moneyRange(withAll, base, countedFor(withAll, SETS[BOTH]!));
  const literal = stateMoney(fdp, {}, base, countedFor(fdp, SETS[BOTH]!), true).total;
  return lines([
    ["fdp", BOTH, String(MAIN_YEAR), "", billions(literal), "", ...empty, "0.167 taken literally instead of a straight line (rule 19)"],
    ["spd", BOTH, String(MAIN_YEAR), ...[least, middle, most].map(billions), ...empty,
      "with the three rows of the second reader that the third did not confirm"],
  ]);
}

if (import.meta.main) {
  const [year] = process.argv.slice(2);
  if (year) console.log(year === "asides" ? asides() : rowsOf(Number(year)));
  else {
    const folder = new URL("results/", import.meta.url), run = promisify(execFile);
    const parts = await Promise.all([...YEARS, "asides"].map((part) => run(process.execPath, [import.meta.filename, String(part)])));
    mkdirSync(folder, { recursive: true });
    writeFileSync(new URL("money.csv", folder), `${COLUMNS.join(",")}\n${parts.map(({ stdout }) => stdout).join("")}`);
  }
}
