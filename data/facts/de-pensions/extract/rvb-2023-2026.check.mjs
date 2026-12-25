// Checks the rows of the pension reports 2023 to 2026: bookkeeping, rises, order of the variants, and tables of the reports that are not stored.
//   node data/facts/de-pensions/extract/rvb-2023-2026.check.mjs [all]     "all" also lists what is odd in the reports themselves
// Each line says what was compared, how often, and the largest distance. A distance that rounding cannot explain ends with exit code 1.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ACCOUNTS as KNOWN, MIDDLE, NINE, REPORTS, accounts, floorRows, historyRows, open, pairs, plain, range, said, table, textOf, years } from "./rvb-2023-2026.mjs";

const HOME = join(import.meta.dirname, ".."), GROUP = "rvb-2023-2026";
/** Lines of a CSV file as objects. */
function csv(file) {
  const [head, ...lines] = readFileSync(join(HOME, file), "utf8").trim().split("\n").map((l) => [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => m[1]?.replaceAll('""', '"') ?? m[2]));
  return lines.map((cells) => { if (cells.length !== head.length) throw new Error(`${file}: ${cells}`); return Object.fromEntries(head.map((h, i) => [h, cells[i]])); });
}

const rows = csv(`figures/${GROUP}.csv`), documents = csv(`documents/${GROUP}.csv`), names = new Map(readdirSync(HOME).filter((f) => /^names.*\.csv$/.test(f)).flatMap(csv).map((n) => [n.figure, n]));
const key = (doc, figure, about, variant = MIDDLE, place = "DE") => [doc, figure, place, variant, about].join(" ");
const values = new Map(rows.map((r) => [key(r.doc, r.figure, r.about, r.variant, r.place), Number(r.value)]));
const tests = new Map(), odd = [];

/** Two numbers that must agree within `room`. A missing one is an error, never a pass. */
function same(name, where, a, b, room) {
  const t = tests.get(name) ?? tests.set(name, { n: 0, worst: 0, wrong: [] }).get(name), distance = Math.abs(a - b);
  t.n += 1;
  if (distance > t.worst) t.worst = distance;
  if (!(distance <= room + 1e-9)) t.wrong.push(`${where}: ${a} and ${b}`);
}
const holds = (name, where, fine) => same(name, where, fine ? 1 : 0, 1, 0);

for (const r of rows) {
  const n = names.get(r.figure), form = /^-?\d+(\.\d+)?$/.test(r.value) && /^\d{4}(-07-01)?$/.test(r.about) && ["DE", "DE-W", "DE-E"].includes(r.place) && [...NINE, "actual"].includes(r.variant)
    && /^\d+$/.test(r.page) && n?.unit === r.unit && documents.some((d) => d.doc === r.doc);
  holds("every row has the agreed form", JSON.stringify(r), form);
  holds("every value lies within the limits of its name", JSON.stringify(r), n && Number(r.value) >= Number(n.min) && Number(r.value) <= Number(n.max));
}
holds("no figure stands twice", "", values.size === rows.length);

const INCOME = ["income_federal", "income_other_refunds", "income_from_miners", "income_interest", "income_other"], FOUR = ["income_compulsory", "income_unemployed", "income_children", "income_other_contributions"];
const SPENDING = ["spending_pensions", "spending_health", "spending_rehab", "spending_to_miners", "spending_miners_balance", "spending_klg", "spending_refunds", "spending_admin", "spending_other"];
const REFUNDS = ["income_floor_refund", "income_mothers_refund"], nearHalf = (n) => n * 0.5; // each number is rounded to one million

for (const report of REPORTS) {
  const doc = await open(report), d = `rvb-${report.year}`, { year, end, at } = doc, split = year > 2023, floor = year > 2024, last = year + 4;
  const get = (figure, about, variant, place) => values.get(key(d, figure, about, variant, place)), sum = (figures, about, variant) => figures.reduce((s, f) => s + get(f, about, variant), 0);

  // Accounts of the closed years and of the medium term, in millions.
  for (const [variant, list] of [["actual", range(year - 3, year - 1)], [MIDDLE, range(year, last)]]) for (const y of list) {
    const contributions = variant === MIDDLE && split ? FOUR : ["income_contributions"], income = [...contributions, ...INCOME, ...(variant === MIDDLE && floor ? REFUNDS : [])], where = `${d} ${y}`;
    same("items of income add up to the total", where, sum(income, y, variant), get("income_total", y, variant), nearHalf(income.length));
    same("items of spending add up to the total", where, sum(SPENDING, y, variant), get("spending_total", y, variant), nearHalf(SPENDING.length));
    same("income minus spending is the balance", where, get("income_total", y, variant) - get("spending_total", y, variant), get("balance", y, variant), 1);
    if (variant === "actual" && floor) same("parts of the federal money add up", where, sum(["income_federal_general", "income_federal_additional_raised"], y, variant), get("income_federal", y, variant), 1);
  }
  for (const y of range(year, last)) same("reserve divided by a month of own spending is the reserve in months", `${d} ${y}`, get("reserve", y) / get("month_own_spending", y), get("reserve_months", y), 0.0051);

  // A month of own spending is total spending less the general subsidy and all refunds, divided by twelve. Tested where the general subsidy is known.
  const own = (y, variant, general) => (get("spending_total", y, variant) - general - sum(["income_other_refunds", "income_from_miners", ...(variant === MIDDLE && floor ? REFUNDS : [])], y, variant)) / 12;
  same("reserve in months of the last closed year, own spending worked out", `${d} ${year - 1}`, get("reserve", year - 1, "actual") / own(year - 1, "actual", get("income_federal_general", year - 1, "actual")),
    get("reserve_months", year - 1, "actual"), 0.0055);
  const general = get("income_federal_general", year);
  same("month of own spending in the report's year, worked out (million euros)", `${d} ${year}`, own(year, MIDDLE, general), get("month_own_spending", year), 9);
  same("parts of the federal money in the text add up", `${d} ${year}`, general + get("income_federal_additional", year) + get("income_federal_raised", year), get("income_federal", year), 200);

  // Pension values and rises, for all variants printed.
  for (const variant of at.values ? NINE : [MIDDLE]) for (const y of range(year + 1, end)) {
    const place = (t) => (t < 2024 ? "DE-W" : "DE"), value = (t) => get("pension_value", `${t}-07-01`, variant, place(t));
    same("rise follows from the pension values", `${d} ${variant} ${y}`, value(y) / value(y - 1) - 1, get("pension_increase", `${y}-07-01`, variant, place(y)), 0.0000501);
  }

  // Order of the variants: more jobs never need a higher rate and never lower the level by more than timing and rounding explain.
  for (const pay of ["low", "middle", "high"]) for (const y of range(year, end)) {
    const [low, middle, high] = ["low", "middle", "high"].map((work) => get("contribution_rate", y, `pay-${pay}/work-${work}`));
    holds("low employment never needs a lower rate than high employment", `${d} pay-${pay} ${y}: ${low} and ${high}`, low >= high);
    if (low < middle || middle < high) odd.push(`${d} ${y}, pay ${pay}: rates ${low}, ${middle}, ${high} for low, middle, high employment`);
    if (!at.levels) continue;
    const levels = ["low", "middle", "high"].map((work) => get("level_before_tax", y, `pay-${pay}/work-${work}`));
    holds("low employment never gives a higher level than high employment", `${d} pay-${pay} ${y}: ${levels}`, levels[0] <= levels[2]);
    if (levels[0] > levels[1] || levels[1] > levels[2]) odd.push(`${d} ${y}, pay ${pay}: levels ${levels.join(", ")} for low, middle, high employment`);
    const euros = ["low", "middle", "high"].map((work) => get("pension_value", `${y}-07-01`, `pay-${pay}/work-${work}`));
    holds("more jobs never lower the pension value", `${d} pay-${pay} ${y}: ${euros}`, euros[0] <= euros[1] && euros[1] <= euros[2]);
  }
  for (const work of ["low", "middle", "high"]) for (const y of range(year, end)) if (at.values) {
    const euros = ["low", "middle", "high"].map((pay) => get("pension_value", `${y}-07-01`, `pay-${pay}/work-${work}`));
    holds("higher pay never lowers the pension value", `${d} work-${work} ${y}: ${euros}`, euros[0] <= euros[1] && euros[1] <= euros[2]);
  }

  // Pay and employment are easy to swap: pay moves the pension value most, jobs move the contribution rate most.
  const spread = (figure, about, by) => Math.abs(get(figure, about, by === "pay" ? "pay-high/work-middle" : "pay-middle/work-high") - get(figure, about, by === "pay" ? "pay-low/work-middle" : "pay-middle/work-low"));
  holds("jobs move the rate more than pay does, at the end", d, spread("contribution_rate", end, "work") > spread("contribution_rate", end, "pay"));
  if (at.values) holds("pay moves the pension value more than jobs do, at the end", d, spread("pension_value", `${end}-07-01`, "pay") > 3 * spread("pension_value", `${end}-07-01`, "work"));

  // The rate also stands in table B 1, and the middle variant once more in the table with the pension of 45 points.
  for (const page of at.accounts.slice(1)) for (const line of textOf(doc, page).split("\n")) if (/^Beitragssatz in (%|Prozent) /.test(line)) {
    line.trim().split(" ").slice(-5).forEach((cell, i) => same("rate in table B 1 and in the table of variants", `${d} ${year + i}`, Number(plain(cell, -2)), get("contribution_rate", year + i), 0));
  }
  for (const page of at.accounts.slice(1)) for (const line of textOf(doc, page).split("\n")) if (/^Änderung gegenüber Vorjahr /.test(line)) {
    line.trim().split(" ").slice(-5).forEach((cell, i) => same("printed change of the reserve", `${d} ${year + i}`, get("reserve", year + i) - get("reserve", year + i - 1, i ? MIDDLE : "actual"), Number(plain(cell)), 1));
  }
  const spoken = said(doc, "Für das Jahr \\d{4} wird ein (?:nominaler )?Lohnzuwachs in Höhe von ([\\d,]+) (?:%|Prozent) angenommen, der sich im Jahr \\d{4} (?:auf|mit) ([\\d,]+) (?:%|Prozent) "
    + "und im Jahr \\d{4} (?:auf|mit) ([\\d,]+) ");
  spoken.found.forEach((cell, i) => same("growth of pay in the text and in the table", `${d} ${year + i}`, Number(plain(cell, -2)), get("pay_growth", year + i), 0));
  for (const y of range(year, last)) for (const place of split && floor ? ["DE"] : ["DE-W", "DE-E"]) {
    same("employees with and without civil servants grow alike (0.1 points)", `${d} ${place} ${y}`, get("insured_employees_growth", y, MIDDLE, place), get("employees_growth", y), 0.00095);
  }
  const history = historyRows(doc);
  for (const y of range(year, end)) {
    const [rate, standard, level] = history[y];
    same("rate in the table with the pension of 45 points", `${d} ${y}`, Number(plain(rate, -2)), get("contribution_rate", y), 0);
    same("level in the table with the pension of 45 points", `${d} ${y}`, Number(plain(level, -2)), get("level_before_tax", y), 0);
    same("45 pension values are the printed pension (euros a month)", `${d} ${y}`, 45 * get("pension_value", `${y}-07-01`, MIDDLE, y < 2024 ? "DE-W" : "DE"), Number(plain(standard)), 0.51);
  }

  // Long run: items add up, and the years printed twice agree.
  const compare = (name, shown, figures, variants = [MIDDLE]) => { // tables in billions with one decimal against the rows in millions
    const cells = years(table(doc, shown).text, year, end, figures.length * variants.length);
    for (const y of range(year, end)) variants.forEach((variant, v) => figures.forEach((figures_, f) => {
      if (figures_) same(name, `${d} ${y} ${variant} ${figures_}`, Number(plain(cells[y][v * figures.length + f], 3)), sum([].concat(figures_), y, variant), 50 + (Array.isArray(figures_) ? 2 : 0));
    }));
  };
  if (at.longIncome) {
    for (const y of range(last + 1, end)) {
      const income = ["income_contributions", "income_federal", ...REFUNDS, "income_interest_refunds_other"], spending = ["spending_pensions", "spending_health", "spending_rehab", "spending_to_miners_all",
        "spending_admin", "spending_klg_refunds_other"];
      same("long run: items of income add up (rounded to 100)", `${d} ${y}`, sum(income, y), get("income_total", y), 300);
      same("long run: items of spending add up (rounded to 100)", `${d} ${y}`, sum(spending, y), get("spending_total", y), 350);
    }
    for (const y of range(year, last)) {
      same("combined items agree with the single ones (rounded to 100)", `${d} ${y} contributions`, get("income_contributions", y), sum(FOUR, y), 52);
      same("combined items agree with the single ones (rounded to 100)", `${d} ${y} other income`, get("income_interest_refunds_other", y), sum(INCOME.slice(1), y), 52);
      same("combined items agree with the single ones (rounded to 100)", `${d} ${y} to miners`, get("spending_to_miners_all", y), sum(["spending_to_miners", "spending_miners_balance"], y), 51);
      same("combined items agree with the single ones (rounded to 100)", `${d} ${y} small spending`, get("spending_klg_refunds_other", y), sum(["spending_klg", "spending_refunds", "spending_other"], y), 52);
    }
    compare("table in billions agrees with the rows", "longIncome", ["income_contributions", "income_federal", ...REFUNDS, "income_interest_refunds_other", "income_total"]);
    compare("table in billions agrees with the rows", "longSpending", ["spending_pensions", "spending_health", "spending_rehab", "spending_to_miners_all", "spending_admin", "spending_klg_refunds_other", "spending_total"]);
  }
  if (at.totals) {
    const work = NINE.slice(3, 6), long = years(table(doc, "federal").text, year, end, 7);
    compare("table in billions agrees with the rows", "totals", ["income_total", "spending_total", "reserve"], work);
    for (const y of range(year, end)) {
      const [west, east, both, subsidyWest, subsidyEast, subsidy, share] = long[y].map((c, i) => Number(plain(c, i < 6 ? 3 : -2)));
      same("balance of West and East add up (rounded to 100)", `${d} ${y}`, west + east, both, 150);
      same("federal money of West and East add up (rounded to 100)", `${d} ${y}`, subsidyWest + subsidyEast, subsidy, 150);
      same("federal money of the country in both tables", `${d} ${y}`, subsidy, get("income_federal", y), 50);
      same("balance follows from income and spending (rounded to 100)", `${d} ${y}`, get("income_total", y) - get("spending_total", y), get("balance", y), 150);
      same("federal share of all spending", `${d} ${y}`, get("income_federal", y) / get("spending_total", y), share, 0.00058);
    }
    // Tables B 2 and B 3: the same accounts for West and East, not stored.
    const land = { 2023: [[24], [25]], 2024: [[27, 28], [29]] }[year].map((pagesOfTable) => {
      const cut = { ...doc, pages: doc.pages.map((p) => ({ ...p, text: p.text.slice(Math.max(0, p.text.search(/Übersicht B [23] /))) })) }; // page 27 of 2024 starts with the end of B 1
      const lines = [[/^Erstattungen aus öffentlichen/, "income_other_refunds"], [/^Erstattungen in Wanderversicherung von/, "income_from_miners"], [/^Erstattungen in Wanderversicherung an/, "spending_to_miners"]];
      return accounts(cut, pagesOfTable, [...lines, ...KNOWN]);
    });
    for (const { figure, cells } of land[0]) cells.forEach((cell, i) => {
      const east = land[1].find((l) => l.figure === figure)?.cells[i];
      same("West and East add up to the country, every item", `${d} ${figure} ${year + i}`, Number(plain(cell)) + Number(plain(east)), get(figure, year + i), 1.5);
    });
  }
  if (at.reserves) {
    const cells = pairs(table(doc, "reserves").text, year, end);
    for (const y of range(year, last)) {
      same("reserve in both tables (rounded to 10)", `${d} ${y}`, Number(plain(cells[y][4], 3)), get("reserve", y), 5);
      same("reserve in months in both tables", `${d} ${y}`, Number(plain(cells[y][13])), get("reserve_months", y), 0);
    }
  }

  // The ageing factor: a quarter of the change of the ratio, one year later. Section 68 (4).
  if (at.ageing) for (const y of range(year, end)) {
    const ratio = (t) => get("pensioners_per_contributor", t);
    same("pensioners divided by contributors is the ratio", `${d} ${y}`, get("equivalent_pensioners", y) / get("equivalent_contributors", y), ratio(y), 0.000076); // all three rounded
    if (y >= year + 2) same("ageing factor follows from the ratio", `${d} ${y}`, 1 + 0.25 * (1 - ratio(y - 1) / ratio(y - 2)), get("ageing_factor", `${y}-07-01`), 0.0001);
  }
  if (at.floor) {
    const list = floorRows(doc).map((r) => ({ ...r, year: Number(r.year) })), n = (x) => Number(plain(x)), half = (now, before) => (n(now) + n(before)) / 2;
    for (const [i, r] of list.entries()) {
      if (r.year >= year) same("pension value in the table without the floor", `${d} ${r.year}`, n(r.value), get("pension_value", `${r.year}-07-01`), 0);
      const before = list[i - 1];
      if (!before) continue;
      if (r.average) same("averages of the year are half old, half new", `${d} ${r.year}`, half(r.value, before.value), n(r.average), 0.0051);
      if (r.average) same("averages of the year are half old, half new", `${d} ${r.year} without the floor`, half(r.other, before.other), n(r.otherAverage), 0.0051);
      const gap = Math.max(0, 1 - half(r.other, before.other) / half(r.value, before.value));
      same("gap follows from the values of 1 July", `${d} ${r.year}`, gap, get("floor_gap", r.year), 0.000051);
      if (r.year > last) continue;
      const base = sum(["spending_pensions", "spending_health", "spending_to_miners"], r.year) - get("income_mothers_refund", r.year);
      same("federal refund is the gap times pensions, health and refund to the miners, without mothers' pensions (million euros)", `${d} ${r.year}`, gap * base, get("income_floor_refund", r.year), 6);
    }
  }

  // Average pay is the provisional value: the value of two years before, raised by twice its growth. Its yearly growth must fit the growth of pay.
  for (const y of range(year + 3, end)) {
    const g = (t) => get("pay_growth", t), rule = ((1 + g(y - 2)) * (1 + 2 * g(y - 2))) / (1 + 2 * g(y - 3)), pay = (t) => get("average_pay", t, MIDDLE, year < 2026 && t < 2026 ? "DE-W" : "DE");
    same("average pay grows as the provisional value of section 69 (2) does", `${d} ${y}`, pay(y) / pay(y - 1), rule, 0.0021);
  }
  for (const y of range(year, end)) holds("income limits are multiples of 600 euros a year", `${d} ${y}`, get("ceiling", y, MIDDLE, y < 2025 ? "DE-W" : "DE") % 600 === 0);
  odd.push(`${d}: reserve grows by more than the balance: ${range(year - 2, last).map((y) => {
    const r = (t) => get("reserve", t, t < year ? "actual" : MIDDLE);
    return `${y} ${Math.round(r(y) - r(y - 1) - get("balance", y, y < year ? "actual" : MIDDLE))}`;
  }).join(", ")} million`);
}

// The same closed year in several reports.
for (const r of rows.filter((x) => x.variant === "actual")) for (const other of rows) {
  if (other.doc <= r.doc || other.variant !== "actual" || other.figure !== r.figure || other.about !== r.about || other.place !== r.place) continue;
  const words = r.note.startsWith("text") || other.note.startsWith("text"); // rounded in the text
  same(`closed years agree between reports${words ? ", rounded in the text" : ""}`, `${r.figure} ${r.about}: ${r.doc} and ${other.doc}`, Number(r.value), Number(other.value), words ? 50 : 0);
}

let wrong = 0;
for (const [name, t] of tests) {
  wrong += t.wrong.length;
  console.log(`${t.wrong.length ? "NOT" : "ok "} ${name}: ${t.n} times, largest distance ${+t.worst.toFixed(6)}`);
  t.wrong.slice(0, process.argv[2] === "all" ? Infinity : 6).forEach((w) => console.log(`      ${w}`));
}
if (process.argv[2] === "all") console.log(`\nOdd in the reports themselves:\n  ${odd.join("\n  ")}`);
console.log(`\n${rows.length} rows, ${[...tests.values()].reduce((s, t) => s + t.n, 0)} comparisons, ${wrong} not explained by rounding, ${odd.length} oddities ("all" lists them)`);
process.exitCode = wrong ? 1 : 0;
