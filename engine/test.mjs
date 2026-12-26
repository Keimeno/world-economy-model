// Every change to the engine has to pass these again.   node --test engine/test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { answer, check } from "./run.mjs";
import { run as ai } from "./modules/ai-output.mjs";
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), zew = read("./known/zew-2025.json");
const question = (id) => read(`./questions/${id}.json`);

test("every question in the folder is valid", async () => {
  for (const f of readdirSync(new URL("./questions", import.meta.url))) assert.deepEqual((await check(read(`./questions/${f}`))).bad, [], f);
});
test("five German programmes match ZEW: 7 euros a year on average, never more than 60", async () => {
  const miss = [];
  for (const party of ["spd", "cdu-csu", "gruene", "fdp", "afd"]) for (const r of await answer(question(`de-2025-${party}`))) {
    const [who, pay] = [r.case.startsWith("single") ? "single" : "couple, one earner", Number(r.case.match(/([\d,]+) euros/)[1].replaceAll(",", ""))];
    miss.push(Math.abs(r.middle - zew[who][party][zew[who].pay.indexOf(pay)]));
  }
  assert.equal(miss.length, 40); assert.ok(Math.max(...miss) < 60); assert.ok(miss.reduce((a, b) => a + b) / 40 < 8);
});
test("the AI block gives the three published scenarios within 0.7 points", () => {
  for (const [d, output, share] of [[{ reach: 0.2, use: 0.2, gain: 0.3, automate: 0.5, newWork: 0.5, work: 0.99896 }, 1.6, 59.4], [{ reach: 0.3, use: 0.4, gain: 0.45, automate: 0.75, newWork: 0.25, work: 0.99168 }, 8.3, 56.1], [{ reach: 0.5, use: 0.6, gain: 0.8, automate: 0.9, newWork: 0, work: 0.9158 }, 32.4, 45.2]]) {
    const r = Object.fromEntries(ai(d).map((x) => [x.outcome, x.value])); assert.ok(Math.abs(r.output - output) < 0.7); assert.ok(Math.abs(r.labour_share - share) < 0.1);
  }
});
test("mistakes in a question are refused with a reason", async () => {
  const q = question("de-2025-fdp"), broken = (f) => { const c = structuredClone(q); f(c); return check(c).then((r) => r.bad.join("\n")); };
  assert.match(await broken((c) => (c.changes[0].lever = "basic_alowance")), /no lever "basic_alowance"/);
  assert.match(await broken((c) => (c.changes[0].value = 9e9)), /must be between/);
  assert.match(await broken((c) => delete c.changes[0].source), /needs a source/);
  assert.match(await broken((c) => (c.colour = "red")), /unknown field "colour"/);
  assert.match(await broken((c) => (c.engine = "0.0")), /written for engine 0\.0/);
  assert.match(await broken((c) => (c.ask = ["happiness"])), /nothing in this question calculates "happiness"/);
  assert.match(await broken((c) => { c.changes[1].value = 97_000; }), /impossible tax brackets/);
  assert.match(await broken((c) => { c.changes.push(structuredClone(c.changes[0])); }), /set more than once/);
});
test("the same question gives the same answer twice, regardless of lever order", async () => {
  const q = question("ai-2030"), rev = structuredClone(q);
  rev.changes.reverse();
  const [first, second, reversed] = await Promise.all([answer(q), answer(q), answer(rev)]);
  assert.deepEqual(first, second);
  assert.deepEqual(first, reversed);
});
test("ai-2030 reports wider 80% ranges when uncertain values move together", async () => {
  const rows = await answer(question("ai-2030")), output = rows.find((r) => r.outcome === "output"), share = rows.find((r) => r.outcome === "labour_share");
  assert.ok(output.low < output.middle && output.middle < output.high);
  assert.ok(output.together.high - output.together.low > output.high - output.low);
  assert.ok(output.together.high > 30 && share.together.low < 47);
});
