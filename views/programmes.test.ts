import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";
import { openSources } from "../cases/de/forecast.ts";
import { moneyBase, programmeOf } from "../cases/de/programmes.ts";
import { agreement, householdTable, KEYS, MONEY_YEAR, moneyTable, OECD_NET, partyPage, pensionTable, today } from "./programmes.ts";

const text = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8"), PAGE = text("PROGRAMMES.md"), ALL = KEYS.map(programmeOf);

it("the page shows the tables that the script gives today", () => {
  for (const table of [moneyTable(ALL, moneyBase(MONEY_YEAR)), householdTable(ALL), pensionTable(openSources(), ALL)]) assert.ok(PAGE.includes(table), table.slice(0, 60));
});
it("every party has a page of the same build, and it is up to date", () => {
  const headings = (page: string) => page.split("\n").filter((line) => line.startsWith("## "));
  for (const programme of ALL) {
    assert.equal(text(`programmes/${programme.party}.md`), partyPage(programme), `${programme.party}: node views/programmes.ts`);
    assert.deepEqual(headings(partyPage(programme)), headings(partyPage(ALL[0]!)));
  }
});
it("the first line gives the lowest grade, and the page says that the test is not passed", () => {
  assert.match(PAGE.split("\n")[2]!, /^\*\*Lowest grade:/);
  assert.match(PAGE, /\*\*The test is not passed\.\*\*/);
});
it("the numbers in the text are those of the readings and the sources", () => {
  const { found, both, same, confirmed } = agreement(ALL);
  assert.ok(PAGE.includes(`Of ${found} changes that either found, both found ${both}, ${same} of them with the same numbers.`));
  assert.ok(PAGE.includes(`It confirmed ${confirmed} and turned down ${found - both - confirmed}.`));
  assert.match(text("../data/facts/oecd-pensions/figures/oecd.csv"), new RegExp(`replacement_net,DE,mandatory/pay-1/men,2024,${OECD_NET},share,171`));
});
it("the form shows today's numbers of the law", () => {
  const form = text("../questions/programmes/FORM.md"), number = (lever: string) => Number(new RegExp(`\\| \`${lever}\` \\|.*\\| ([\\d.]+)[^|]*\\|$`, "m").exec(form)?.[1]);
  for (const lever of ["basic_allowance", "lowest_income_tax_rate", "second_zone_from", "second_zone_rate", "top_rate_from", "top_rate", "highest_rate_from", "highest_rate",
    "solidarity_rate", "solidarity_free_tax", "work_expenses", "child_tax_allowance", "single_parent_tax_relief", "child_benefit_each_child", "basic_income_support_single"]) {
    assert.equal(number(lever), today(lever), lever);
  }
});
