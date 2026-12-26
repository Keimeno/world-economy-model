import assert from "node:assert/strict";
import { test } from "node:test";
import { cells, kept, openLedger, parseCsvLine, readPeople, table } from "./facts.ts";

test("parseCsvLine handles quoted commas, escaped quotes, and empty fields", () => {
  assert.deepEqual(parseCsvLine('a,"b, c","d ""e""",'), ["a", "b, c", 'd "e"', ""]);
  assert.throws(() => parseCsvLine('a,"unclosed'), /malformed CSV line/);
  assert.throws(() => parseCsvLine('a,"bad"trailing'), /malformed CSV line/);
});

test("cells strips BOM, handles CRLF and blank lines, and keeps quoted commas intact", () => {
  const csv = '\uFEFFcol1,col2,col3\r\n1,"two, point five",3\r\n\r\n4,"say ""hi""",6\r\n';
  assert.deepEqual(cells(csv), [["1", "two, point five", "3"], ["4", 'say "hi"', "6"]]);
});

test("table parses real data/facts CSVs including columns after quoted text", () => {
  const rows = table("de-work/counted.csv");
  assert.ok(rows.length > 100);
  assert.ok(rows.every((row) => row.doc && row.figure && row.value !== undefined));
});

test("openLedger and readPeople load the German pension and population facts", () => {
  const ledger = openLedger();
  assert.equal(ledger.known("pension_value", "2026-07-01", { place: "DE", world: "2026-12-25" })?.value, 42.52);
  assert.equal(readPeople().place, "DE");
});

test("a folder of figures is read once and kept, each folder on its own", () => {
  assert.equal(openLedger(), openLedger());
  assert.notEqual(kept("de-coverage")(), openLedger());
});
