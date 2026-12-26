// Figures that stand in sentences or small tables, typed by hand. The last column is what has to stand on the page, so a slip is found.
import { add, problems, text } from "./read.mjs";

const A = "all/both/", at = (doc, figure, page) => (rows) => rows.map(([variant, about, value, words, note]) => [doc, figure, variant, about, value, page,
  words, note]);
const quintiles = (kind, values) => values.map((v, i) => [`fifth-${i + 1}/both/${kind}`, 2021, v, values.map((x) => x.toLocaleString("de-DE")).join(" "),
  "median of this fifth of the group"]);

export const TYPED = [
  // Civil servants
  ...at("btd-21-1040", "civil_servant_appointments", 21)([[`${A}federal`, 2018, 5400, "2018 2,2 3,3 5,4"], [`${A}federal`, 2019, 8400, "2019 3,5 4,9 8,4"],
    [`${A}federal`, 2020, 8700, "2020 3,7 5,1 8,7"],
    [`${A}federal`, 2021, 10600, "2021 4,7 5,9 10,6"], [`${A}federal`, 2022, 9900, "2022 4,3 5,6 9,9"]].map((r) => [...r,
      "civil servants and judges of the federal state itself, without soldiers"])),
  ...at("pensioners-2024", "civil_pension_spending", 1)([[`${A}own`, 2022, 53400, "53,4 Milliarden"], [`${A}own`, 2023, 54800, "54,8 Milliarden"],
    [`${A}survivors`, 2023, 8600, "8,6 Milliarden"]]),
  ...at("pensioners-2025", "civil_pension_spending", 1)([[`${A}own`, 2024, 56900, "56,9 Milliarden"], [`${A}survivors`, 2024, 9000, "9,0 Milliarden"]]),
  ...at("pensioners-2026", "civil_pension_spending", 1)([[`${A}own`, 2025, 60900, "60,9 Milliarden"], [`${A}survivors`, 2025, 9600, "9,6 Milliarden"]]),
  ...at("btd-20-14086", "civil_pension_spending", 28)([[`${A}states`, 2022, 38400, "Landesbereich 38,4"], [`${A}towns`, 2022, 5100,
    "Kommunaler Bereich 5,1"], [`${A}social-insurance`, 2022, 900, "Sozialversicherung4 0,9"],
    [`${A}railway`, 2022, 3400, "Bundeseisenbahnvermögen 3,4"], [`${A}post`, 2022, 6800, "Postnachfolgeunternehmen2 6,8"], [`${A}other-federal`, 2022, 300,
      "Übrige Bundesbereiche3 0,3"],
    [`${A}health`, 2022, 13400, "13,4 Milliarden", "support with health costs, on top of pensions"]]),
  ...at("btd-20-14086", "civil_pension_spending", 27)([[`${A}federal-civil-servants`, 2022, 3500, "Richter 3,5"], [`${A}federal-soldiers`, 2022, 3300,
    "Berufssoldaten 3,3"]]),
  ...at("council-2023", "civil_pension_share_of_output", 21)([[`${A}all`, 2022, 0.017, "2022 bei 1,7 %"], [`${A}forecast`, 2080, 0.022, "2,2 % des BIP"]]),
  ...at("pensioners-2025", "civil_pensioners", 1)([[`${A}own`, "2025-01-01", 1418800, "1 418 800"], [`${A}survivors`, "2025-01-01", 382100, "382 100"]]),
  ...at("pensioners-2026", "civil_pensioners", 1)([[`${A}own`, "2026-01-01", 1427200, "1 427 200"], [`${A}survivors`, "2026-01-01", 382000, "382 000"]]),
  ...at("pensioners-2025", "civil_pension_month", 1)([[`${A}own`, "2025-01-01", 3416, "3 416 Euro"]]),
  ...at("pensioners-2026", "civil_pension_month", 1)([[`${A}own`, "2026-01-01", 3576, "3 576 Euro"], [`${A}own`, "2016-01-01", 2782, "2 782 Euro"]]),
  ...at("pensioners-2025", "civil_pension_starts", 1)([[`${A}all`, 2024, 55900, "55 900"]]),
  ...at("pensioners-2026", "civil_pension_starts", 1)([[`${A}all`, 2025, 54500, "54 500"]]),
  ...at("pensioners-2026", "civil_pension_start_share", 1)([[`${A}at-age-limit`, 2025, 0.32, "gingen 32 %"], [`${A}later`, 2025, 0.06, "6 % schoben"],
    [`${A}early`, 2025, 0.43, "wurden 43 %"], [`${A}disabled`, 2025, 0.18, "Weitere 18 %"],
    [`${A}other`, 2025, 0.02, "übrigen 2 %"]]),
  ...at("pensioners-2026", "civil_pension_start_age", 1)([[`${A}at-age-limit`, 2025, 66, "66,0 Jahren"], [`${A}later`, 2025, 67.5, "67,5 Jahre"],
    [`${A}at-special-age-limit`, 2025, 60.5, "60,5 Jahren"], [`${A}early`, 2025, 64, "64,0 Jahren"],
    [`${A}disabled`, 2025, 55.6, "55,6 Jahren"]]),
  ...at("council-2023", "income_against_employees", 87)([["44-66/men/civil-servants", 2017, 1.12, "112 %"], ["44-66/men/professionals", 2017, 1.61, "161 %"],
    ["44-66/men/with-staff", 2017, 1.23, "123 %"]]
    .map((r) => [...r, "gross income of a year against employees with social insurance; Haan and others 2017"])),

  // Self-employed: who is insured already
  ...at("btd-21-6666", "self_employed_insured", 3)([[`${A}artists`, 2024, 172683, "172.683"], [`${A}craftsmen`, 2024, 62727, "62.727"], [`${A}other-by-law`,
    2024, 74362, "74.362"], [`${A}on-request`, 2024, 19751, "19.751"],
    [`${A}farmers`, 2024, 149306, "149.306"], [`${A}professionals`, 2023, 411183, "411.183"], [`${A}all`, 2024, 890012, "890.012",
      "sum of the rows; professionals are of 2023"]]),
  ...at("bmas-643", "self_employed_insured", 61)([[`${A}public-by-law`, 2021, 312186, "312.186"], [`${A}on-request`, 2021, 18547, "18.547"], [`${A}farmers`,
    2021, 160161, "160.161"], [`${A}professionals`, 2021, 478108, "478.108"],
    [`${A}all`, 2021, 969002, "969.002"]]),
  ...at("bmas-643", "self_employed_insured_share", 61)([["15-64/both/all", 2021, 0.311, "31,1%",
    "rather too high, says the study: some members of professional schemes are employees"]]),
  ...at("bmas-643", "self_employed_insured_share", 60)([["15-64/both/all", 2015, 0.27, "27,0 Prozent"], ["15-64/both/all", 2017, 0.275, "27,5 Prozent"],
    ["15-64/both/all", 2019, 0.289, "28,9 Prozent"]]),
  ...at("btd-21-6666", "self_employed_not_insured", 4)([[`${A}main-job`, 2021, 2150000, "2,15 Millionen"]]),
  ...at("council-2023", "self_employed_not_insured", 29)([[`${A}main-and-side-job`, 2021, 3000000, "3,0 Millionen",
    "from the ministry (BMAS 2021); the text does not say main job"]]),
  ...at("btd-21-6666", "self_employed_side_job", 3)([["all/both/all", 2025, 554000, "554 Tsd."], ["all/women/all", 2025, 241000, "241 Tsd."], ["all/men/all",
    2025, 313000, "313 Tsd."]]),
  // Self-employed: new ones
  ...at("bmas-643", "self_employed_entries", 34)([[`${A}all`, 2022, 461000, "461.000"], [`${A}alone`, 2022, 314000, "314.000"], [`${A}with-staff`, 2022,
    147000, "147.000"], [`${A}all`, 2011, 754000, "754.000"], [`${A}all`, 2006, 700000, "700.000"]]),
  ...at("bmas-643", "self_employed_entry_share", 37)([["15-24", 0.076, "8,5%\\* 7,6%\\*"], ["25-39", 0.288, "26,7% 28,8%"], ["40-49", 0.162, "15,3% 16,2%"],
    ["50-54", 0.056, "9,2% 5,6%\\*"], ["55-59", 0.076, "8,9% 7,6%"], ["60-64", 0.066, "7,6%\\* 6,6%\\*"],
    ["65+", 0.275, "23,8% 27,5%"]].map(([age, v, words]) => [`${age}/both/all`, 2022, v, words])),
  // Self-employed: income
  ...at("bmas-676", "self_employed_income_year", 42)([[`${A}median`, 2023, 50000, "50.000 Euro"], [`${A}mean`, 2023, 100200, "100.200 Euro"],
    [`${A}median-with-side-jobs`, 2023, 60000, "60.000 Euro"], [`${A}mean-with-side-jobs`, 2023, 106300, "106.300 Euro"],
    [`${A}median-main-job`, 2023, 51000, "51.000"], [`${A}mean-main-job`, 2023, 107200, "107.200 Euro"]].map((r) => [...r,
      "gross, 2023 or 2024 brought to a full year; own statements"])),
  ...at("diw-2026", "self_employed_income_share", 3)([["0-12000", 0.16], ["12000-36000", 0.25], ["36000-60000", 0.19], ["60000-84000", 0.11], ["84000+", 0.30]]
    .map(([band, v]) => [`all/both/${band}`, 2023, v, "16 24", "gross euros a year, main job; typed from the picture; adds up to 101%"])),
  ...at("bmas-643", "self_employed_income_month", 51)([[`${A}all`, 2021, 4600, "4.600 7.000 12.500 4.600", "median"], [`${A}alone`, 2021, 2500,
    "4.000 8.000 2.500", "median"], [`${A}with-staff`, 2021, 5800, "8.270 15.000 5.800", "median"],
    [`${A}employees`, 2021, 2700, "3.570 5.600 2.700", "median; with marginal jobs, without civil servants"], ...quintiles("all", [700, 2896, 4600, 7000,
      12500]), ...quintiles("alone", [300, 1100, 2500, 4000, 8000]),
    ...quintiles("with-staff", [1625, 4000, 6000, 8270, 15000]), ...quintiles("employees", [579, 1900, 2700, 3570, 5600])]),

  // Work and pension
  ...at("iaq-2026", "employees", 1)([["60", 853770, "853.770"], ["61", 827235, "827.235"], ["62", 759734, "759.734"], ["63", 615505, "615.505"], ["64",
    441050, "441.050"], ["65", 257431, "257.431"]]
    .map(([age, v, words]) => [`${age}/both/insured`, "2025-06-30", v, words, "read from the chart; full time and part time add up"])),
  ...["both", "men", "women"].flatMap((sex, i) => {
    // Table A 3 is a picture. Shares and months of both sexes together also stand as text on page 20 for 2000 to 2025.
    const years = [1997, 2000, 2005, 2010, 2015, 2020, 2021, 2022, 2023, 2024, 2025];
    const share = [[0.3, 14.5, 41.4, 47.7, 23.1, 23.4, 24.5, 25.6, 26.3, 28.3, 30.4], [0.6, 12.5, 46.6, 43.5, 21.8, 20, 21, 21.8, 23.2, 25.4, 27.4], [0,
      16.3, 36.2, 51.2, 24.4, 26.4, 27.7, 29, 29.3, 31.1, 33.2]][i];
    const months = [[5.9, 13.9, 39, 38, 25.5, 27, 27.7, 29, 30.3, 32.1, 33.4], [6, 24.8, 35.1, 30.8, 24.9, 26, 26.5, 27.8, 29.1, 31, 32.4], [4.3, 6.5, 43.8,
      43.2, 26, 27.7, 28.5, 29.8, 31.2, 32.9, 34.2]][i];
    const age = [[62.1, 62.3, 63.2, 63.5, 64, 64.2, 64.1, 64.4, 64.4, 64.7, 64.7], [62, 62.2, 63.1, 63.8, 63.9, 64.1, 64.1, 64.4, 64.4, 64.7, 64.7], [62.3,
      62.3, 63.2, 63.3, 64.1, 64.2, 64.2, 64.4, 64.4, 64.7, 64.7]][i];
    const note = "typed from the picture of the page", rows = (values, by = 1) => years.map((y, k) => [`all/${sex}/all`, y,
      Number((values[k] / by).toFixed(4)), undefined, note]);
    return [...at("btd-21-9450", "share_with_deduction", 52)(rows(share, 100)), ...at("btd-21-9450", "months_of_deduction", 52)(rows(months)),
      ...at("btd-21-9450", "pension_start_age", 52)(rows(age))];
  }),
  ...["both", "men", "women"].flatMap((sex, i) => at("btd-21-8182", "deduction", 33)([2021, 2022, 2023, 2024, 2025].map((y, k) =>
    [`all/${sex}/35-years`, y, [[8.5, 8.9, 9.4, 10, 10.5], [8.2, 8.6, 9.1, 9.8, 10.3], [8.7, 9.1, 9.6, 10.2, 10.6]][i][k] / 100, undefined,
      "average of all new pensions of this kind, also those without a deduction; typed from the picture"]))),

  // Years to live: what the office assumes
  ...at("projection-16", "years_to_live", 16)([["L1", 20.2, 22.8, "Männer 20,2\nFrauen 22,8"], ["L2", 21.7, 24.4, "Männer 21,7\nFrauen 24,4"], ["L3", 23.2,
    25.5, "Männer 23,2\nFrauen 25,5"]]
    .flatMap(([kind, men, women, words]) => [[`65/men/${kind}`, 2070, men, words, "assumption"], [`65/women/${kind}`, 2070, women, words, "assumption"]])),

  // A retirement age that follows life expectancy
  ...at("commission-2026", "age_link", 22)([[`${A}share-into-work`, 2026, 2 / 3, "acht Monate längeres Arbeiten"], [`${A}first-birth-year`, 2026, 1965,
    "Geburtsjahrgänge 1965 und jünger"]]),
  ...at("commission-2026", "age_link", 23)([[`${A}starts`, 2026, 2032, "ab 2032 wirksam"], [`${A}years-of-notice`, 2026, 5, "mindestens fünf Jahren"],
    [`${A}months-in-ten-years`, 2026, 6, "sechs Monate alle zehn Jahre", "expected, with the office's middle assumption"]]),
  ...at("draft-bill-2026", "age_link", 12)([[`${A}share-into-work`, 2026, 2 / 3, "zwei Drittel berücksichtigt"], [`${A}first-birth-year`, 2026, 1968,
    "nach dem 31. Dezember 1967 geboren"], [`${A}age-of-life-expectancy`, 2026, 67, "fernere Lebenserwartung für 67-Jährige"]]),
  ...at("draft-bill-2026", "age_link", 160)([[`${A}starts`, 2026, 2032, "im Jahr 2032 bestehen weniger als sieben Jahre",
    "rule in force from 2032; the first birth year it can move reaches 67 in 2035"]]),
  ...at("draft-bill-2026", "age_link", 269)([[`${A}years-of-notice`, 2026, 7, "Vorlaufzeit von sieben Jahren"]]),
  ...at("council-2023", "age_link", 82)([[`${A}share-into-work`, 2023, 2 / 3, "um 8 Monate und der Rentenbezug um 4"], [`${A}starts`, 2023, 2031,
    "Jahr 2031 in Kraft treten", "after 2031"], [`${A}age-of-life-expectancy`, 2023, 67, "im Alter von 67 Jahren"]]),
  ...at("draft-bill-2026", "self_employed_rule", 113)([[`${A}duty-starts`, 2026, 2030, "zum 1. Januar 2030"], [`${A}counts-as-new-from`, 2026, 2027,
    "ab dem 1. Januar 2027 selbstständig"]]),
];

export async function typed() {
  const squeeze = (s) => s.replace(/\s+/g, " ");
  for (const [doc, figure, variant, about, value, page, words, note] of TYPED) {
    add(doc, figure, variant, about, value, page, note);
    if (words === undefined) continue;
    const found = squeeze(await text(doc, page));
    if (!found.includes(squeeze(words)) && !found.includes(squeeze(words).replaceAll("\\*",
      "*"))) problems.push(`${doc}, page ${page}: "${words}" is not there (${figure} ${variant})`);
  }
}
