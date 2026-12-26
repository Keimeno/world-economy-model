// Rebuilds what the OECD prints for our six countries from its own parameters, as a proof of the recipes in README.md.
//   node data/facts/oecd-pensions/extract/recipes.mjs
// Each line: what was rebuilt, result, what the OECD prints, gap in points. Lines marked "open" are steps the report does not explain; nothing is bent to
// close them.
// A line that is not open and misses by more than its tolerance stops the script.
import { readFileSync } from "node:fs";
import { readCsv } from "../../../../tools/notes.mjs";

const read = (...files) => files.flatMap((f) => readCsv(readFileSync(new URL(f, import.meta.url), "utf8")));
const rows = read("../figures/oecd.csv", "../figures/recipes.csv", "../../de-pensions/figures/history.csv", "../../de-pensions/figures/rwb-2021-2026.csv");
const of = (doc, figure, place, variant, about) => {
  const hit = rows.find((r) => r.doc === doc && r.figure === figure && r.place === place && r.variant === variant && (!about || r.about === about));
  if (!hit) throw new Error(`not recorded: ${doc} ${figure} ${place} ${variant}`);
  return Number(hit.value);
};
const pag = (figure, place, variant) => of("pag-2025", figure, place, variant);
const gross = (place, part, pay) => pag("replacement_gross", place, `${part}/pay-${pay}/men`);
const all = (figure) => pag(figure, "OECD", "all-countries");
const sum = (n, f) => Array.from({ length: n }, (_, k) => f(k)).reduce((a, b) => a + b, 0), PAY = [0.5, 1, 2];
let failed = 0;
const line = (what, mine, printed, tolerance) => {
  const gap = (mine - printed) * 100, open = tolerance === undefined;
  if (!open && Math.abs(gap) > tolerance) failed += 1;
  const show = (v, width) => v.toFixed(1).padStart(width);
  console.log(`${what.padEnd(66)} ${show(mine * 100, 6)} ${show(printed * 100, 6)} ${show(gap, 5)}${open ? "  open" : ""}`);
};

const start = all("career_start_age"), years = (place) => pag("retirement_age_normal", place, "starting-work/men") - start;
const wage = all("assumption_real_pay_growth"), prices = all("assumption_price_growth"), pay = 1 + all("assumption_pay_growth"),
  yields = all("assumption_real_return");
/** Savings at retirement in years of last pay, for 1 of pay paid in each year. */
const saved = (n, real = yields) => sum(n, (k) => ((1 + real) / (1 + wage)) ** k);
/** How many yearly pensions one has to finance: [of the public part, of the works pension that follows prices]. Solved from pension wealth at three pay
 * levels, mean of men and women. */
function payments(place) {
  const fits = ["men", "women"].map((sex) => {
    let a = 0, b = 0, c = 0, d = 0, e = 0;
    for (const p of PAY) {
      const x = gross(place, "public", p), y = gross(place, "private-mandatory", p), w = pag("pension_wealth_gross", place, `mandatory/pay-${p}/${sex}`);
      a += x * x, b += x * y, c += y * y, d += x * w, e += y * w;
    }
    return [(d * c - b * e) / (a * c - b * b), (a * e - b * d) / (a * c - b * b)];
  });
  return [0, 1].map((i) => (fits[0][i] + fits[1][i]) / 2);
}
const kept = all("assumption_annuity_factor");
console.log(`${"".padEnd(66)}   mine  OECD   gap`);

// Germany: points on the law's own average pay, the pension value of today, no lag behind pay.
const law = of("btd-21-8020", "average_pay", "DE", "actual", "2024"), value = of("rwb-2024", "pension_value", "DE", "actual", "2024-07-01") * 12;
const average = pag("average_pay", "DE", "average-worker"), ceiling = (place, scheme = "earnings-related") => pag("pay_ceiling", place, scheme);
line("DE average pay, pension value of July 2024 kept in step with pay", (years("DE") * (average / law) * value) / average, gross("DE", "mandatory", 1));
line("DE twice average pay, from the average earner and the ceiling", (gross("DE", "mandatory", 1) * ceiling("DE")) / 2, gross("DE", "mandatory", 2), 0.2);

// Austria: past pay is raised one year late, so one year of pay growth is lost.
const at = (growth) => (pag("accrual_nominal", "AT", "earnings-related") * years("AT")) / growth;
line("AT average pay, pay raised one year late", at(pay), gross("AT", "mandatory", 1), 0.1);
line("AT the same with low growth (pay +0.75%, prices +1%)", at(1.0075 * 1.01), pag("replacement_gross", "AT", "mandatory/pay-1/men/low-growth"), 0.1);
line("AT twice average pay", (at(pay) * ceiling("AT")) / 2, gross("AT", "mandatory", 2), 0.2);

// Netherlands: 18.6% on pay above a threshold; the threshold follows from the three printed works pensions.
const nl = PAY.map((p) => gross("NL", "private-mandatory", p)), full = 2 * nl[1] - nl[0], threshold = 1 - nl[1] / full;
console.log(`NL threshold ${threshold.toFixed(3)} times average pay = ${Math.round(threshold * pag("average_pay", "NL", "average-worker"))} euros`);
line("NL works pension at twice average pay, from threshold alone", full * (1 - threshold / 2), nl[2], 0.2);
for (const [i, p] of PAY.entries()) {
  const mine = (pag("contribution_rate_accounts", "NL", "occupational") * (1 - threshold / p) * saved(years("NL")) * kept) / payments("NL")[1];
  line(`NL works pension from 18.6%, ${years("NL")} years, pay ${p}`, mine, nl[i], 1);
}
line("NL basic pension at average pay: today's share of average pay", pag("first_tier_value", "NL", "basic-by-residence"), gross("NL", "public", 1), 0.1);

// France: basic pension 50% of the best 25 years, past pay raised with prices only.
const best = sum(25, (k) => (1 + wage) ** -(k + 1)) / 25, basic = pag("accrual_effective", "FR", "basic") * years("FR");
line("FR basic pension, best 25 years raised with prices", pag("accrual_nominal", "FR", "basic") * years("FR") * best, basic, 0.5);
line("FR points scheme: what is left for it", pag("accrual_effective", "FR", "points") * years("FR"), gross("FR", "mandatory", 1) - basic, 0.5);

// Sweden
const unit = of("se-pm-ibb-2024", "income_base_amount", "SE", "actual"), se = pag("average_pay", "SE", "average-worker");
const limit = (variant) => (of("se-skv-pgi", "pay_ceiling_base_amounts", "SE", variant) * unit) / se;
const publicLimit = limit("before-contribution"), step = limit("after-contribution");
console.log(`SE limit of the public pension ${publicLimit.toFixed(3)}, step of the works pension ${step.toFixed(3)} times average pay`);
line("SE public pension at twice average pay, from the limit", (gross("SE", "public", 1) * publicLimit) / 2, gross("SE", "public", 2), 0.2);
const low = pag("contribution_rate_accounts", "SE", "occupational"), high = pag("contribution_rate_accounts", "SE", "occupational/above-ceiling");
const twice = (from) => (gross("SE", "private-mandatory", 1) * (low * from + high * (2 - from))) / 2 / low;
line("SE works pension at twice pay, step at 7.5 base amounts", twice(step), gross("SE", "private-mandatory", 2), 0.3);
line("SE the same with the step at the limit of the public pension", twice(publicLimit), gross("SE", "private-mandatory", 2));
const [, perSaved] = payments("SE"), account = (rate, n) => (rate * saved(n) * kept) / perSaved;
const premium = pag("contribution_rate_accounts", "SE", "premium");
line("SE saved public account from 2.3%", account(premium, years("SE")), pag("accrual_effective", "SE", "premium") * years("SE"), 0.5);
line("SE works pension from 4.5%, all 48 years", account(low, years("SE")), gross("SE", "private-mandatory", 1));
const payouts = pag("contribution_rate_accounts", "SE", "notional") / pag("accrual_effective", "SE", "notional");
console.log(`SE account without savings pays for ${payouts.toFixed(1)} years`);

// Denmark: law amounts of 2024 as shares of average pay; ATP is what is left at twice average pay.
const dk = (figure) => of("dk-vej-9883-2023", figure, "DK", "actual"), rule = (figure) => dk(figure) / pag("average_pay", "DK", "average-worker");
const works = gross("DK", "private-mandatory", 1), atp = gross("DK", "public", 2) * 2 - rule("basic_pension");
console.log(`DK ATP ${(atp * 100).toFixed(1)}% of average pay`);
for (const p of PAY) {
  const taken = dk("supplement_withdrawal") * Math.max(0, works * p + atp - rule("supplement_free_income"));
  const supplement = Math.max(0, rule("basic_pension_supplement") - taken);
  line(`DK basic pension, supplement and ATP, pay ${p}`, (rule("basic_pension") + supplement + atp) / p, gross("DK", "public", p), 0.3);
}
const taxed = ((1 + yields) * (1 + prices) - 1) * (1 - of("dk-skat-pal", "tax_on_pension_returns", "DK", "actual")), after = (1 + taxed) / (1 + prices) - 1;
for (const [what, real] of [["return not taxed", yields], ["15.3% tax on the return", after]]) {
  const mine = (pag("contribution_rate_accounts", "DK", "occupational") * saved(years("DK"), real) * kept) / payments("DK")[1];
  line(`DK works pension from 12%, ${years("DK")} years, ${what}`, mine, works, real === yields ? undefined : 1);
}

// After tax, for all six.
for (const place of ["DE", "AT", "NL", "FR", "SE", "DK"]) {
  const tax = (figure, variant) => 1 - of("pag-service", figure, place, variant);
  const mine = (gross(place, "mandatory", 1) * tax("tax_share_pensioner", "mandatory/pay-1/men")) / tax("tax_share_worker", "average-worker");
  line(`${place} after tax, from the printed tax shares`, mine, pag("replacement_net", place, "mandatory/pay-1/men"), 0.2);
}
if (failed > 0) throw new Error(`${failed} recipes miss`);
