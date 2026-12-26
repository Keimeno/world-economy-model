import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { countedFor, moneyBase, programmeOf, stateMoney } from "../../cases/de/programmes.ts";
import { comparisonTable, compared, leftOutTable, marks, markTable, ONE_BY_ONE, oneByOneTable, passed, type Compared } from "./compare.ts";
import { rowsOf } from "./money.ts";
import { reasons, reasonTable, sameReading, sameTable, surchargeOfPersons } from "./same-reading.ts";

const text = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8"), RESULT = text("RESULT.md");

describe("the programmes of 2025 against the institutes", () => {
  it("shows on the page what the scripts give today", () => {
    const tables = [comparisonTable(), markTable(), oneByOneTable(), leftOutTable(), sameTable(), reasonTable()];
    for (const table of tables) assert.ok(RESULT.includes(table), table.slice(0, 80));
  });
  it("a straight line between the moved corners makes the range of CDU/CSU 12.5 billion wider than the number on the form", () => {
    const cduCsu = programmeOf("cdu-csu"), base = moneyBase(2025), only = countedFor(cduCsu);
    const dearest = { ...Object.fromEntries(cduCsu.changes.map(({ lever }) => [lever, "high" as const])), second_zone_rate: "low" as const };
    const of = (literal: boolean) => stateMoney(cduCsu, dearest, base, only, literal).total / 1000;
    assert.equal((of(true) - of(false)).toFixed(1), "12.5");
    assert.equal(of(false).toFixed(1), "-132.3");
  });
  it("still calculates the stored numbers", () => {
    const stored = text("results/money.csv").split("\n");
    for (const line of rowsOf(2025, ["fdp", "spd"]).split("\n")) assert.ok(stored.includes(line), line);
  });
  it("the page says in its first line that nobody has checked the readings (rule 6)", () => assert.match(RESULT.split("\n")[2]!, /^\*\*Lowest grade:/));
  it("tax by tax no party is covered, and no number for the surcharge alone lies in our range", () => {
    for (const party of ["cdu-csu", "gruene"]) assert.ok(compared(ONE_BY_ONE).some((one) => one.party === party && !one.inside));
    const alone = compared(ONE_BY_ONE).filter(({ set }) => set === "surcharge");
    assert.equal(alone.length, 6);
    assert.ok(alone.every(({ inside, insideKnown }) => !inside && insideKnown));
  });
  it("is not passed, and says so first", () => {
    assert.equal(passed(), false);
    assert.match(RESULT, /\n\*\*Not passed\.\*\*/);
  });
});

describe("the marks", () => {
  const row = (printed: number, marked: [number, number]): Compared => ({ party: "fdp", institute: "diw", set: "", law: 2025, parts: [], printed,
    ours: { middle: 0, readings: marked, marked, known: marked }, inside: printed >= marked[0] && printed <= marked[1], insideKnown: true });
  const of = (rows: readonly Compared[]) => marks([...rows]).find(({ party }) => party === "fdp")!;
  it("need every number inside", () => {
    assert.equal(of([row(-100, [-110, -90]), row(-95, [-110, -90])]).verdict, "covered");
    assert.equal(of([row(-100, [-110, -90]), row(-80, [-110, -90])]).verdict, "not covered");
  });
  it("need two institutes", () => assert.match(of([row(-100, [-110, -90])]).verdict, /^not testable/));
  it("say when a range covers by being wide", () => {
    assert.equal(of([row(-100, [-110, -90]), row(-95, [-110, -90])]).tooWide, true);
    assert.equal(of([row(-105, [-110, -90]), row(-95, [-110, -90])]).tooWide, false);
  });
  it("count a programme that names nothing as a miss", () => {
    const spd = compared().filter(({ party }) => party === "spd");
    assert.ok(spd.length === 2 && spd.every(({ inside, ours }) => !inside && ours === undefined));
  });
});

describe("the same assumptions in our calculator", () => {
  it("slower growth at the top explains less than half of each miss there", () => {
    const [before, after] = surchargeOfPersons(), rows = reasons();
    assert.deepEqual([before.toFixed(1), after.toFixed(1)], ["9.1", "7.8"]);
    assert.equal(rows.length, 4);
    for (const { ours, smallerTop, printed } of rows) assert.ok(smallerTop < ours && smallerTop - printed > (ours - printed) / 2);
  });
  it("give nearly the institute's number unless rates at the top rise, and then too much", () => {
    for (const { party, institute, variant, changes, printed, ours } of sameReading()) {
      const raised = changes.some(({ lever, to }) => lever === "top_rate" && Number(to) > 0.42), gap = ours - printed;
      assert.ok(raised ? gap > 3 : Math.abs(gap) < 2.5, `${party}, ${institute} ${variant}: ${gap}`);
    }
  });
});
