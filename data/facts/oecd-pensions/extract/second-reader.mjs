// Second reading of "Pensions at a Glance" for Germany, Austria, the Netherlands, France, Sweden and Denmark, compared with figures/oecd.csv.
//   node data/facts/oecd-pensions/extract/second-reader.mjs
// The numbers below were typed by the second reader from pictures of the printed pages (tools/source.mjs picture), without the first reader's script.
// Both directions are checked: a recorded row that is not here fails, and a number that is here but not recorded fails too.
import { readFileSync } from "node:fs";
import { readCsv } from "../../../../tools/notes.mjs";

const PAY = ["0.5", "1", "2"], SEXES = ["men", "women"], expected = new Map();
const put = (doc, figure, place, variant, value, page) => {
  const key = [doc, figure, place, variant].join("|");
  if (expected.has(key)) throw new Error(`typed twice: ${key}`);
  expected.set(key, { value, page });
};

const READ = {
  "pag-2025": {
    // before tax (page 165), after tax (171): half, average and twice average pay; men and women the same, no brackets in these rows
    gross: { DE: [46.3, 42.1, 30.2], AT: [74.1, 74.1, 52.5], NL: [86.6, 74.7, 68.8], FR: [56.6, 56.6, 47.4], SE: [64.2, 63.7, 78.3], DK: [115.2, 72.7, 53.6] },
    net: { DE: [57.7, 53.3, 38.8], AT: [84.8, 86.8, 62.4], NL: [97.2, 96.0, 89.7], FR: [66.1, 70.0, 58.9], SE: [67.4, 66.3, 84.4], DK: [116.7, 77.1, 63.6] },
    age: { DE: 67, AT: 65, NL: 70, FR: 65, SE: 70, DK: 74 },
    public: { DE: [46.3, 42.1, 30.2], AT: [74.1, 74.1, 52.5], NL: [57.3, 28.6, 14.3], FR: [56.6, 56.6, 47.4], SE: [50.6, 50.1, 28.6], DK: [71.4, 29.0, 9.8] },
    "private-mandatory": { NL: [29.3, 46.1, 54.5], SE: [13.6, 13.6, 49.7], DK: [43.8, 43.8, 43.8] },
    voluntary: { DE: [11.2, 11.2, 11.2] }, "with-voluntary": { DE: [56.8, 53.4, 41.4] }, netVoluntary: { DE: [71.6, 68.0, 52.7] },
    // three numbers for men, three for women
    wealthGross: { DE: [9.9, 9.0, 6.5, 10.9, 9.9, 7.1], AT: [14.7, 14.7, 10.4, 16.2, 16.2, 11.5], NL: [15.9, 13.3, 11.9, 17.3, 14.4, 12.9],
      FR: [11.5, 11.5, 9.7, 13.1, 13.1, 11.0], SE: [10.8, 10.7, 13.4, 11.9, 11.8, 14.7], DK: [17.4, 10.8, 7.8, 19.2, 11.9, 8.5] },
    wealthNet: { DE: [12.4, 11.4, 8.3, 13.6, 12.5, 9.1], AT: [16.9, 17.3, 12.4, 18.5, 19.0, 13.6], NL: [17.9, 17.0, 15.6, 19.4, 18.4, 16.8],
      FR: [13.5, 14.3, 12.0, 15.3, 16.2, 13.6], SE: [11.6, 11.4, 14.5, 12.8, 12.5, 16.0], DK: [17.7, 11.4, 9.2, 19.5, 12.6, 10.1] },
    "/low-growth": { DE: 42.1, AT: 75.2, NL: 73.0, FR: 60.8, SE: 64.0, DK: 73.3 },
    pay: { DE: 63288, AT: 61699, NL: 65782, FR: 44968, SE: 537302, DK: 509093 },
    pages: { gross: 165, net: 171, parts: 167, netVoluntary: 173, wealthGross: 175, wealthNet: 177, scenario: 189, pay: 219, first: 151, rules: 155, now: 157,
      future: 160, above: 166, assumptions: 162 },
    first: { DE: { targeted: 19.0 }, AT: { targeted: 22.5, "minimum-in-scheme": 35.9 }, NL: { "basic-by-residence": 28.6 },
      FR: { targeted: 27.0, "minimum-in-scheme": 23.8 }, SE: { targeted: 25.9 }, DK: { "basic-by-residence": 16.3, targeted: 18.9 } },
    rules: { accrual_nominal: { "AT earnings-related": 1.78, "FR basic": 1.16 },
      contribution_rate_accounts: { "DK occupational": 12, "NL occupational": 18.6, "SE notional": 14.9, "SE premium": 2.3, "SE occupational": 4.5 },
      pay_ceiling: { "AT earnings-related": 1.42, "FR basic": 1.01, "FR points": 8.11, "DE earnings-related": 1.43, "SE notional": 1.14, "SE premium": 1.14 },
      accrual_effective: { "AT earnings-related": 1.72, "DK occupational": 0.84, "FR basic": 0.99, "FR points": 0.32, "DE earnings-related": 0.94,
        "NL occupational": 0.96, "SE notional": 0.88, "SE premium": 0.16, "SE occupational": 0.28 } },
    // [early, normal]; nothing where the page prints n.a., .. or words
    now: { "AT db+min/men": [62, 65], "AT db+min/women": [, 60.5], "DK basic+t": [, 67], "DK fdc+atp": [67], "DK fdc+occ": [64], "FR db+min": [62.5, 64.3],
      "FR points": [57, 64.3], "DE points": [63, 66.2], "DE t": [, 66.2], "NL basic": [, 67], "SE basic+t": [, 66], "SE db+ndc+fdc": [63],
        "SE fdc+occ": [55, 66] },
    // [early, normal, deduction, addition]; two values where the page gives a range
    future: { "AT db+min": [62, 65, 5.1, 5.1], "DK basic+t": [, 74, , [6.9, 11.9]], "DK fdc+atp": [74, , , [5.0, 8.2]], "DK fdc+occ": [71],
      "FR db+min": [64, 65, 5.0, 5.0], "FR points": [57, 65, [4.0, 5.7], 0], "DE points": [63, 67, 3.6, 6.0], "NL basic": [, 70, , 0], "SE t": [, 70, , 0],
      "SE ndc+fdc": [67], "SE fdc+occ": [55, 70] },
  },
  "pag-2023": {
    gross: { DE: [47.8, 43.9, 33.7], AT: [74.1, 74.1, 55.9], NL: [87.3, 74.7, 68.4], FR: [57.7, 57.6, 49.4], SE: [62.3, 62.3, 76.4], DK: [116.6, 73.1, 53.1] },
    net: { DE: [59.2, 55.3, 43.2], AT: [85.5, 87.4, 65.9], NL: [94.6, 93.2, 87.5], FR: [67.7, 71.9, 61.8], SE: [66.5, 65.3, 82.9], DK: [117.5, 77.3, 62.5] },
    age: { DE: 67, AT: 65, NL: 70, FR: 65, SE: 70, DK: 74 },
    public: { DE: [47.8, 43.9, 33.7], AT: [74.1, 74.1, 55.9], NL: [58.2, 29.1, 14.6], FR: [57.7, 57.6, 49.4], SE: [49.0, 49.0, 28.4], DK: [73.6, 30.2, 10.1] },
    "private-mandatory": { NL: [29.0, 45.6, 53.8], SE: [13.3, 13.3, 48.0], DK: [42.9, 42.9, 42.9] },
    voluntary: { DE: [10.9, 10.9, 10.9] }, "with-voluntary": { DE: [58.6, 54.7, 44.6] }, netVoluntary: { DE: [73.4, 69.5, 56.6] },
    wealthGross: { DE: [10.6, 9.7, 7.5, 11.8, 10.8, 8.3], AT: [15.0, 15.0, 11.3, 16.6, 16.6, 12.5], NL: [16.3, 13.5, 12.0, 17.6, 14.5, 13.0],
      FR: [11.9, 11.9, 10.2, 13.5, 13.5, 11.6], SE: [10.8, 10.8, 13.4, 11.7, 11.7, 14.5], DK: [18.0, 11.0, 7.8, 19.9, 12.2, 8.6] },
    wealthNet: { DE: [13.1, 12.3, 9.6, 14.6, 13.6, 10.6], AT: [17.4, 17.7, 13.4, 19.1, 19.5, 14.7], NL: [17.6, 16.8, 15.4, 19.1, 18.1, 16.6],
      FR: [14.0, 14.8, 12.8, 15.9, 16.8, 14.5], SE: [11.8, 11.6, 14.7, 12.8, 12.6, 16.0], DK: [18.1, 11.7, 9.2, 20.1, 12.9, 10.2] },
    "/low-growth": { DE: 43.9, AT: 75.2, NL: 72.5, FR: 61.5, SE: 63.4, DK: 73.5 },
    "/assumptions-2021": { DE: 43.9, AT: 74.1, NL: 83.9, FR: 57.6, SE: 66.4, DK: 74.9 },
    pay: { DE: 55041, AT: 52666, NL: 57513, FR: 41540, SE: 494513, DK: 468195 },
    pages: { gross: 153, net: 159, parts: 155, netVoluntary: 161, wealthGross: 163, wealthNet: 165, scenario: 177, pay: 207, first: 139, rules: 143, now: 145,
      future: 148, above: 154, assumptions: 150 },
    first: { DE: { targeted: 19.5 }, AT: { targeted: 22.3, "minimum-in-scheme": 27.4 }, NL: { "basic-by-residence": 29.1 },
      FR: { targeted: 27.0, "minimum-in-scheme": 21.4 }, SE: { targeted: 23.7 }, DK: { "basic-by-residence": 16.8, targeted: 19.2 } },
    rules: { accrual_nominal: { "AT earnings-related": 1.78, "FR basic": 1.16 },
      contribution_rate_accounts: { "DK occupational": 12, "NL occupational": 18.6, "SE notional": 14.9, "SE premium": 2.3, "SE occupational": 4.5 },
      pay_ceiling: { "AT earnings-related": 1.51, "FR basic": 0.99, "FR points": 7.92, "DE earnings-related": 1.54, "SE notional": 1.16, "SE premium": 1.16 },
      accrual_effective: { "AT earnings-related": 1.72, "DK occupational": 0.83, "FR basic": 0.98, "FR points": 0.36, "DE earnings-related": 0.97,
        "NL occupational": 0.95, "SE notional": 0.8, "SE premium": 0.16, "SE occupational": 0.28 } },
    now: { "AT db+min/men": [62, 65], "AT db+min/women": [, 60], "DK basic+t": [, 67], "DK fdc+atp": [67], "DK fdc+occ": [64], "FR db+min": [62, 63.8],
      "FR points": [55, 64.8], "DE points": [63, 65.8], "DE t": [, 65.8], "NL basic": [, 66.6], "SE basic+t": [, 65], "SE db+ndc+fdc": [62],
        "SE fdc+occ": [55, 65] },
    // The deduction in the French points scheme is a misprint ("4-5.7.0%") and stays out.
    future: { "AT db+min": [62, 65, 5.1, 4.2], "DK basic+t": [, 74, , [6.9, 11.9]], "DK fdc+atp": [74, , , 5.0], "DK fdc+occ": [71], "FR db+min": [64, 65,
      5.0, 5.0],
      "FR points": [57, 65, , 0], "DE points": [63, 67, 3.6, 6.0], "NL basic": [, 70, , 0], "SE t": [, 70, , 0], "SE ndc+fdc": [66], "SE fdc+occ": [55, 70] },
  },
};
// Sentences on page 162 (2025) and page 150 (2023), read as text.
const ASSUMED = { assumption_price_growth: 2, assumption_real_pay_growth: 1.25, assumption_pay_growth: 3.275, assumption_real_discount: 1.5,
  assumption_real_return: 2.5,
  assumption_annuity_factor: 90 };

for (const [doc, t] of Object.entries(READ)) {
  const p = t.pages, three = (figure, rows, variant, page) => {
    for (const [place, cells] of Object.entries(rows)) cells.forEach((v, i) => put(doc, figure, place, variant(PAY[i % 3], i < 3 ? "men" : "women"),
      v / 100, page));
  };
  for (const sex of SEXES) {
    three("replacement_gross", t.gross, (pay) => `mandatory/pay-${pay}/${sex}`, p.gross);
    three("replacement_net", t.net, (pay) => `mandatory/pay-${pay}/${sex}`, p.net);
    for (const [place, age] of Object.entries(t.age)) put(doc, "retirement_age_normal", place, `starting-work/${sex}`, age, p.gross);
  }
  for (const part of ["public", "private-mandatory", "voluntary", "with-voluntary"]) three("replacement_gross", t[part], (pay) => `${part}/pay-${pay}/men`,
    p.parts);
  three("replacement_net", t.netVoluntary, (pay) => `with-voluntary/pay-${pay}/men`, p.netVoluntary);
  for (const [figure, rows, page] of [["pension_wealth_gross", t.wealthGross, p.wealthGross], ["pension_wealth_net", t.wealthNet, p.wealthNet]]) {
    three(figure, Object.fromEntries(Object.entries(rows).map(([k, c]) => [k, c.map((v) => v * 100)])), (pay, sex) => `mandatory/pay-${pay}/${sex}`, page);
  }
  for (const s of ["/low-growth", "/assumptions-2021"]) for (const [place, v] of Object.entries(t[s] ?? {})) {
    put(doc, "replacement_gross", place, `mandatory/pay-1/men${s}`, v / 100, p.scenario);
  }
  for (const [place, v] of Object.entries(t.pay)) put(doc, "average_pay", place, "average-worker", v, p.pay);
  for (const [place, kinds] of Object.entries(t.first)) for (const [kind, v] of Object.entries(kinds)) put(doc, "first_tier_value", place, kind, v / 100,
    p.first);
  for (const [figure, cells] of Object.entries(t.rules)) for (const [name, v] of Object.entries(cells)) {
    const [place, scheme] = name.split(" ");
    put(doc, figure, place, scheme, figure === "pay_ceiling" ? v : v / 100, p.rules);
  }
  put(doc, "contribution_rate_accounts", "SE", "occupational/above-ceiling", 0.3, p.above);
  for (const [when, rows, page] of [["retiring-now", t.now, p.now], ["starting-work", t.future, p.future]]) for (const [name, cells] of Object.entries(rows)) {
    const [place, scheme] = name.split(" ");
    ["scheme_age_early", "scheme_age_normal", "penalty_early", "bonus_late"].forEach((figure, i) => {
      const cell = cells[i], scale = i < 2 ? 1 : 100;
      if (cell === undefined) return;
      if (Array.isArray(cell)) cell.forEach((v, j) => put(doc, figure, place, `${when}/${scheme}/${["low", "high"][j]}`, v / scale, page));
      else put(doc, figure, place, `${when}/${scheme}`, cell / scale, page);
    });
  }
  for (const [figure, v] of Object.entries(ASSUMED)) put(doc, figure, "OECD", "all-countries", v / 100, p.assumptions);
  put(doc, "career_start_age", "OECD", "all-countries", 22, p.assumptions);
  put(doc, "birth_year", "OECD", "all-countries", doc === "pag-2025" ? 2002 : 2000, p.assumptions);
}

const rows = readCsv(readFileSync(new URL("../figures/oecd.csv", import.meta.url), "utf8")).filter((r) => r.doc !== "pag-service" &&
  (["DE", "AT", "NL", "FR", "SE", "DK"].includes(r.place) || r.variant === "all-countries"));
const wrong = [], seen = new Set();
for (const r of rows) {
  const key = [r.doc, r.figure, r.place, r.variant].join("|"), mine = expected.get(key);
  if (seen.has(key)) wrong.push(`recorded twice: ${key}`);
  seen.add(key);
  if (!mine) wrong.push(`recorded, not read by me: ${key} = ${r.value}`);
  else if (Math.abs(mine.value - Number(r.value)) > 1e-9) wrong.push(`${key}: recorded ${r.value}, read ${mine.value}`);
  else if (String(mine.page) !== r.page) wrong.push(`${key}: page ${r.page}, read on ${mine.page}`);
  if (r.about !== (r.doc === "pag-2025" ? "2024" : "2022")) wrong.push(`${key}: year ${r.about}`);
}
for (const key of expected.keys()) if (!seen.has(key)) wrong.push(`read, not recorded: ${key} = ${expected.get(key).value}`);
console.log(`${rows.length} rows compared, ${wrong.length} differences`);
if (wrong.length > 0) throw new Error(wrong.join("\n"));
