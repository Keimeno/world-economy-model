// Checks the written figures of the group rvb-2013-2016 against each other. Reads nothing but the CSV file.
//   node data/facts/de-pensions/extract/rvb-2013-2016.check.mjs
import { readFileSync } from "node:fs";
import { join } from "node:path";

const FILE = join(import.meta.dirname, "../figures/rvb-2013-2016.csv"), REPORTS = [2013, 2014, 2015, 2016], MIDDLE = "pay-middle/work-middle";
const DEGREES = ["low", "middle", "high"], INCOME = ["contributions", "federal", "other_refunds", "from_miners", "interest", "other"].map((x) => `income_${x}`);
const SPENDING = ["pensions", "health", "care", "rehab", "to_miners", "miners_balance", "klg", "refunds", "admin", "other"].map((x) => `spending_${x}`);
const key = (...parts) => parts.join(" ");
// Average pay does not grow like pay per employee in these years. The printed tables (page 36 of 2015, page 37 of 2016) say so, the reports give no reason.
// Probably the average pay of the running and the next year is the provisional number of the regulation. The number is the growth of average pay as printed.
const PRINTED_SO = { "rvb-2015 2016": 0.03623, "rvb-2015 2017": 0.032343, "rvb-2016 2017": 0.023051, "rvb-2016 2018": 0.024392 };
const values = new Map(readFileSync(FILE, "utf8").trim().split("\n").slice(1).map((line) => {
  const [doc, figure, place, variant, about, value] = line.split(",");
  return [key(doc, figure, place, variant, about), Number(value)];
}));
const results = new Map();
/** One comparison under a heading. What is not printed counts as nothing to compare, and the number of comparisons is shown. */
function check(heading, where, a, b, tolerance) {
  const result = results.get(heading) ?? { count: 0, failed: [] };
  results.set(heading, result);
  if (a === undefined || b === undefined || Number.isNaN(a) || Number.isNaN(b)) return;
  result.count += 1;
  if (Math.abs(a - b) > tolerance + 1e-9) result.failed.push(`${where}: ${a} and ${b}`);
}

for (const year of REPORTS) {
  const doc = `rvb-${year}`, last = year + 14, get = (figure, about, variant = MIDDLE, place = "DE") => values.get(key(doc, figure, place, variant, about));
  const july = (y) => `${y}-07-01`, years = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i), medium = years(year, year + 4);
  const averagePayGrowth = (y) => get("average_pay", y, MIDDLE, "DE-W") / get("average_pay", y - 1, MIDDLE, "DE-W") - 1;

  for (const [variant, list] of [[MIDDLE, medium], ["actual", years(year - 3, year - 1)]]) for (const y of list) {
    const read = (figure) => get(figure, y, variant), sum = (items) => items.reduce((total, figure) => total + (read(figure) ?? 0), 0);
    check("income items add up to the total", key(doc, variant, y), sum(INCOME), read("income_total"), 2);
    check("spending items add up to the total", key(doc, variant, y), sum(SPENDING), read("spending_total"), 2);
    check("income minus spending is the balance", key(doc, variant, y), read("income_total") - read("spending_total"), read("balance"), 1);
  }
  for (const y of medium) {
    const before = get("reserve", y - 1) ?? get("reserve", y - 1, "actual");
    const months = get("reserve", y) / get("month_own_spending", y);
    check("reserve divided by a month of own spending gives the months", key(doc, y), months, get("reserve_months", y), 0.0051);
    check("reserve minus the reserve of the year before is its change", key(doc, y), get("reserve", y) - before, get("reserve_change", y), 1);
  }
  for (const y of medium) for (const place of ["DE-W", "DE-E"]) {
    const before = get("pension_value", july(y - 1), MIDDLE, place) ?? get("pension_value", july(y - 1), "actual", place);
    const rise = get("pension_value", july(y), MIDDLE, place) / before - 1;
    const contributors = get("contributors_growth", y, MIDDLE, place), employees = get("insured_employees_growth", y, MIDDLE, place);
    check("contributors (tables B 2 and B 3) grow like employees without civil servants (B 13)", key(doc, place, y), contributors, employees, 0.0003);
    check("rises match the pension values", key(doc, place, y), rise, get("pension_increase", july(y), MIDDLE, place), 0.0004);
  }

  // The reserve grows by a little more than the balance, because pensions granted since April 2004 are paid at the end of the month (paper 17/3900, page 74).
  for (const work of DEGREES) for (const y of years(year + 5, last)) {
    const read = (figure, at = y) => get(figure, at, `pay-middle/work-${work}`), balance = read("income_total") - read("spending_total");
    if (work === "middle") check("income minus spending is the balance, in billions", key(doc, y), balance, read("balance"), 150);
    check("the reserve moves with the balance, 0 to 1 billion above it", key(doc, work, y), read("reserve") - read("reserve", y - 1) - balance, 450, 650);
  }
  for (const y of years(year, last)) {
    const both = (figure) => get(figure, y, MIDDLE, "DE-W") + get(figure, y, MIDDLE, "DE-E"), ratio = (at) => get("pensioners_per_contributor", at);
    check("West and East add up to the balance, in billions", key(doc, y), both("balance"), get("balance", y), 150);
    check("West and East add up to the federal money, in billions", key(doc, y), both("income_federal_region"), get("income_federal", y), 150);
    const divided = get("equivalent_pensioners", y) / get("equivalent_contributors", y), factor = 1 + 0.25 * (1 - ratio(y - 1) / ratio(y - 2));
    check("pensioners divided by contributors give the ratio", key(doc, y), divided, ratio(y), 0.0001);
    check("the ratios of two years give the ageing factor (weight 0.25)", key(doc, y), factor, get("ageing_factor", july(y)), 0.0001);
    check("average pay grows like pay per employee, four printed exceptions", key(doc, y), averagePayGrowth(y), PRINTED_SO[key(doc, y)] ?? get("pay_growth", y) ?? get("pay_growth", y, MIDDLE, "DE-W"), 0.0001);
    for (const pay of DEGREES) {
      const [low, , high] = DEGREES.map((work) => get("contribution_rate", y, `pay-${pay}/work-${work}`)), where = key(doc, `pay-${pay}`, y);
      check("low employment never needs a lower rate than high employment", where, Math.max(0, high - low), 0, 0);
    }
  }
  const average = years(year + 5, last).map(averagePayGrowth).reduce((a, b) => a + b, 0) / 10;
  check("average pay grows on average as the note under B 7 says", doc, average, get("pay_growth_average", last, MIDDLE, "DE-W"), 0.0006);

  // Own spending is all spending without the general subsidy and all refunds (note 1 under table B 7).
  const refunds = ["income_federal_general", "income_other_refunds", "income_from_miners"];
  const month = (y, variant) => refunds.reduce((left, figure) => left - get(figure, y, variant), get("spending_total", y, variant)) / 12;
  const closed = (figure) => get(figure, year - 1, "actual");
  check("a month of own spending, running year", doc, month(year, MIDDLE), get("month_own_spending", year), 12);
  check("reserve in months, last closed year", doc, closed("reserve") / month(year - 1, "actual"), closed("reserve_months"), 0.0055);
  for (const [variant, y] of [[MIDDLE, year], ["actual", year - 1]]) {
    const parts = ["general", "additional", "raised"].reduce((sum, part) => sum + get(`income_federal_${part}`, y, variant), 0);
    check("the three federal subsidies add up", key(doc, variant, y), parts, get("income_federal", y, variant), 150);
  }
}

// What the reports say in words about the limits (pages 26, 30, 27 and 30). It would not fit if the columns of pay and work were swapped.
const NINE = DEGREES.flatMap((pay) => DEGREES.map((work) => `pay-${pay}/work-${work}`));
const above = (report, year, limit) => NINE.filter((variant) => values.get(key(`rvb-${report}`, "contribution_rate", "DE", variant, year)) > limit).join();
for (const report of REPORTS) {
  const said = report === 2016 ? NINE.filter((variant) => variant.endsWith("work-low")).join() : "";
  check("no variant above 20% in 2020", `rvb-${report}: ${above(report, 2020, 0.2)}`, Number(above(report, 2020, 0.2) === ""), 1, 0);
  check("above 22% in the last year only with low employment in the report of 2016", `rvb-${report}`, Number(above(report, report + 14, 0.22) === said), 1, 0);
}

// A closed year stands in up to three reports.
for (const [name, value] of values) {
  const [doc, ...rest] = name.split(" "), other = values.get(key(`rvb-${Number(doc.slice(4)) + 1}`, ...rest));
  if (rest[2] === "actual") check("a closed year is the same in the next report", name, value, other, 0);
}

let failed = 0;
for (const [heading, result] of results) {
  // A check that found nothing to compare counts as failed.
  const bad = result.count === 0 ? ["nothing to compare"] : result.failed;
  failed += bad.length;
  console.log([`${bad.length ? "FAILED" : "ok    "} ${heading}: ${result.count} compared`, ...bad].join("\n         "));
}
console.log(`${values.size} figures, ${[...results.values()].reduce((sum, r) => sum + r.count, 0)} comparisons, ${failed} failed`);
process.exit(failed ? 1 : 0);
