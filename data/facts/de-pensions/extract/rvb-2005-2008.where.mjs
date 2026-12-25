// Where everything stands in the pension reports of 2005 to 2008. Read by rvb-2005-2008.mjs.
//
// These PDFs give a table column by column, in blocks. An order such as "Y1-5 a1-5 bc1-2" says which cell comes next: column Y for years 1 to 5, column a for
// years 1 to 5, then b and c of year 1, then b and c of year 2; x10 skips ten numbers. Year 1 is the year of the report.

export const MIDDLE = "pay-middle/work-middle", STEPS = ["low", "middle", "high"];
export const german = (text) => Number(text.replace(/[. ]/g, "").replace(",", "."));
const share = (text) => german(text) / 100, million = (text) => german(text) * 1000;

/** The same columns for three blocks of five years. */
const fives = (columns) => [1, 6, 11].flatMap((a) => [...columns].map((c) => `${c}${a}-${a + 4}`)).join(" ");
const SPENDING = "abcdefghi1-5", INCOME = "abcdef1 abcde2-3 f2-3 abcde4-5 f4-5", EAST = "abcdefhi1 abcdef2 g1-2 h2 abcdefgh3 i2-3 abcdefgh4-5 i4-5";
const FEDERAL = "Y1-5 a1-5 b1-5 Y6-10 a6-10 b6-10 c1-10 d1-5 e1-5 d6-10 e6-10 Y11-15 a11-15 b11-15 c11-15 d11-15 e11-15 f1-15 g1-15";
export const ORDER = { income: INCOME, spending: SPENDING, rates: fives("Yabcdefghi"), long: fives("Yabcdefghi"), ageing: "Y1-15 a1-15 b1-15 c1-15 d1-15" };

export const REPORTS = {
  2005: {
    paper: "16/905", url: "https://dserver.bundestag.de/btd/16/009/1600905.pdf", published: "2006-03-09",
    basis: "economic assumptions of the Jahreswirtschaftsbericht 2006 for 2005 and 2006 and of 19 October 2005 for 2007 to 2009; law in force plus cabinet decisions",
    page: { germany: 18, west: 19, east: 20, rates: 24, level: 25, long: 26, federal: 27, growth: 29, parts: 29, pay: 30, employees: 31, ageing: 35, values: 40, income: 72, spending: 73 },
    table: { pay: "B 12", ageing: "B 15", growth: "table in the text", parts: "table in the text" },
    order: {
      westSpending: SPENDING, eastIncome: "abcdef1 abcd2-3 e2-3 f2-3 abcde4-5 f4-5", eastSpending: "abcdefh1 abcdef2 g1-2 h2 i1-2 abcdefh3 abcdef4 g3-5 h4 abcdefh5 i3-5",
      level: "Y1-5 r1-5 s1-5 l1-5 x10 Y6-10 r6-10 s6-10 l6-10 x20 Y11-15 r11-15 s11-15 l11-15 x15", pay: fives("Ypvbm"), growth: "Yabu1-5", parts: "Ywecd1-5",
      federal: "Y1-5 a1-5 Y6-10 a6-10 Y11-15 a11-15 b1-15 c1-15 d1-5 e1-5 d6-15 e6-15 f1-15 g1-15",
    },
    federalGap: 400, // table B 10 is printed that way (picture of page 27)
    // Rows of the annex table that hold the general pension insurance, counted in the order of the text.
    closed: { income: [1, 4, 5, 10, 17, 18, 19], spending: [1, 4, 9, 10, 11, 12, 13, 14, 15, 16, 17], assets: [1, 4, 5, 6] },
    notes: {
      "income_contributions 2006": "about 9,500 of it once, from earlier due dates (page 8)", average_pay: "without one-euro jobs",
      income_federal_region: "the printed parts add up to as much as 400 more than Germany",
      "income_federal 2008": "600 of it once, put in by the model to keep the rate at 19.9% (page 28)",
    },
  },
  2006: {
    paper: "16/3700", url: "https://dserver.bundestag.de/btd/16/037/1603700.pdf", published: "2006-12-05",
    basis: "economic assumptions of 20 October 2006; law in force plus bills on their way through parliament",
    page: { germany: 18, west: 19, east: 20, rates: 24, level: 25, long: 26, federal: 27, growth: 29, parts: 29, pay: 30, employees: 31, ageing: 35, values: 40, income: 72, spending: 73 },
    table: { pay: "B 12", ageing: "B 15", growth: "table in the text", parts: "table in the text" },
    order: {
      westSpending: SPENDING, eastIncome: INCOME, eastSpending: EAST, pay: fives("Ypvbm"), growth: "Y1-5 a1-5 b1-5 u1-5", parts: "Y1-5 w1-5 e1-5 c1-5 d1-5",
      level: "Y1-5 r1-5 Y6-10 r6-10 s1-10 l1-10 x20 Y11-15 r11-15 s11-15 l11-15 x25",
      federal: "Y1-5 a1-5 b1-5 c1-5 d1-5 e1-5 f1-5 g1-5 Y6-10 a6-10 b6-10 c6-10 d6-10 e6-10 Y11-15 a11-15 b11-15 c11-15 d11-15 e11-15 f6-15 g6-15",
    },
    closed: { income: [1, 4, 5, 10, 17, 18, 19], spending: [1, 4, 10, 12, 13, 14, 15, 16, 17, 18, 19], assets: [1, 2, 3, 4] },
    notes: { "income_contributions 2006": "about 10,500 of it once, from earlier due dates (page 17)" },
  },
  2007: {
    paper: "16/7300", url: "https://dserver.bundestag.de/btd/16/073/1607300.pdf", published: "2007-11-22",
    basis: "economic assumptions of 25 October 2007; law in force plus bills on their way through parliament",
    page: { germany: 19, west: 20, east: 21, rates: 25, level: 26, long: 27, federal: 28, growth: 30, parts: 31, pay: 32, employees: 31, ageing: 36, values: 41, income: 72, spending: 73 },
    table: { pay: "B 14", ageing: "B 17", growth: "B 12", parts: "B 13" },
    order: {
      westSpending: "abcdefgh1-2 i1-2 abcdefghi3-5", eastIncome: INCOME, eastSpending: "abcdefgh1-2 i1-2 abcdefgh3-5 i3-5", federal: FEDERAL,
      level: "Y1-10 r1-10 Y11-15 r11-15 s1-15 l1-15 x45", pay: fives("Ypvbm"), growth: "Y1-5 a1-5 b1-5 u1-5", parts: "Y1-5 w1-5 e1-5 cd1-5",
    },
    closed: { income: [1, 4, 5, 6, 17, 18, 19], spending: [1, 4, 10, 12, 13, 14, 15, 16, 17, 18, 19], assets: [1, 2, 3, 4] },
    notes: { pay_growth_average: "average pay in table B 14 grows by 2.6% a year" },
  },
  2008: {
    oddRates: 2020, // table B 7 prints 19.8 for low pay with low employment, 20.2 and 20.0 beside it (picture of page 23)
    paper: "16/11060", url: "https://dserver.bundestag.de/btd/16/110/1611060.pdf", published: "2008-11-21",
    basis: "economic assumptions of 16 October 2008; law in force plus bills and regulations on their way",
    page: {
      germany: 18, west: 19, east: 20, rates: 23, level: 24, long: 25, federal: 26, growth: 28, parts: 29, months: 30, pay: 31, employees: 30, ageing: 35, values: 40, income: 72, spending: 73,
    },
    table: { pay: "B 15", ageing: "B 18", growth: "B 12", parts: "B 13" },
    order: {
      westSpending: SPENDING, eastIncome: INCOME, eastSpending: EAST, federal: FEDERAL, level: "Y1-5 r1-5 Y6-10 r6-10 Y11-15 r11-15 s1-15 l1-15 x45",
      pay: "Y1-15 p1-15 v1-15 b1-15 m1-15", growth: "Y1-5 a1-5 b1-5 u1-5", parts: "Y1-5 w1-5 e1-5 cd1-5",
    },
    closed: { income: [1, 4, 5, 10, 17, 18, 19], spending: [1, 4, 10, 12, 13, 14, 15, 16, 17, 18, 19], assets: [1, 2, 3, 4] },
    notes: { "spending_total 2007": "holds two negative items below the limits of names.csv, which have no line here: other spending -47 and care insurance -1" },
  },
};

/** Lines of the accounts in the order of the tables. */
export const ITEMS = {
  income: ["income_contributions", "income_federal", "income_other_refunds", "income_from_miners", "income_interest", "income_other"],
  spending: ["spending_pensions", "spending_health", "spending_rehab", "spending_to_miners", "spending_miners_balance", "spending_klg", "spending_refunds", "spending_admin",
    "spending_other"],
  assets: ["reserve", "reserve_change", "month_own_spending", "reserve_months"],
  closedIncome: ["income_contributions", "income_federal", "income_other_refunds", "income_from_miners", "income_interest", "income_branch_transfer", "income_other"],
  closedSpending: ["spending_pensions", "spending_to_miners", "spending_rehab", "spending_health", "spending_care", "spending_klg", "spending_refunds",
    "spending_miners_balance", "spending_admin", "spending_branch_transfer", "spending_other"],
  closedAssets: ["balance", "assets_total", "reserve", "assets_admin"],
};

const ROUNDED = "text; rounded to 100 million", N = "([\\d,]+)", re = (text) => new RegExp(text.replaceAll("#", N).replaceAll("@", "(\\d{4})"));
const middle = (figure, place, about, value, note) => [figure, place, MIDDLE, about, value, note], closed = (figure, about, value, note) => [figure, "DE", "actual", about, value, note];
const byPay = (place, about, values, note) => STEPS.map((step, i) => ["pay_growth_average", place, `pay-${step}/work-middle`, about, values[i], note(step)]);

const years = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => Number(from) + i);

/** Sentences with numbers. `on` is the page in the reports of 2005, 2006, 2007 and 2008. In a pattern, # is a number and @ a year. */
export const SAID = [
  { on: [16, 15, 16, 16],
    find: re("Bundeszuschuss lag im Jahre @ mit (?:gut |knapp )?# Mrd\\. Euro .*?betrug im Jahr \\d{4} (?:fast )?# Mrd\\. Euro\\. Weitere (?:rd\\. |knapp )?# Mrd\\. Euro"),
    gives: ([, year, general, additional, raised]) => [closed("income_federal_general", year, million(general), ROUNDED),
      closed("income_federal_additional", year, million(additional), ROUNDED), closed("income_federal_raised", year, million(raised), ROUNDED)] },
  { on: [16, 15, 16], find: re("Beitragssätze haben sich @ sowohl bei der [^()]*\\(# Prozent\\)"), gives: ([, year, rate]) => [closed("contribution_rate", year, share(rate), "text")] },
  { on: [, , , 16], find: re("der Beitragssatz @ in der allgemeinen Rentenversicherung um 0,4 Prozentpunkte auf # Prozent erhöht"),
    gives: ([, year, rate]) => [closed("contribution_rate", year, share(rate), "text")] },
  { on: [19, 17, 18, 17], find: re("Ende @ (?:hatte die allgemeine Rentenversicherung eine Nachhaltigkeitsrücklage von|betrug sie noch) [\\d,]+ Mrd\\. Euro entsprechend # Monatsausgaben"),
    gives: ([, year, months]) => [closed("reserve_months", year, german(months), "text")] },
  { on: [33, 34, 35, 34], find: re("Diese Beiträge werden sich in Deutschland im Jahr @ auf rd\\. # Mrd\\. Euro"),
    gives: ([, year, sum]) => [middle("income_children", "DE", year, million(sum), `${ROUNDED}; part of income_contributions`)] },
  { on: [, , 35, 34], find: re("Für das Jahr @ beläuft sich der allgemeine Bundeszuschuss auf rd\\. # Mrd\\. Euro.*?Im Jahr \\d{4} beträgt er rd\\. # Mrd\\. Euro"),
    gives: ([, year, west, east]) => [middle("income_federal_general_region", "DE-W", year, million(west), ROUNDED), middle("income_federal_general_region", "DE-E", year, million(east), ROUNDED)] },
  { on: [34, 34, 35, 34], find: re("(?:beträgt für das|Für das) Jahr @(?: beträgt er)? rd\\. # Mrd\\. Euro"),
    gives: ([, year, sum]) => [middle("income_federal_additional", "DE", year, million(sum), ROUNDED)] },
  { on: [34, 34, 35, 34], find: re("Diese Mittel betragen im Jahr @ rd\\. # Mrd\\. Euro"), gives: ([, year, sum]) => [middle("income_federal_raised", "DE", year, million(sum), ROUNDED)] },
  { on: [29, 30], find: re("die sich von # Prozent im Jahr @ bis @ auf # Prozent erhöhen"),
    gives: ([, low, from, to, high]) => [middle("pay_growth", "DE-W", from, share(low), `text; rises from year to year until ${to}`), middle("pay_growth", "DE-W", to, share(high), "text")] },
  { on: [, , 30, 28], find: re("im Jahr @ eine Zuwachsrate von # Prozent angenommen\\. Diese steigt im Zeitraum bis zum Jahr @ gleichmäßig auf # Prozent"),
    gives: ([, from, low, to, high]) => [middle("pay_growth", "DE-W", from, share(low), `text; rises evenly until ${to}`), middle("pay_growth", "DE-W", to, share(high), "text; stays there")] },
  { on: [24, 24, 25, 23],
    find: re("mittleren Variante von @ bis @ in Höhe von # Prozent in den alten Ländern\\. Die Zuwachsrate der mittleren Variante \\(Mittelfristrechnung\\) wird ab @ in der unteren "
      + "Variante um einen Punkt vermindert bzw\\. in der oberen Variante um einen Punkt erhöht"),
    gives: ([, from, to, average]) => byPay("DE-W", to, [share(average) - 0.01, share(average), share(average) + 0.01],
      (step) => `${{ low: "middle variant minus one point, as the text says", middle: "text", high: "middle variant plus one point, as the text says" }[step]}; average of ${from} to ${to}`) },
  { on: [29, 31, 31, 29], find: re("lichen Lohnzuwachsraten von (?:durchschnittlich )?# Prozent \\(untere Variante\\), # Prozent \\(mittlere Variante\\) (?:und|bzw\\.) # Prozent \\(obere Variante"),
    gives: ([, ...three], first) => byPay("DE-E", first + 14, three.map(share), () => `text; average of ${first + 5} to ${first + 14}`) },
  { on: [30, 31, 31, 29], find: re("ergibt sich (?:von|im Zeitraum) @ bis @ aus der Minderung bzw\\. Erhöhung der Zuwachsraten (?:der Beschäftigung )?der mittleren Variante um # Prozentpunkte"),
    gives: ([, from, to, step], first) => [middle("employees_growth_step", "DE", from, share(step), `text; low and high variant from ${from} to ${to}, then shrinking until ${first + 14}`)] },
  { on: [, 36], find: re("bis zum Jahr @ insgesamt nicht realisierte Negativanpassungen im Westen in Höhe von # Prozent und im Osten in Höhe von # Prozent"),
    gives: ([, year, west, east]) => [["DE-W", west], ["DE-E", east]].map(([place, cut]) => middle("catch_up_factor", place, `${year}-07-01`, 1 - share(cut), `text; printed as ${german(cut)}% of cuts not made`)) },
  { on: [, 35], find: re("im Jahr @ um # Prozent \\(# Prozent\\) und im Jahr @ um weitere # Prozent \\(# Prozent\\) gekürzt werden müssen"),
    gives: ([, y1, w1, e1, y2, w2, e2]) => [["DE-W", w1, w2], ["DE-E", e1, e2]].flatMap(([place, a, b]) => [
      ["catch_up_factor", place, "actual", `${y1}-07-01`, 1 - share(a), `text; without the guarantee a cut of ${german(a)}%`],
      ["catch_up_factor", place, "actual", `${y2}-07-01`, Number(((1 - share(a)) * (1 - share(b))).toFixed(4)), `our product; without the guarantee a further cut of ${german(b)}%`]]) },
  { on: [, , 36, 35], find: /mittleren Variante (0,\d{4}) (?:im Westen|in den alten Ländern), (0,\d{4}) (?:im Osten|in den neuen Ländern)/,
    gives: ([, west, east], first) => [["DE-W", west], ["DE-E", east]].map(([place, factor]) => ["catch_up_factor", place, "actual", `${first}-07-01`, german(factor), "text; cuts of 2005 and 2006, made up from 2011 on"]) },
  { on: [35], find: /von 100 000 in 2004 auf (200 000) ab (2008) ansteigt/,
    gives: ([, people, from], first) => [middle("net_migration_assumed", "DE", first + 14, german(people), `text; reached in ${from}; foreigners only, about 500,000 ethnic Germans in 2004 to 2019 come on top`)] },
  { on: [, 8, 8, 8], find: /wird ab (2010) eine jährliche Nettozuwanderung von insgesamt (200 000) Personen/,
    gives: ([, from, people], first) => [middle("net_migration_assumed", "DE", first + 14, german(people), `text; from ${from} on`)] },
  { on: [36, 36, 37, 36], find: re("bis zum Jahr @ eine Erhöhung der Lebenserwartung .*?Männern um .{1,20}?auf (?:rd\\. )?# Jahre und bei gleichaltrigen Frauen um .{1,30}?auf (?:rd\\. )?# Jahre"),
    gives: ([, year, men, women]) => [middle("life_expectancy_65_men", "DE", year, german(men), "text"), middle("life_expectancy_65_women", "DE", year, german(women), "text")] },
  { on: [30], find: re("mittleren Beschäftigungsvariante wird zwischen @ und @ eine jährliche Wachstumsrate von \\+ # Prozent"),
    gives: ([, from, to, rate], first) => years(from, Math.min(to, first + 14)).map((year) => middle("employees_growth", "DE", year, share(rate), `text; the same rate every year from ${from} to ${to}`)) },
  { on: [34], find: re("ab dem Jahr @ in (fünf) Schritten zu jeweils # Prozent nachgeholt"),
    gives: ([, from, , step]) => years(from, Number(from) + 4).map((year) => middle("skipped_cut_made_up", "DE", `${year}-07-01`, share(step), "text; a rule of the model, not yet law")) },
  { on: [, , 29], find: re("Beitragssatzes zur Arbeitsförderung auf # Prozent ab dem 1\\. Januar @"),
    gives: ([, rate, year]) => [middle("unemployment_insurance_rate", "DE", year, share(rate), "text; from 1 January")] },
  { on: [, , 29], find: re("Beitragssatzes zur sozialen Pflegeversicherung auf # Prozent ab dem 1\\. Juli @"),
    gives: ([, rate, year]) => [middle("care_rate_from_july", "DE", year, share(rate), "text")] },
  { on: [, , , 27], find: re("Krankenversicherung auf # Prozent und des allgemeinen Beitragssatzes auf # Prozent ab dem 1\\. Januar @"),
    gives: ([, shared, rate, year]) => [middle("health_rate", "DE", year, share(rate), `text; from 1 January; ${german(shared)} points are shared equally, the rest is paid by the employee alone`)] },
  { on: [, , , 27], find: re("Arbeitsförderung auf # Prozent vom 1\\. Januar @ bis zum 30\\. Juni @ und auf # Prozent ab dem 1\\. Juli @"),
    gives: ([, low, from, to, high]) => [middle("unemployment_insurance_rate", "DE", from, share(low), "text"),
      middle("unemployment_insurance_rate", "DE", to, share(low), `text; until 30 June, then ${german(high)}%`), middle("unemployment_insurance_rate", "DE", Number(to) + 1, share(high), `text; from 1 July ${to} on`)] },
];

/** Names missing in names.csv. One that another group has defined by now is not written again. */
export const NEW_NAMES = [
  ["reserve_change", "million euros", -80000, 80000, "change of the reserve against the end of the year before (Änderung gegenüber Vorjahr)"],
  ["pay_growth_average", "share", -0.05, 0.12, "average yearly growth of pay over the years after the medium term, up to the year in `about`"],
  ["employees_growth_step", "share", 0, 0.02, "how far the low and the high variant of yearly growth of employees are from the middle one"],
  ["employees_level_region", "thousand persons", 3000, 45000, "employees in West or East Germany in the long-run assumption"],
  ["income_federal_general_region", "million euros", 3000, 400000, "general subsidy, section 213 (2), part for West or East Germany"],
  ["income_federal_region", "million euros", 5000, 500000, "general and additional federal subsidies together, part booked in West or East Germany"],
  ["contributors_growth", "share", -0.08, 0.08, "growth of the number of insured people who pay contributions (beitragspflichtige Versichertenzahl), without the effect of one-euro jobs"],
  ["health_subsidy_rate", "share", 0.04, 0.12, "what the pension insurance pays towards pensioners' health insurance, as a share of the pension (KVdR-Zuschuss in %)"],
  ["federal_share_of_spending", "share", 0.1, 0.5, "general and additional federal subsidies together, divided by all spending"],
  ["income_branch_transfer", "million euros", 0, 20000, "transfer between the insurances of workers and of salaried employees, section 218, until 2005; stands in income and in spending"],
  ["spending_branch_transfer", "million euros", 0, 20000, "the same transfer on the side of spending"],
  ["assets_total", "million euros", 0, 400000, "all assets at the end of the year (Vermögen am Jahresende)"],
  ["assets_admin", "million euros", 0, 50000, "part of the assets used for administration (Verwaltungsvermögen)"],
  ["net_standard_pension_month", "euros a month", 500, 3000, "monthly pension with 45 points on 1 July after the pensioner's own contributions to health and care insurance, before tax (verfügbare Eckrente)"],
  ["skipped_cut_made_up", "share", 0, 0.02, "part of a yearly rise that the report's model withholds to make up for cuts that were skipped before"],
];
