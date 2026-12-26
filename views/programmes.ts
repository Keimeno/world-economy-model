// What the programmes of seven German parties for the election of February 2025 would change, as two blind readers understood them.
//   node views/programmes.ts            prints the tables of PROGRAMMES.md, writes programmes/<party>.md and the questions about pensions
// Rules, fixed before the reading: questions/programmes/RULES.md. The same order, the same tables and the same length for every party.
import { mkdirSync, writeFileSync } from "node:fs";
import { openSources, type Sources } from "../cases/de/forecast.ts";
import { typeOf } from "../cases/de/households.ts";
import { LEVERS } from "../cases/de/levers/index.ts";
import {
  countedFor, HOMES, isReplaced, LAW_OF, leftOver, moneyBase, moneyRange, PARTIES, partOf, pensionQuestion, pensionsAt, programmeOf, stateMoney, TEXTS,
  valuesAt, type Base, type Party, type Points, type Programme,
} from "../cases/de/programmes.ts";
import { settingOn } from "../cases/de/what-if.ts";
import { ends, type Joined, type Point, type Written } from "../packages/questions/readings.ts";

export const KEYS = Object.keys(PARTIES) as Party[];
export const MONEY_YEAR = 2025;
const PENSION_YEAR = 2040, POINTS = ["low", "middle", "high"] as const;
type Form = "euros" | "rate" | "points" | "yes" | "years" | "billions" | "cents" | "words";
/** What a lever is called on the page, and how its number is written. Left out: levers that no programme of 2025 moves. */
const NAMES: Readonly<Record<string, readonly [name: string, form: Form]>> = {
  basic_allowance: ["income free of tax, euros a year", "euros"],
  lowest_income_tax_rate: ["lowest tax rate", "rate"],
  second_zone_from: ["income where the steep first part of the tax curve ends, euros a year", "euros"],
  second_zone_rate: ["tax rate at that point", "rate"],
  top_rate_from: ["income where the top rate begins, euros a year", "euros"],
  top_rate: ["top rate", "rate"],
  highest_rate_from: ["income where the highest rate begins, euros a year", "euros"],
  highest_rate: ["highest rate", "rate"],
  extra_rate_from: ["income where one more step begins, euros a year", "euros"],
  extra_rate: ["rate from that step on", "rate"],
  tax_curve_follows_prices: ["the curve moves up with prices by itself", "yes"],
  solidarity_rate: ["solidarity surcharge on the income tax", "rate"],
  couples_taxed: ["how couples are taxed", "words"],
  tax_split_weight_child: ["how much a child counts when family income is divided for the tax (adult: 1)", "points"],
  work_expenses: ["flat deduction for work expenses, euros a year", "euros"],
  commuter_allowance_near: ["deduction per kilometre to work, first 20 kilometres, euros", "cents"],
  commuter_allowance_far: ["the same from kilometre 21 on, euros", "cents"],
  child_tax_allowance: ["income free of tax for each child, euros a year", "euros"],
  single_parent_tax_relief: ["income free of tax for a single parent, euros a year", "euros"],
  childcare_deduction_most: ["highest cost of child care that counts for the tax, euros a year", "euros"],
  childcare_deduction_share: ["share of the cost of child care that counts", "rate"],
  tax_free_pay_after_pension_age: ["pay free of tax past the retirement age, euros a month", "euros"],
  overtime_extra_tax_free: ["extra pay for overtime is free of tax", "yes"],
  capital_income_tax_rate: ["flat tax on interest, dividends and gains from shares", "rate"],
  capital_income_by_curve: ["capital income is taxed like pay", "yes"],
  saver_allowance: ["interest and dividends free of tax, euros a year", "euros"],
  pension_level_floor: ["guaranteed pension level", "rate"],
  retirement_age: ["regular retirement age", "years"],
  early_full_pension_age: ["age for a full pension after 45 years of work", "years"],
  pension_contribution_ceiling: ["pay up to which pension contributions are due, euros a year", "euros"],
  pension_covers_civil_servants: ["new civil servants join the public pension", "yes"],
  pension_covers_self_employed: ["self-employed people without a scheme of their own join", "yes"],
  pension_sustainability_weight: ["how much ageing slows the yearly pension rise (today 0.25)", "points"],
  pension_federal_extra: ["more federal money for pensions, billion euros a year", "billions"],
  child_benefit_each_child: ["child benefit, euros a month", "euros"],
  basic_income_support_single: ["basic support for one adult without rent, euros a month", "euros"],
  payment_per_person: ["the same payment to everybody, euros a year", "euros"],
  housing_benefit_exists: ["housing benefit as a payment of its own", "yes"],
  minimum_wage: ["minimum wage, euros an hour", "cents"],
  vat_basic_food_rate: ["value added tax on basic food", "rate"],
  vat_restaurant_rate: ["value added tax on meals in restaurants", "rate"],
  corporate_tax_rate: ["tax on company profits", "rate"],
  wealth_tax_rate: ["yearly tax on large private wealth", "rate"],
};
/** The law on 1 January 2025 for levers that our calculators do not carry, from questions/programmes/FORM.md. */
const TODAY_ON_THE_FORM: Readonly<Record<string, Written>> = {
  tax_curve_follows_prices: 0, couples_taxed: "joint", commuter_allowance_near: 0.3, commuter_allowance_far: 0.38, childcare_deduction_most: 4800,
  childcare_deduction_share: 0.8, tax_free_pay_after_pension_age: "none", overtime_extra_tax_free: 0, capital_income_tax_rate: 0.25, capital_income_by_curve: 0,
  saver_allowance: 1000, pension_contribution_ceiling: 96600, minimum_wage: 12.82, vat_basic_food_rate: 0.07, vat_restaurant_rate: 0.19,
  corporate_tax_rate: 0.15, wealth_tax_rate: "none", extra_rate: "none", extra_rate_from: "none", pension_level_floor: 0.48, retirement_age: 67,
  early_full_pension_age: 65,
};

const START = settingOn(LAW_OF);
/** Today's number of a lever that a calculator carries. */
export const today = (lever: string): number => Number(LEVERS.get(lever)!.now(START, LAW_OF));
const todayOf = (lever: string): Written => TODAY_ON_THE_FORM[lever] ?? LEVERS.get(lever)!.now(START, LAW_OF);

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => "---"), ...rows].map((cells) => `| ${cells.map((cell) => cell.replaceAll("|", "\\|")).join(" | ")} |`).join("\n");
const euros = (amount: number): string => Math.round(amount).toLocaleString("en-US");
const signed = (amount: number, digits = 0): string => {
  const shown = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return /[1-9]/.test(shown) ? (amount > 0 ? "+" : "-") + shown : digits === 0 ? "0" : shown;
};

function shown(lever: string, value: Written): string {
  const form = NAMES[lever]?.[1] ?? "words";
  if (typeof value === "string") return value === "none" ? "no rule" : value;
  if (form === "yes") return value === 1 ? "yes" : "no";
  if (form === "euros" || form === "billions") return euros(value);
  if (form === "rate") return `${Number((100 * value).toFixed(1))}%`;
  return String(Number(value.toFixed(form === "cents" ? 3 : 2)));
}

// --- One party ---

const FOUND = { "by both": "both", "by one, a third agrees": "one, and a third agent agreed" } as const;
/** Why a promise is in the table of what was read and yet moves no number. */
function whyNot(party: Party, { lever }: Joined): string {
  if (isReplaced(party, lever)) return "not counted: what comes instead has no amount";
  if (partOf(lever) === undefined) return "not counted: no calculator of ours carries it";
  return partOf(lever) === "pensions" ? "pensions" : "households and money";
}

export function partyPage(programme: Programme): string {
  const { party, changes, dropped, others } = programme, { url } = TEXTS[party], name = PARTIES[party];
  return [
    `# ${name}: what two blind readers found in the programme of 2025`,
    `**Lowest grade: read by two language models, not yet checked by a person.** [Programme](${url}), pages of the file. The reading form and its scale for
vague words are the same for every party: [form](../../questions/programmes/FORM.md), [rules](../../questions/programmes/RULES.md). What it adds up to:
[all seven programmes](../PROGRAMMES.md).`,
    "## Changes",
    `A number in the text is taken over. Where the text gives only a direction, low, middle and high come from the scale of the form, not from the party.
"Today" is the law of 1 January 2025.`,
    table(["What", "Today", "Low", "Middle", "High", "Page", "Found by", "Counted in"], changes.map((change) => {
      const { lever, low, middle, high, found, rows } = change, one = low === middle && middle === high;
      const cells = one ? ["", shown(lever, middle), ""] : [low, middle, high].map((value) => shown(lever, value));
      return [NAMES[lever]?.[0] ?? lever, shown(lever, todayOf(lever)), ...cells, pagesOf(rows), FOUND[found], whyNot(party, change)];
    })),
    "## Found by one reader, not confirmed",
    dropped.length === 0 ? "Nothing."
      : dropped.map(({ row: { lever, page }, reason }) => `- ${NAMES[lever]?.[0] ?? lever} (page ${page}): ${reason}`).join("\n"),
    "## Other promises about public money that we cannot calculate",
    `The first ten of the first reader's list, in the reader's words, largest first. Both full lists:
[one](../../questions/programmes/readings/${party}-1-others.csv), [two](../../questions/programmes/readings/${party}-2-others.csv).`,
    others.slice(0, 10).map(({ what, page }) => `- ${what} (page ${page})`).join("\n"),
  ].join("\n\n") + "\n";
}
const pagesOf = (rows: Joined["rows"]): string => [...new Set(rows.map(({ page }) => page))].sort((a, b) => a - b).join(", ");

// --- All parties ---

const at = (point: Point, { changes }: Programme): Points => Object.fromEntries(changes.map(({ lever }) => [lever, point]));
/** Levers whose readings differ: only these have ends to try out. */
const vague = ({ changes }: Programme, part: "households" | "pensions"): string[] =>
  changes.filter(({ lever, low, high }) => partOf(lever) === part && low !== high).map(({ lever }) => lever);

export function householdTable(programmes: readonly Programme[]): string {
  const rows = HOMES.map((home) => {
    const before = leftOver(home, new Map());
    const cells = programmes.map((programme) => {
      const { least, middle, most } = ends(vague(programme, "households"), (points) => leftOver(home, valuesAt(programme, points, today)) - before);
      const [low, high] = [signed(least.worth), signed(most.worth)];
      return low === high ? signed(middle) : `${signed(middle)} (${low} to ${high})`;
    });
    return [homeName(home), euros(before), ...cells];
  });
  return table(["Household, pay a year", "Has today", ...programmes.map(({ party }) => PARTIES[party])], rows);
}
function homeName(home: (typeof HOMES)[number]): string {
  const [pension] = home.pensions ?? [], pays = [home.pay, home.secondPay].filter((x) => x !== undefined).map(euros);
  return `${typeOf(home)}: ${pension ? `${euros(pension.amount)} euros a month` : pays.join(" and ")}`;
}

/** Billion euros a year for the state, by the law and the incomes of 2025. Plus is more money for the state. */
export function moneyTable(programmes: readonly Programme[], base: Base): string {
  const billions = (million: number) => signed(million / 1000, 1), span = ([from, to]: readonly [number, number]) => `${billions(from)} to ${billions(to)}`;
  const rows = programmes.map((programme) => {
    if (countedFor(programme).length === 0) return [PARTIES[programme.party], ...Array.from({ length: 6 }, () => "nothing to count")];
    const { parts } = stateMoney(programme, {}, base), { middle, marked, known } = moneyRange(programme, base);
    const sum = (...names: readonly string[]) => billions(names.reduce((all, name) => all + (parts[name] ?? 0), 0));
    return [PARTIES[programme.party], sum("curve"), sum("surcharge", "surcharge on companies and capital income"),
      sum("children", "single parents", "work expenses"), `**${billions(middle)}**`, span(marked), span(known)];
  });
  const head = ["Programme", "Tax curve", "Solidarity surcharge", "Children, single parents, work expenses", "Together", "Range"];
  return table([...head, "Range with our known miss at the top"], rows);
}

/** The OECD's net pension of an average earner in Germany against the last net pay: Pensions at a Glance 2025, page 171 (data/facts/oecd-pensions). */
export const OECD_NET = 0.533;
const LEVEL_TODAY = 0.48;
/** AfD and BSW measure pensions against net income from work. This puts their goal on the yardstick of the law, by what both say about today. */
const onOurYardstick = (programme: Programme): Programme => ({ ...programme, changes: programme.changes.map((change) => {
  const level = Math.max(...[change.low, change.middle, change.high].filter((value) => typeof value === "number")) * (LEVEL_TODAY / OECD_NET);
  return change.lever === "pension_level_floor" ? { ...change, low: level, middle: level, high: level } : change;
}) });
const OTHER_YARDSTICK: readonly Party[] = ["afd", "bsw"];

export function pensionTable(sources: Sources, programmes: readonly Programme[]): string {
  const percent = (x: number) => `${(100 * x).toFixed(1)}%`;
  const rows = programmes.flatMap((programme) => {
    const { party } = programme, name = PARTIES[party];
    if (pensionQuestion(programme) === undefined) return [[name, "as today", "as today", "as today"]];
    const [low, middle, high] = POINTS.map((point) => pensionsAt(sources, programme, at(point, programme), PENSION_YEAR));
    const cell = (value: "rateOfFiveYears" | "level" | "federal", write: (x: number) => string) => {
      const [least, , most] = [low, middle, high].map((point) => point![value]).sort((a, b) => a - b).map(write), usual = write(middle![value]);
      return least === most ? usual : `${usual} (${least} to ${most})`;
    };
    const own = [name, cell("rateOfFiveYears", percent), cell("level", percent), cell("federal", euros)];
    if (!OTHER_YARDSTICK.includes(party)) return [own];
    const { rateOfFiveYears, level, federal } = pensionsAt(sources, onOurYardstick(programme), {}, PENSION_YEAR);
    return [own, [`${name}, goal put on our yardstick`, percent(rateOfFiveYears), percent(level), euros(federal)]];
  });
  const law = pensionsAt(sources, { party: "spd", changes: [], dropped: [], others: [] }, {}, PENSION_YEAR);
  return table(["Programme", "Contribution rate", "Pension level", "Federal money, billion euros a year"], [
    ["Today's law", percent(law.rateOfFiveYears), percent(law.level), euros(law.federal)], ...rows,
  ]);
}

type Agreement = { readonly found: number; readonly both: number; readonly same: number; readonly confirmed: number };
/** How often the readers agreed. */
export function agreement(programmes: readonly Programme[]): Agreement {
  const changes = programmes.flatMap((programme) => programme.changes), both = changes.filter(({ found }) => found === "by both");
  return { found: changes.length + programmes.reduce((sum, { dropped }) => sum + dropped.length, 0), both: both.length,
    same: both.filter(({ same }) => same).length, confirmed: changes.length - both.length };
}


if (import.meta.main) {
  const folder = new URL("programmes/", import.meta.url), questions = new URL("../questions/programmes/pensions/", import.meta.url);
  const programmes = KEYS.map(programmeOf);
  mkdirSync(folder, { recursive: true });
  mkdirSync(questions, { recursive: true });
  for (const programme of programmes) {
    writeFileSync(new URL(`${programme.party}.md`, folder), partyPage(programme));
    const question = pensionQuestion(programme);
    if (question) writeFileSync(new URL(`${programme.party}.json`, questions), `${JSON.stringify(question, undefined, 2)}\n`);
  }
  console.log([moneyTable(programmes, moneyBase(MONEY_YEAR)), householdTable(programmes), pensionTable(openSources(), programmes)].join("\n\n"));
}
