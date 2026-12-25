import assert from "node:assert/strict";
import { test } from "node:test";
import { openLedger } from "../../cases/de/facts.ts";
import { outcomes, TARGETS } from "./outcomes.ts";

const ledger = openLedger(), came = outcomes(ledger);

test("every year from 2005 on, without a gap, and each value from a document of its time", () => {
  for (const target of TARGETS) {
    const years = [...came[target].keys()], last = target === "value" ? 2026 : 2025;
    assert.deepEqual(years, Array.from({ length: last - 2004 }, (_, i) => 2005 + i), target);
  }
  for (const [year, { doc, published }] of came.value) assert.deepEqual([doc, published < `${year}-07-01`], [`rwb-${year}`, true]);
  for (const target of ["covering", "rate"] as const) for (const [year, { doc }] of came[target]) assert.equal(doc, `rvb-${year + 1}`);
});

test("the covering rate lies above the rate in the years in which the insurance spent more than it took in", () => {
  for (const [year, { value, doc }] of came.covering) {
    const balance = ledger.known("balance", year, { place: "DE", world: "2026-12-25", doc })!.value;
    assert.equal(Math.sign(value - came.rate.get(year)!.value), -Math.sign(balance), `${year}`);
  }
});

test("the covering rate of 2012 by hand", () => {
  const of = (figure: string) => ledger.known(figure, 2012, { place: "DE", world: "2026-12-25", doc: "rvb-2013" })!.value;
  const others = of("income_federal") + of("income_other_refunds") + of("income_from_miners") + of("income_interest") + of("income_other");
  assert.ok(Math.abs(came.covering.get(2012)!.value - (0.196 * (of("spending_total") - others)) / of("income_contributions")) < 1e-6);
});
