// What does AI do to jobs, pay and the state's income, and to software engineers and office workers? Every calculated number of ai-jobs-pay-state.md.
// Scenarios: paths/ai/scenarios.json. What one job is worth to the state: our own rules for tax, contributions and benefits.
// Prints the tables: node views/answers/ai-jobs-pay-state.ts
import { readFileSync } from "node:fs";
import { HOMES, householdOf } from "../../cases/de/households.ts";
import data from "../../paths/ai/scenarios.json" with { type: "json" };
import { householdIncome } from "../../rules/de/benefits/household.ts";
import { householdLaw } from "../../rules/de/benefits/law.ts";
import { contributionsOf, total } from "../../rules/de/tax/contributions.ts";
import { householdTaxes, type Person } from "../../rules/de/tax/household.ts";
import { taxLaw } from "../../rules/de/tax/law.ts";

export const LAW_OF = 2026;

// --- Figures from outside. All opened on 26 December 2026 ---

/** Federal Employment Agency: middle gross pay of full-time employees in a month, December of each year, by group of professions. */
export const PAY = {
  source: "https://statistik.arbeitsagentur.de/DE/Navigation/Statistiken/Interaktive-Statistiken/Entgelte-Berufe/Entgelte-nach-Berufen-im-Vergleich-Nav.html",
  jobs: [
    { id: "software", name: "Software developer", group: "434 Softwareentwicklung und Programmierung", 2022: 5537, 2025: 6232 },
    { id: "office", name: "Office clerk", group: "714 Büro und Sekretariat", 2022: 3518, 2025: 4037 },
    { id: "all", name: "All full-time employees", group: "Insgesamt", 2022: 3646, 2025: 4217 },
  ],
  /** Software: skilled work after an apprenticeship, specialists, experts with a long degree. December 2025. */
  softwareByLevel: { skilled: 4612, specialist: 6312, expert: 6347 },
} as const;
/** Eurostat, prc_hicp_midx, Germany, all items, 2015 = 100, December. */
export const PRICES = { 2022: 122, 2025: 132.8 } as const;

/** Destatis, long series of national income, state of 30 September 2026, billion euros. Pay includes what employers pay in contributions. */
export const INCOME = {
  source: "https://www.destatis.de/DE/Themen/Wirtschaft/Volkswirtschaftliche-Gesamtrechnungen-Inlandsprodukt/Tabellen/lrvgr04.html",
  2022: { all: 2976.46, pay: 2086.33, capital: 890.13 },
  2024: { all: 3269.18, pay: 2358.22, capital: 910.97 },
  2025: { all: 3364.75, pay: 2472.08, capital: 892.67 },
} as const;
/** Eurostat, nama_10_gdp (GDP at current prices, billion euros) and nama_10_pe (employees, thousand), both of December 2026. */
export const GDP_2024 = 4386.94, EMPLOYEES_2025 = 42_214;
/**
 * European Commission. Shares: report on Germany's taxes, Council document ST-16481-2026-ADD-11, page 4, for 2024. Labour: average rate on pay of employees,
 * read off figure 24 (page 48 of the PDF) of the Annual Report on Taxation 2026, give or take half a point.
 */
export const COMMISSION = { revenueOfGdp: 0.396, capitalOfRevenue: 0.176, labour: 0.364 } as const;
/**
 * Taxes that fall on income from firms and wealth in 2025, billion euros: tax estimate of October 2026, tables 2 and 8.2, as on the page
 * do-robots-pay-the-pensions.md. Narrow: company tax, trade tax, tax on dividends, on interest and share sales, and the solidarity surcharge on them.
 * Wide: also the whole assessed income tax, which the self-employed and landlords pay, but others too.
 */
export const TAXES_2025 = { narrow: 176.79, wide: 258.68 } as const;
/** Destatis, press release 409 of 25 November 2026: third quarter of 2026 against a year before. */
export const NEWEST_QUARTER = { all: 0.051, pay: 0.037, capital: 0.09 } as const;
/** Section 23 KStG (company tax by year), section 11 GewStG and Destatis press release 369 of October 2026 (trade tax), section 32d EStG, section 4 SolzG. */
export const PROFIT = { company: { 2026: 0.15, 2032: 0.1 }, tradeBase: 0.035, tradeMultiplier: 4.1, dividends: 0.25, solidarity: 0.055 } as const;
/** Sections 149, 151, 153 and 154 SGB III. A month has 30 days, the pay of a day is a 365th of the year. */
const BENEFIT = { share: 0.6, shareWithChild: 0.67, flatInsurance: 0.2, daysPaid: 360, daysOfPay: 365 } as const;
/** Federal Employment Agency: euros a month for each person on unemployment benefit. Budget 2026, page 8, and annual report 2025. */
export const AGENCY = { withContributions2024: 2063, withContributions2026: 2297, paidOut2025: 1324 } as const;

// --- What one job is worth to the state in a year ---

const employee = (salary: number, childless = true): Person => ({ salary, pension: 0, pensionTaxableShare: 0, childless });

/** One employee without children, taxed alone. Employers pay what an employee with a child pays: half of everything, without the extra for the childless. */
export function yearAtWork(pay: number, law = taxLaw(LAW_OF)) {
  const { incomeTax, solidarity, contributions, takeHome } = householdTaxes(law, [employee(pay)]), tax = incomeTax + solidarity;
  const own = total(contributions[0]!), employer = total(contributionsOf(law, employee(pay, false)).paid);
  const state = tax + own + employer, cost = pay + employer, forPension = 2 * contributions[0]!.pension;
  return { pay, tax, own, employer, state, cost, share: state / cost, takeHome, forPension };
}

/** Unemployment benefit in a year for `pay` before. The wage tax leaves out the extra for the childless, as section 153 (1) says. */
export function unemploymentBenefit(pay: number, { child = false, couple = false, law = taxLaw(LAW_OF) } = {}): number {
  const counted = (Math.min(pay, law.pensionCeiling) * BENEFIT.daysPaid) / BENEFIT.daysOfPay, one = employee(counted, false);
  const { incomeTax, solidarity } = householdTaxes(law, couple ? [one, employee(0, false)] : [one]);
  return (child ? BENEFIT.shareWithChild : BENEFIT.share) * (counted * (1 - BENEFIT.flatInsurance) - incomeTax - solidarity);
}

/** Basic support in a year for somebody alone without any income, with the rent and heating that the ZEW study gives to a single. */
export function basicSupportAlone(): number {
  return 12 * householdIncome(householdLaw(`${LAW_OF}-12-01`), householdOf({ ...HOMES[0]!, pay: 0 })).basicSupport;
}

/** The first year without work, and a year after unemployment benefit has ended. */
export function withoutWork(pay: number) {
  const { state } = yearAtWork(pay), benefit = unemploymentBenefit(pay), support = basicSupportAlone();
  return { lost: state, benefit, first: state + benefit, support, later: state + support };
}
export const yearlyPay = (id: string): number => 12 * PAY.jobs.find((job) => job.id === id)![2025];

// --- One euro moves from pay to profit ---

/** What the state gets of one more euro that an employer spends on this pay. A wide step, as the law rounds tax to whole euros. */
export function ofOneMoreEuro(pay: number, step = 4000): number {
  const before = yearAtWork(pay - step / 2), after = yearAtWork(pay + step / 2);
  return (after.state - before.state) / (after.cost - before.cost);
}
export function profitTax(year: 2026 | 2032) {
  const { company, tradeBase, tradeMultiplier, dividends, solidarity } = PROFIT, kept = company[year] * (1 + solidarity) + tradeBase * tradeMultiplier;
  return { kept, paidOut: kept + (1 - kept) * dividends * (1 + solidarity) };
}
/** All taxes that the Commission counts as taxes on capital, against all income from firms and wealth. Holds taxes on property and on the self-employed. */
export const averageOnCapital = (): number => (COMMISSION.capitalOfRevenue * COMMISSION.revenueOfGdp * GDP_2024) / INCOME[2024].capital;
/** Only taxes on income from firms and wealth, without those on property and inheritance. */
export const incomeTaxesOnCapital = (count: "narrow" | "wide"): number => TAXES_2025[count] / INCOME[2025].capital;

// --- The scenarios ---

type Figure = { readonly low: number | null; readonly middle: number | null; readonly high: number | null };
type Values = Readonly<Record<string, Figure>>;
const blockOf = (scenario: string, study: string): Values =>
  data.scenarios.find(({ id }) => id === scenario)!.blocks.find((block) => block.study === study)!.values as unknown as Values;

/** The only study with jobs, pay and income from capital. It is about the United States in 2030. */
const AMERICAN = [["middle", "Middle"], ["large-new-work", "Large, new work"], ["large-lost-work", "Large, work lost fast"]] as const;
/** Billion euros a year if Germany's economy of 2025 moved as this study says for the United States. */
export function asInAmerica(scenario: string) {
  const values = blockOf(scenario, "korinek"), share = (name: string) => values[name]!.middle! / 100;
  const pay = share("pay_total") * INCOME[2025].pay * COMMISSION.labour, capital = share("capital_income") * INCOME[2025].capital * averageOnCapital();
  const outOfWork = -share("people_at_work") * EMPLOYEES_2025, benefits = (outOfWork * unemploymentBenefit(yearlyPay("all"))) / 10 ** 6;
  // Low: none of the extra income from capital is taxed in Germany, because it arises abroad. High: all of it is, like such income today.
  const narrow = (capital * incomeTaxesOnCapital("narrow")) / averageOnCapital(), averageBenefits = (outOfWork * 12 * AGENCY.paidOut2025) / 10 ** 6;
  return {
    pay, capital, outOfWork, benefits, low: pay - benefits, high: pay + capital - benefits,
    highNarrow: pay + narrow - benefits, lowAverageBenefit: pay - averageBenefits,
  };
}
/** The German study gives jobs and no pay. So this is only what the missing jobs cost, a part and not the whole. */
export function jobsAlone(scenario: string) {
  const people = -blockOf(scenario, "iab").people_at_work_number!.middle!;
  const averageJob = (INCOME[2025].pay * 10 ** 6 * COMMISSION.labour) / EMPLOYEES_2025 + 12 * AGENCY.paidOut2025;
  return { people, billions: (people * withoutWork(yearlyPay("all")).first) / 10 ** 9, averageBillions: (people * averageJob) / 10 ** 9 };
}
/** The American study names a case in which AI replaces people and saves little: all pay is lower by 4.3% of output, and pay is 60% of output. */
export const payLostIfAiSavesLittle = (): number => (0.043 / 0.6) * INCOME[2025].pay * COMMISSION.labour;

// --- Pay after prices, and labour's share ---

export function payGrowth(id: string) {
  const job = PAY.jobs.find((one) => one.id === id)!, euros = job[2025] / job[2022] - 1;
  return { euros, real: ((1 + euros) * PRICES[2022]) / PRICES[2025] - 1 };
}
export const labourShare = (year: 2022 | 2024 | 2025): number => INCOME[year].pay / INCOME[year].all;
/** Points by which pay's share changed in a year to the newest quarter. The three growth rates also give the share of the year before. */
export function labourShareNewestChange(): number {
  const { all, pay, capital } = NEWEST_QUARTER, before = (capital - all) / (capital - pay);
  return before * ((1 + pay) / (1 + all) - 1);
}

// --- Tables ---

const row = (...cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [row(...head), row(...head.map(() => "---")), ...rows.map((cells) => row(...cells))].join("\n");
const euros = (x: number): string => (100 * Math.round(x / 100)).toLocaleString("en-US");
const cents = (x: number): string => `${Math.round(100 * x)} cents`;
const signed = (x: number, digits = 0): string => `${Number(x.toFixed(digits)) > 0 ? "+" : ""}${x.toFixed(digits)}`.replace(/^-(0(\.0*)?)$/, "$1");
const percent = (x: number | null | undefined): string => (x === null || x === undefined ? "not given" : x === 0 ? "0" : `${signed(x, 1)}%`);

function scenarioTable(): string {
  const none = "not given", { low, high } = blockOf("small", "acemoglu").pay!;
  const american = AMERICAN.map(([id, name]) => {
    const values = blockOf(id, "korinek"), of = (what: string) => percent(values[what]?.middle), state = asInAmerica(id);
    return [`${name}: United States by 2030`, of("people_at_work"), of("jobs_office"), of("pay"), of("pay_office"),
      `${signed(state.low)} to ${signed(state.high)}, if Germany moved like that`];
  });
  const german = [["large-new-work", "Large, new work"], ["large-lost-work", "Large, work lost"]].map(([id, name]) => {
    const { people, billions } = jobsAlone(id!);
    return [`${name}: Germany after five years`, `${(-people).toLocaleString("en-US")} people`, none, none, none, `${signed(-billions)} for the jobs alone`];
  });
  const head = ["Scenario", "All jobs", "Office and knowledge jobs", "Average pay",
    "Pay in office and knowledge work", "Germany's state, billion euros a year"];
  return table(head, [
    ["Nothing new", "0", "0", "0", "0", "0"],
    ["Small: United States after ten years", none, none, `${percent(low)} to ${percent(high)}`, none, "not calculated, no jobs in the study"],
    american[0]!, american[1]!, german[0]!, american[2]!, german[1]!,
  ]);
}

function workTable(): string {
  const all = PAY.jobs.map(({ id }) => ({ ...yearAtWork(yearlyPay(id)), ...withoutWork(yearlyPay(id)) }));
  const line = (name: string, value: (one: (typeof all)[number]) => number) => [name, ...all.map((one) => euros(value(one)))];
  return table(["Euros a year", ...PAY.jobs.map(({ name }) => name)], [
    line("Gross pay", ({ pay }) => pay), line("Income tax", ({ tax }) => tax), line("Contributions of the employee", ({ own }) => own),
    line("Contributions of the employer", ({ employer }) => employer), line("**All that the state gets**", ({ state }) => state),
    ["Share of what the job costs the employer", ...all.map(({ share }) => `${Math.round(100 * share)}%`)],
    line("Part of it that buys a pension later", ({ forPension }) => forPension), line("Take-home pay", ({ takeHome }) => takeHome),
    line("Unemployment benefit, first year", ({ benefit }) => benefit), line("**First year without work costs the state**", ({ first }) => first),
    line("Basic support, a later year", ({ support }) => support), line("**A later year without work costs the state**", ({ later }) => later),
  ]);
}

function euroTable(): string {
  const now = profitTax(2026), then = profitTax(2032), of = (id: string) => cents(ofOneMoreEuro(yearlyPay(id)));
  return table(["Out of one euro the state gets", "as pay", "as profit"], [
    ["On average today", cents(COMMISSION.labour), `${cents(averageOnCapital())} if every tax on capital counts, ` +
      `${cents(incomeTaxesOnCapital("wide"))} or ${cents(incomeTaxesOnCapital("narrow"))} if only taxes on income count`],
    ["One more euro, law of 2026", `${of("all")} at middle pay, ${of("software")} for a software developer`,
      `${cents(now.kept)} if the firm keeps it, ${cents(now.paidOut)} if it is paid out to owners`],
    ["The same, company tax of 2032", "", `${cents(then.kept)} or ${cents(then.paidOut)}`],
  ]);
}

function partsTable(): string {
  const head = ["Billion euros a year", "Taxes and contributions on pay", "Taxes on income from capital", "Unemployment benefit", "Low", "High"];
  return table(head, AMERICAN.map(([id, name]) => {
    const { pay, capital, benefits, low, high } = asInAmerica(id);
    return [name, signed(pay), `0 to ${signed(capital)}`, signed(-benefits), signed(low), signed(high)];
  }));
}

/** Rows of our own description of professions, with the newest columns. Nothing is worked out again. */
function jobsTable(): string {
  const text = readFileSync(new URL("../../experiments/technology-and-jobs/results/it-and-office.md", import.meta.url), "utf8");
  const pick = (heading: string, names: Readonly<Record<string, string>>) => {
    const part = text.split(`## ${heading}\n`)[1]!.split("\n## ")[0]!.split("\n").map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
    return Object.entries(names).map(([name, shown]) => {
      const cells = part.find(([first]) => first === name);
      if (!cells) throw new Error(`${name} is missing under ${heading}`);
      return [shown, ...cells.slice(1)];
    });
  };
  const same = { "all": "all jobs", "IT professionals": "IT professionals", "IT specialists aged 15 to 34": "IT specialists under 35",
    "IT specialists aged 35 to 74": "IT specialists from 35 on", "general office clerks": "general office clerks",
    "customer service clerks": "customer service clerks" };
  const american = { "all": "all jobs", "software developers": "software developers", "customer service representatives": "customer service",
    "office clerks, general": "general office clerks" };
  const place = (name: string, rows: string[][]) => rows.map(([first, ...rest]) => [`${name}: ${first}`, ...rest]);
  return table(["Thousand people", "2021", "2023", "2025", "2021 to 2023, a year", "2023 to 2025, a year"], [
    ...place("Germany", pick("Germany", same)),
    ...place("EU", pick("European Union", same)),
    ...place("US", pick("United States, large census survey", american))]);
}

function payTable(): string {
  return table(["Middle gross pay, full time, Germany", "December 2022", "December 2025", "Growth", "Growth after prices"], PAY.jobs.map((job) => {
    const { euros: grown, real } = payGrowth(job.id);
    return [job.name, job[2022].toLocaleString("en-US"), job[2025].toLocaleString("en-US"), percent(100 * grown), percent(100 * real)];
  }));
}

export const tables = (): Readonly<Record<string, string>> =>
  ({ scenarios: scenarioTable(), jobs: jobsTable(), pay: payTable(), work: workTable(), euro: euroTable(), parts: partsTable() });

if (import.meta.main) for (const [name, text] of Object.entries(tables())) console.log(`## ${name}\n\n${text}\n`);
