import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { comparisonTable, compared, leftOutTable, marks, markTable, passed, type Compared } from "./compare.ts";
import { rowsOf } from "./money.ts";
import { sameReading, sameTable } from "./same-reading.ts";

const text = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8"), RESULT = text("RESULT.md");

describe("the programmes of 2025 against the institutes", () => {
  it("shows on the page what the scripts give today", () => {
    for (const table of [comparisonTable(), markTable(), leftOutTable(), sameTable()]) assert.ok(RESULT.includes(table), table.slice(0, 80));
  });
  it("still calculates the stored numbers", () => {
    const stored = text("results/money.csv").split("\n");
    for (const line of rowsOf(2025, ["fdp", "spd"]).split("\n")) assert.ok(stored.includes(line), line);
  });
  it("is not passed, and says so first", () => {
    assert.equal(passed(), false);
    assert.match(RESULT, /\n\*\*Not passed\.\*\*/);
  });
});

describe("the marks", () => {
  const row = (printed: number, marked: [number, number]): Compared => ({ party: "fdp", institute: "diw", set: "", law: 2025, parts: [], printed,
    ours: { middle: 0, marked, known: marked }, inside: printed >= marked[0] && printed <= marked[1], insideKnown: true });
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
  it("give nearly the institute's number unless rates at the top rise, and then too much", () => {
    for (const { party, institute, variant, changes, printed, ours } of sameReading()) {
      const raised = changes.some(({ lever, to }) => lever === "top_rate" && Number(to) > 0.42), gap = ours - printed;
      assert.ok(raised ? gap > 3 : Math.abs(gap) < 2.5, `${party}, ${institute} ${variant}: ${gap}`);
    }
  });
});
