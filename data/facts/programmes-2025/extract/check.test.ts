import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

type Row = Record<string, string>;
const FOLDER = join(import.meta.dirname, "..");
const PARTIES = ["afd", "bsw", "cdu-csu", "die-linke", "fdp", "gruene", "spd"];

function cells(line: string): string[] {
  return [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((hit) => hit[1]?.replaceAll('""', '"') ?? hit[2] ?? "");
}

function read(name: string): Row[] {
  const [head = "", ...lines] = readFileSync(join(FOLDER, name), "utf8").trimEnd().split("\n");
  const columns = cells(head);
  return lines.map((line) => {
    const values = cells(line);
    assert.equal(values.length, columns.length, `${name}: ${line}`);
    return Object.fromEntries(columns.map((column, i) => [column, values[i] ?? ""]));
  });
}

const FIGURES = ["institutes.csv", "iw-earlier.csv"];
const READ_FROM_TABLES = [...FIGURES, "readings.csv", "chart-read.csv"];

/** The institutes print the parts and the total, so a slip in reading shows up here. DIW rounds every part to 0.1. */
test("the parts of a table add up to its printed total", () => {
  let compared = 0;
  for (const name of FIGURES) {
    const parts = Map.groupBy(read(name).filter((row) => row.adds_up === "yes"), (row) => `${row.institute} ${row.party}`);
    const totals = read(name).filter((row) => row.adds_up === "total");
    for (const [key, rows] of parts) {
      const printed = totals.filter((row) => `${row.institute} ${row.party}` === key);
      assert.equal(printed.length, 1, `${name}: ${key} has one total`);
      const sum = rows.reduce((all, row) => all + Number(row.change), 0);
      const slack = rows.some((row) => row.change?.includes(".")) ? 0.05 * (rows.length + 1) : 1e-9;
      assert.ok(Math.abs(sum - Number(printed[0]?.change)) <= slack, `${name}: ${key} adds up to ${sum}`);
      compared += 1;
    }
  }
  assert.equal(compared, 19);
});

test("every row names a known party and a listed document", () => {
  const documents = new Set(read("documents.csv").map((row) => row.doc));
  for (const name of READ_FROM_TABLES) {
    for (const row of read(name)) {
      assert.ok(PARTIES.includes(row.party ?? ""), `${name}: ${row.party}`);
      assert.ok(documents.has(row.doc ?? "") || (row.institute === "ifo" && row.lever === "all"), `${name}: ${row.doc}`);
    }
  }
});

test("a quote has at most 15 words, and only a missing number has a note instead", () => {
  for (const row of FIGURES.flatMap(read)) {
    assert.ok(row.quote && row.quote.split(/\s+/).length <= 15, row.quote);
    assert.ok(row.change !== "" ? Number.isFinite(Number(row.change)) : row.note?.includes("no number"), JSON.stringify(row));
  }
});
