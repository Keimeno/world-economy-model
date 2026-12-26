import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { LEVERS } from "./levers/index.ts";
import {
  HOMES, isReplaced, LAW_OF, leftOver, leftOverTaxedAlone, PARTIES, pensionQuestion, programmeOf, STRAIGHT, valuesAt, type Party, type Programme,
} from "./programmes.ts";
import { read, settingOn } from "./what-if.ts";

const KEYS = Object.keys(PARTIES) as Party[], ALL = new Map(KEYS.map((party) => [party, programmeOf(party)]));
const start = settingOn(LAW_OF), today = (lever: string): number => Number(LEVERS.get(lever)!.now(start, LAW_OF));
const middle = (party: Party, literal = false) => valuesAt(ALL.get(party)!, {}, today, literal);
const file = (path: string): string => readFileSync(new URL(path, import.meta.url), "utf8");

describe("the programmes of 2025 as two readers understood them", () => {
  it("come in the order of the alphabet, each with changes that stand on the form", () => {
    assert.deepEqual(Object.values(PARTIES), Object.values(PARTIES).toSorted((a, b) => a.localeCompare(b, "de")));
    const form = file("../../questions/programmes/FORM.md");
    for (const { party, changes } of ALL.values()) {
      assert.ok(changes.length > 0, party);
      for (const { lever, rows } of changes) assert.ok(form.includes(`\`${lever}\``) && rows.every(({ page, quote }) => page > 0 && quote), `${party}: ${lever}`);
    }
  });
  it("keep every change that both readers found, and of the others only what a third one saw in the text too", () => {
    const { changes, dropped } = ALL.get("spd")!;
    assert.deepEqual(dropped.map(({ row: { lever } }) => lever), ["second_zone_rate", "top_rate", "highest_rate"]);
    assert.ok(changes.every(({ found }) => found === "by both"));
    assert.deepEqual(ALL.get("cdu-csu")!.changes.filter(({ found }) => found !== "by both").map(({ lever }) => lever), ["tax_split_weight_child", "saver_allowance"]);
  });
});

describe("from a reading to the calculators", () => {
  it("draws a straight curve between the corners of the programme itself, and literally only on request", () => {
    const values = middle("fdp"), at = (lever: string) => values.get(lever) ?? today(lever);
    const slope = (from: string, to: string, low: number, high: number) => (high - low) / (at(to) - at(from));
    const first = slope("basic_allowance", "second_zone_from", today("lowest_income_tax_rate"), at("second_zone_rate"));
    const second = slope("second_zone_from", "top_rate_from", at("second_zone_rate"), today("top_rate"));
    assert.ok(Math.abs(first / second - 1) < 1e-9);
    assert.equal(middle("fdp", true).get("second_zone_rate"), STRAIGHT);
  });
  it("turns the rate that holds from a step on into what the step adds", () => {
    assert.deepEqual([middle("die-linke").get("highest_rate"), middle("die-linke").get("extra_rate")], [0.6, 0.15]);
  });
  it("leaves out what is replaced by something without an amount, and counts an abolished surcharge as 0", () => {
    assert.ok(isReplaced("fdp", "commuter_allowance_near") && !middle("fdp").has("housing_benefit_exists"));
    assert.equal(middle("fdp").get("solidarity_rate"), 0);
  });
  it("taxes couples one by one: no difference for two equal pays, a large one for a single high pay", () => {
    const gap = (pay: number, secondPay: number) => leftOverTaxedAlone({ adults: 2, pay, secondPay }, new Map()) - leftOver({ adults: 2, pay, secondPay }, new Map());
    assert.ok(Math.abs(gap(50_000, 50_000)) < 2, String(gap(50_000, 50_000)));
    // By hand, law of 2025, about 185,000 taxable: 61,700 alone against 55,900 together, and 1,500 more surcharge.
    assert.ok(gap(200_000, 0) < -7_000 && gap(200_000, 0) > -7_800, String(gap(200_000, 0)));
    assert.ok(gap(50_000, 25_000) < 0 && gap(50_000, 25_000) > -1_000);
  });
  it("changes nothing for a household where the text names no tax and no benefit", () => {
    for (const home of HOMES) assert.equal(leftOver(home, middle("spd")), leftOver(home, new Map()));
  });
  it("gives a single person more if only the income free of tax rises", () => {
    const [home] = HOMES, more = leftOver(home!, new Map([["basic_allowance", 15_000]])) - leftOver(home!, new Map());
    assert.ok(more > 400 && more < 1000, String(more));
  });
});

describe("pensions in the programmes", () => {
  it("make questions that the pension calculator takes, and the files hold them", () => {
    const asked = KEYS.filter((party) => {
      const question = pensionQuestion(ALL.get(party)!);
      if (!question) return false;
      const result = read(question);
      assert.ok(result.ok, `${party}: ${result.ok ? "" : JSON.stringify(result.reasons)}`);
      assert.equal(file(`../../questions/programmes/pensions/${party}.json`), `${JSON.stringify(question, undefined, 2)}\n`, `${party} is out of date`);
      return true;
    });
    assert.deepEqual(asked, ["afd", "bsw", "die-linke", "gruene", "spd"]);
  });
  it("start a guarantee of today's level only when today's own guarantee ends", () => {
    const { changes } = pensionQuestion(ALL.get("spd")!) as { changes: { lever: string; from: unknown; to: unknown; starts: string }[] };
    assert.deepEqual(changes.filter(({ lever }) => lever === "pension_level_floor").map(({ from, to, starts }) => [from, to, starts]), [["none", 0.48, "2032-01-01"]]);
  });
  it("refuse a reading without a number", () => {
    const programme = { ...ALL.get("spd")!, changes: ALL.get("spd")!.changes.map((change) => ({ ...change, low: "low", middle: "some", high: "more" })) } as Programme;
    assert.throws(() => pensionQuestion(programme), /needs a number, not "low"/);
  });
});
