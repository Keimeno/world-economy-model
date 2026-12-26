// The official estimates that we put next to our own, and the assumptions of each paper that our calculator can take over (views/WHAT-IF.md).
// Every measure runs by the law of the paper's day where the calculator can start from it. If the first answer is off, further steps put in one assumption of
// the paper after the other, so that a gap is explained by a calculation or stays open. No number of the model is changed.
import { readFileSync } from "node:fs";
import type { Sources } from "../../cases/de/forecast.ts";
import type { PensionSetting } from "../../cases/de/levers/types.ts";
import { outlook, START, TODAY, type Chances, type Outlook, type Scenario } from "../../cases/de/outlook.ts";
import { chancesOf } from "../../cases/de/uncertain.ts";
import { read } from "../../cases/de/what-if.ts";
import { readTable, type CheckedChange } from "../../packages/questions/index.ts";
import { effect, middleOf, officialOf, type Case, type Effect } from "./compare.ts";

const ROOT = new URL("../../", import.meta.url);

const change = (lever: string, from: number | "none", to: number | "none", starts: string, more: Partial<CheckedChange> = {}): CheckedChange =>
  ({ lever, place: "DE", from, to, starts, fullFrom: starts, unit: "", moves: "", source: "estimate", ...more });
/** The changes of a question in questions/de/. */
function asked(name: string): readonly CheckedChange[] {
  const result = read(JSON.parse(readFileSync(new URL(`questions/de/${name}.json`, ROOT), "utf8")));
  if (!result.ok) throw new Error(`${name}: ${result.reasons.map(({ text }) => text).join("; ")}`);
  return result.question.changes;
}

const COUNCIL = "2023-11-08", BILL = "2024-06-20";
/** What the calculator cannot start before: the first year after the report of 2026. */
const FIRST = "2027-01-01";
const ALL_LATER: Partial<Chances> = { worksOn: 1, drawsBefore: 0 };
const halfJoin = ({ covers, ...setting }: PensionSetting): PensionSetting =>
  ({ ...setting, covers: covers.selfEmployed ? { ...covers, selfEmployed: { ...covers.selfEmployed, share: 0.5 } } : covers });
/** Counts everybody who is in business already as new, too. */
const allInBusiness = ({ covers, ...setting }: PensionSetting): PensionSetting =>
  ({ ...setting, covers: covers.selfEmployed ? { ...covers, newSince: 1900 } : covers });
/** So many of the new self-employed as fit the spending that the draft prints for them (page 123): 3.0, 5.2 and 8.7 billion euros in 2040, 2045 and 2050. */
const SIX_IN_TEN = 0.6;
const fewerJoin = ({ covers, ...setting }: PensionSetting): PensionSetting =>
  ({ ...setting, covers: covers.selfEmployed ? { ...covers, selfEmployed: { ...covers.selfEmployed, share: SIX_IN_TEN } } : covers });
const life = (starts: string) => change("retirement_age_follows_life", 0, 2 / 3, starts);
/** All other ages move with the regular one: the deduction-free one two years, the earliest one four years before it, as they stand to each other today. */
const otherAges = [
  change("early_full_pension_years_before_regular", "none", 2, "2030-01-01"), change("early_pension_years_before_regular", "none", 4, "2028-01-01"),
];
/** What several papers ask in the same way. */
const lighter = [change("pension_sustainability_weight", 0.25, 0.33, "2032-01-01")], ownJoin = [change("pension_covers_self_employed", 0, 1, FIRST)];
const civilJoin = [change("pension_covers_civil_servants", 0, 1, FIRST)];
const oldLaw = { law: COUNCIL } as const;

export function cases(sources: Sources): readonly Case[] {
  const weight = [change("pension_sustainability_weight", 0.25, 0.5, FIRST)], prices = [change("pensions_follow_prices", 0, 1, FIRST)];
  const draft = [2031, 2035, 2040, 2045, 2050], council = [2035, 2060], older: Partial<Scenario> = { migration: 1 };
  const official = readTable(readFileSync(new URL("data/facts/de-coverage/figures/coverage.csv", ROOT), "utf8"));
  const people = (figure: string, variant: string) => Number(official.find((r) => r.figure === figure && r.variant === variant && r.about === "2021")!.value);
  const widely = people("self_employed_not_insured", "all/both/main-and-side-job") / people("self_employed", "all/both/all");
  const own = () => chancesOf(middleOf(sources, ownJoin)).selfEmployed();
  const migrants = [change("net_migration", 250_000, 350_000, FIRST)];
  return [
    { id: "draft-2026", what: "Labour ministry's draft of November 2026, all measures", doc: "refe-2026-11-27", measure: "all measures", years: draft,
      steps: [
        { name: "as the question", changes: asked("reform-2026") },
        { name: "with six in ten of our new self-employed, which fits what the draft spends on them", changes: asked("reform-2026"),
          options: { setting: fewerJoin } },
      ] },
    { id: "draft-2026-ages", what: "The same draft, ages and deductions alone", doc: "refe-2026-11-27", measure: "old-age pensions", years: draft,
      steps: [{ name: "as the question", changes: asked("reform-2026-ages") }] },
    { id: "draft-2026-self-employed", what: "The same draft, new self-employed alone", doc: "refe-2026-11-27", measure: "all new self-employed", years: draft,
      steps: [{ name: "as the question", changes: asked("reform-2026-self-employed") }] },
    { id: "council-2023-life", what: "Retirement age follows life expectancy, two thirds",
      doc: "svr-2023-24-ch5", measure: "regular retirement age", years: council,
      steps: [
        { name: "half of a later age turns into work, other ages stay", changes: [life("2032-01-01")], options: oldLaw },
        { name: "everybody retires later in step, all ages move", changes: [life("2032-01-01"), ...otherAges], options: { ...oldLaw, chances: ALL_LATER } },
      ] },
    { id: "council-2023-weight", what: "Ageing factor counts double", doc: "svr-2023-24-ch5", measure: "ageing factor counts double", years: council,
      steps: [
        { name: "from 2027 instead of 2024", changes: weight, options: oldLaw },
        { name: "and 100,000 migrants a year fewer, so that the base rate rises as far as the council's (22.8% in 2060)", changes: weight,
          options: { ...oldLaw, scenario: older } },
      ] },
    { id: "council-2023-no-weight", what: "No ageing factor", doc: "svr-ap-2024-01", measure: "no ageing factor", years: [2040],
      steps: [
        { name: "from 2027 instead of 2024", changes: [change("pension_sustainability_weight", 0.25, 0, FIRST)], options: oldLaw },
        { name: "and 100,000 migrants a year fewer", changes: [change("pension_sustainability_weight", 0.25, 0, FIRST)],
          options: { ...oldLaw, scenario: older } },
      ] },
    { id: "council-2023-prices", what: "Pensions in payment follow prices", doc: "svr-2023-24-ch5", measure: "running pensions follow prices", years: council,
      levelOfAll: true, steps: [
        { name: "from 2027 instead of 2024", changes: prices, options: oldLaw },
        { name: "and what 2024 to 2026 would have taken off", changes: prices, options: { ...oldLaw, plus: earlierPrices(sources) } },
      ] },
    { id: "council-2023-floor", what: "48% for good, paid by contributions", doc: "svr-2023-24-ch5", measure: "guaranteed pension level of 48%", years: council,
      steps: [
        { name: "48% as the law counts", changes: [change("pension_level_floor", "none", 0.48, FIRST)], options: oldLaw },
        { name: "as if our level without the guarantee ran 1.3 points higher, about where the council's does in 2035",
          changes: [change("pension_level_floor", "none", 0.467, FIRST)], options: oldLaw },
        { name: "with the lift of the level that the council has in that year", changes: [change("pension_level_floor", "none", 0.467, FIRST)],
          options: { ...oldLaw, plus: sameLift("svr-2023-24-ch5", "guaranteed pension level of 48%") } },
      ] },
    { id: "council-2023-civil", what: "New civil servants join", doc: "svr-2023-24-ch5", measure: "all new civil servants", years: council,
      steps: [
        { name: "from 2027 instead of 2024", changes: civilJoin, options: oldLaw },
        { name: "as many years after the start", changes: civilJoin, options: { ...oldLaw, later: 3 } },
      ] },
    { id: "council-2023-self-employed", what: "New self-employed must insure themselves, half of them here",
      doc: "svr-2023-24-ch5", measure: "new self-employed",
      years: council, steps: [
        { name: "from 2027 instead of 2024", changes: ownJoin, options: { ...oldLaw, setting: halfJoin } },
        { name: "with the 3.0 million uncovered people the council names, as many years after the start",
          changes: ownJoin,
          options: { ...oldLaw, setting: halfJoin, later: 3, chances: { selfEmployed: () => ({ ...own(), joins: widely }) } } },
      ] },
    { id: "council-2023-migration", what: "100,000 migrants a year more", doc: "svr-2023-24-ch5", measure: "100,000 more migrants", years: council,
      steps: [
        { name: "migrants work like all others at once", changes: migrants, options: oldLaw },
        { name: "nobody of them works in the first five years", changes: migrants, options: { ...oldLaw, setting: idleAtFirst(sources) } },
      ] },
    { id: "bill-2024", what: "48% until 2039 and what follows, paid by contributions", doc: "btd-20-11898", measure: "level of at least 48%",
      years: [2030, 2035, 2040, 2045], steps: [
        { name: "from 2027", changes: [change("pension_level_floor", "none", 0.48, FIRST)], options: { law: BILL } },
        { name: "with the lift of the level that the bill has in that year", changes: [change("pension_level_floor", "none", 0.48, FIRST)],
          options: { law: BILL, plus: sameLift("btd-20-11898", "level of at least 48%") } },
      ] },
    { id: "fund-2024", what: "10 billion euros a year more from 2036", doc: "btd-20-11898", measure: "10 billion euros a year", years: [2040, 2045],
      steps: [{ name: "on top of 48% for good", changes: [change("pension_federal_extra", 0, 10, "2036-01-01", { moves: "not at all" })],
        options: { law: BILL, both: [change("pension_level_floor", "none", 0.48, FIRST)] } }] },
    { id: "law-2025", what: "48% until 2031, paid by the federal budget", doc: "btd-21-1929", measure: "level of at least 48%", years: [2030, 2031, 2035, 2040],
      inForce: true, steps: [{ name: "today's law against no guarantee from 2027", changes: [change("pension_level_floor", 0.48, "none", FIRST)] }] },
    { id: "bundesbank-2022-floor", what: "48% for good, paid by contributions", doc: "bbk-2022-06", measure: "guaranteed pension level", years: [2070],
      steps: [
        { name: "48%", changes: [change("pension_level_floor", "none", 0.48, FIRST)], options: oldLaw },
        { name: "with the lift of the level that the Bundesbank has (7.5 points)", changes: [change("pension_level_floor", "none", 0.48, FIRST)],
          options: { ...oldLaw, plus: sameLift("bbk-2022-06", "guaranteed pension level") } },
      ] },
    { id: "bundesbank-2026-weight", what: "Ageing factor counts a third", doc: "bbk-2026-08", measure: "ageing factor counts a third", years: [2050],
      steps: [{ name: "from 2032", changes: lighter }] },
    { id: "commission-2026-weight", what: "Ageing factor counts a third", doc: "ask-2026", measure: "ageing factor counts a third", years: [2040, 2060],
      steps: [
        { name: "from 2032", changes: lighter },
        { name: "and 100,000 migrants a year fewer", changes: lighter, options: { scenario: older } },
      ] },
    { id: "commission-2026-half-year", what: "Everybody's pension half a year later (paper: rate -0.35 to -0.5, level +0.3 to +0.5)", doc: "ask-2026",
      measure: "regular retirement age half a year higher", years: [["not named", 2050]], steps: [
        { name: "half of a later age turns into work, other ages stay", changes: [change("retirement_age", 67, 67.5, "2032-01-01")] },
        { name: "everybody retires later in step, all ages move", changes: [change("retirement_age", 67, 67.5, "2032-01-01"), ...otherAges],
          options: { chances: ALL_LATER } },
        { name: "and no guaranteed level that swallows the gain until 2031", changes: [change("retirement_age", 67, 67.5, "2032-01-01"), ...otherAges],
          options: { ...oldLaw, chances: ALL_LATER } },
      ] },
    { id: "commission-2026-self-employed", what: "Self-employed without other cover join, also those in business (paper: level up to +0.6)", doc: "ask-2026",
      measure: "all self-employed", years: [["medium term", 2040]], steps: [
        { name: "only new ones from 2028", changes: [change("pension_covers_self_employed", 0, 1, "2028-01-01")] },
        { name: "all, and nobody opts out", changes: [change("pension_covers_self_employed", 0, 1, "2028-01-01")], options: { setting: allInBusiness } },
        { name: "and no guaranteed level that swallows the gain until 2031", changes: [change("pension_covers_self_employed", 0, 1, "2028-01-01")],
          options: { ...oldLaw, setting: allInBusiness } },
      ] },
    { id: "commission-2020-life", what: "Retirement age follows life expectancy, two thirds",
      doc: "kvg-2020", measure: "regular retirement age", years: [2045, 2060],
      steps: [
        { name: "half of a later age turns into work, other ages stay", changes: [life("2032-01-01")], options: oldLaw },
        { name: "everybody retires later in step, all ages move", changes: [life("2032-01-01"), ...otherAges], options: { ...oldLaw, chances: ALL_LATER } },
        { name: "and people live as long as the office's high assumption has it", changes: [life("2032-01-01"), ...otherAges],
          options: { ...oldLaw, chances: ALL_LATER, scenario: { lives: "high" } } },
      ] },
    { id: "council-2020-45-years", what: "No full pension after 45 years", doc: "svr-2020-21-ch6", measure: "no full pension after 45 years", years: [2030],
      steps: [{ name: "from 2029 instead of 2021, as many years after the start", changes: [change("early_full_pension_age", 65, 67, "2029-01-01")],
        options: { ...oldLaw, later: 8 } }] },
    { id: "council-2016-69", what: "Retirement age up by a month a year from 2031, 69 in 2060",
      doc: "svr-ap-2016-05", measure: "regular retirement age rises by one month",
      years: [2060], steps: [
        { name: "other ages stay", changes: [monthly()], options: { ...oldLaw, scenario: older } },
        { name: "three quarters of a later age turn into work, all ages move", changes: [monthly(), ...otherAges],
          options: { ...oldLaw, scenario: older, chances: { worksOn: 0.75, drawsBefore: 0 } } },
      ] },
    { id: "council-2016-floor-45", what: "45% for good, paid by contributions",
      doc: "svr-ap-2016-05", measure: "guaranteed pension level of 45%", years: [2060],
      steps: [
        { name: "45%", changes: [change("pension_level_floor", "none", 0.45, FIRST)], options: { ...oldLaw, scenario: older } },
        { name: "with the lift of the level that the council has (3 points)", changes: [change("pension_level_floor", "none", 0.45, FIRST)],
          options: { ...oldLaw, scenario: older, plus: sameLift("svr-ap-2016-05", "guaranteed pension level of 45%") } },
      ] },
    { id: "council-2016-both", what: "New civil servants and new self-employed join",
      doc: "svr-ap-2016-05", measure: "all new civil servants and all new", years: [2060],
      steps: [
        { name: "from 2027 instead of 2016", changes: [...civilJoin, ...ownJoin],
          options: { ...oldLaw, scenario: older } },
      ] },
    { id: "council-2016-self-employed", what: "New self-employed without other cover join",
      doc: "svr-ap-2016-05", measure: "all new self-employed without", years: [2060],
      steps: [{ name: "from 2027 instead of 2016", changes: ownJoin, options: { ...oldLaw, scenario: older } }] },
    { id: "council-2016-migration", what: "100,000 migrants a year more", doc: "svr-ap-2016-05", measure: "100,000 more migrants", years: [2060],
      steps: [
        { name: "from 250,000, not from 100,000", changes: migrants, options: oldLaw },
        { name: "nobody of them works in the first five years", changes: migrants, options: { ...oldLaw, setting: idleAtFirst(sources) } },
      ] },
  ];
}
const monthly = (): CheckedChange => change("retirement_age", 67, 69, "2031-01-01", { fullFrom: "2057-01-01" });

// --- Assumptions of a paper that need a calculation of their own ---

/** People of these ages are taken as those who move; the newcomers of the last years are taken out of work there. */
const MOVERS = { fromAge: 20, toAge: 44 }, IDLE_YEARS = 5, MORE_MIGRANTS = 100_000;

function idleAtFirst(sources: Sources): (setting: PensionSetting) => PensionSetting {
  const { people, shares } = outlook(sources);
  const points = (year: number): number => {
    const i = Math.min(year, people.from + people.men.length - 1) - people.from, now = shares(year), ages = { all: 0, atWork: 0 };
    for (const sex of ["men", "women"] as const) for (let age = MOVERS.fromAge; age <= MOVERS.toAge; age += 1) {
      ages.all += people[sex][i]![age]!;
      ages.atWork += people[sex][i]![age]! * now[sex][age]!;
    }
    return -(Math.min(IDLE_YEARS, Math.max(0, year - START)) * MORE_MIGRANTS * (ages.atWork / ages.all)) / ages.all;
  };
  return (setting) => (setting.netMigration ? { ...setting, moreWork: [...setting.moreWork, { ...MOVERS, points }] } : setting);
}

/** The same lift of the level costs the same: our cost per point of the level, times the lift that a paper has. The base of an older paper falls further. */
const sameLift = (doc: string, measure: string) => (before: Outlook, after: Outlook, year: number): Effect => {
  const ours = effect(before, after, year), lift = officialOf(doc, measure, "pension_level_before_tax", String(year));
  if (lift === undefined) throw new Error(`${doc} has no level for ${year}`);
  const more = (100 * lift) / ours.level - 1;
  return { rate: ours.rate * more, level: ours.level * more, federal: ours.federal * more };
};

/**
 * Pensions already paid at the end of 2026 would be lower if they had followed prices from 2024 on. What is left of them in a year is known; how far a lower
 * average pension lowers the rate is taken from our own run.
 */
function earlierPrices({ ledger }: Sources) {
  const place = "DE", world = TODAY, value = (year: number) => ledger.known("pension_value", `${year}-07-01`, { place, world })!.value;
  const growth = (year: number) =>
    (ledger.known("price_growth", year, { place, world }) ?? ledger.known("price_growth", year, { place, world, variant: "government" }))!;
  const prices = [2024, 2025, 2026].reduce((all, year) => all * (1 + growth(year).value), 1), first = "2023-07-01";
  const west = (ledger.known("pension_value", first, { place, world }) ?? ledger.known("pension_value", first, { place: "DE-W", world }))!.value;
  const behind = prices / (value(2026) / west) - 1;
  return (before: Outlook, after: Outlook, year: number): Effect => {
    const { from, byStart } = after.ownRise!, parts = byStart[year - from]!, left = parts[0]! / parts.reduce((all, x) => all + x, 0);
    const row = after.rows[year - START]!, level = 100 * behind * left * row.level * (row.inPayment ?? 1), settled = effect(before, after, 2060, true);
    return { level, rate: (level * settled.rate) / settled.level, federal: (level * settled.federal) / settled.level };
  };
}
