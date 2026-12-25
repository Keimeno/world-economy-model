// Checks 2000 to 2025 across all files of the folder:  node data/facts/de-pensions/extract/history.check.mjs
// Accounts complete, sums right, all papers that print a year compared, and the contribution rate that would have covered spending.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { open } from "../../../../packages/records/index.ts";

const folder = join(import.meta.dirname, "..");
const ledger = open(folder);
const world = "2026-12-25", place = "DE";
const docs = readFileSync(join(folder, "documents/history.csv"), "utf8").split("\n").slice(1).map((line) => line.split(",")[0]).filter(Boolean);
const reports = Array.from({ length: 24 }, (_, i) => `rvb-${2003 + i}`).filter((doc) => { try { ledger.from(doc); return true; } catch { return false; } });
const problems = [], restated = [];
let passed = 0;
const check = (what, a, b, off) => { if (Math.abs(a - b) <= off) passed++; else problems.push(`${what}: ${a} against ${b}`); };

const INCOME = ["contributions", "federal", "other_refunds", "from_miners", "interest", "other", "branch_transfer"].map((x) => `income_${x}`);
const SPENDING = ["pensions", "to_miners", "rehab", "health", "care", "klg", "refunds", "miners_balance", "admin", "other", "branch_transfer"].map((x) => `spending_${x}`);
const ITEMS = [...INCOME, ...SPENDING, "income_total", "spending_total", "balance", "reserve"];
const print = (doc, figure, year) => ledger.known(figure, year, { place, world, doc })?.value;

const last = (figure, year) => reports.findLast((doc) => print(doc, figure, year) !== undefined);
for (let year = 2000; year <= 2025; year++) {
  for (const doc of reports) {
    if (print(doc, "income_total", year) === undefined) continue;
    const sum = (items) => items.reduce((total, item) => total + (print(doc, item, year) ?? 0), 0);
    check(`${doc} ${year} income`, sum(INCOME), print(doc, "income_total", year), 5);
    check(`${doc} ${year} spending`, sum(SPENDING), print(doc, "spending_total", year), 6);
    check(`${doc} ${year} balance`, print(doc, "income_total", year) - print(doc, "spending_total", year), print(doc, "balance", year), 2);
  }
  for (const item of ITEMS) {
    const prints = reports.map((doc) => [doc, print(doc, item, year)]).filter(([, value]) => value !== undefined);
    if (new Set(prints.map(([, value]) => value)).size > 1) restated.push(`${item} ${year}: ${prints.map((p) => p.join(" ")).join(", ")}`);
  }
  // Long series of other offices against the last report.
  for (const [doc, item, off] of [["bas-subsidies-2026", "income_federal", 1], ["bas-reserve-2026", "reserve", 1], ["btd-21-8020", "level_before_tax", 0.0001]]) {
    const report = last(item, year);
    if (report) check(`${doc} against ${report}, ${item} ${year}`, print(doc, item, year), print(report, item, year), off);
  }
  for (const item of ["reserve_months", "contribution_rate"]) {
    const doc = item === "reserve_months" ? "bas-reserve-2026" : "bas-rates-2022", report = last(item, year);
    if (report && print(doc, item, year) !== undefined) check(`${doc} against ${report}, ${item} ${year}`, print(doc, item, year), print(report, item, year), 0.0001);
  }
}

// Second reading: three reports whose tables are pictures were typed for this group before the other scripts existed.
for (const line of readFileSync(join(import.meta.dirname, "history.typed.csv"), "utf8").trim().split("\n").slice(1)) {
  const [year, , item, ...values] = line.split(",");
  if (!ITEMS.includes(item)) continue;
  for (const k of [0, 1, 2]) {
    const theirs = print(`rvb-${year}`, item, year - 3 + k);
    if (theirs !== undefined) check(`second reading, rvb-${year} ${item} ${year - 3 + k}`, Number(values[k]), theirs, 0);
  }
}

console.log("year  contributions  federal  income  spending  months  rate  rate that would have covered spending (contributions change, all else stays)");
for (let year = 2000; year <= 2025; year++) {
  const doc = last("income_total", year), get = (item) => print(doc, item, year);
  const four = ["income_contributions", "income_federal", "income_total", "spending_total"].map(get);
  if (four.includes(undefined)) problems.push(`${year}: accounts are not complete`);
  const rate = ledger.known("contribution_rate", year, { place, world }).value;
  const covering = rate * (1 - get("balance") / get("income_contributions"));
  console.log(year, ...four, ledger.known("reserve_months", year, { place, world }).value, (100 * rate).toFixed(1), (100 * covering).toFixed(2));
}
console.log(`\n${docs.length} documents of this group; ${passed} checks passed, ${problems.length} not\n${problems.join("\n")}\n\nrestated between reports: ${restated.length}\n${restated.join("\n")}`);
