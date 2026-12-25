# World Economy Model: the plan

Working title. A calculator for "what if" questions about economies and societies: change a law, a budget, a price, a
technology or a war, and see who gains, who loses, by how much, and how sure we are.

**The goal: any country, any policy, any event, all in one connected world.** A war changes trade and energy, these change
prices and jobs, these change pensions and the budget, and in the end the money in one household. The household tool is not a
second product. It is the same result, read out for one family.

Next to this file: [QUESTIONS.md](QUESTIONS.md) (what to answer, German pensions first) and [EXPERIMENTS.md](EXPERIMENTS.md)
(what we tested and what comes next).

Based on [the research](research/WHAT-IT-MEANS.md) and [our own tests](backtests/README.md) of 25 December 2026.

## 1. What it can answer

| Question | Can it? | Why |
| --- | --- | --- |
| What would this programme change for a household like mine? | **Yes for taxes, benefits are missing** | For employees without children our tax code matches a research institute to 7 euros a year on average. |
| Which of two programmes does more for low incomes, jobs, house prices? | **Yes, to be built** | Errors that hit both sides cancel out. The Dutch have done it since 1986. |
| What happens if gas stops, a tariff comes, a border closes? | **Yes, with a wide range** | An industry model got Britain's lockdown right within a point. For German gas the big model alone was ten times too low. |
| What happens to jobs and pay if AI takes over x% of the work? | **As scenarios with dials** | Two leading studies use the same formula and differ tenfold: the inputs decide. |
| What will growth be in 2028? | Only as background | The best forecasters beat a ten-year average by 7 to 12%. |
| When is the next recession, where will shares stand? | **No** | Seen a year ahead in 8 of 113 cases. |

Every answer is a **difference with a range**: "against today's law, between -0.4 and +0.1%, most likely -0.2%".

| Place | What we may say |
| --- | --- |
| World, country | Size and direction of a change, with a range |
| Large region (a German state) | The same, plus the region's own trend |
| District | "Hit about twice as hard as average", with a range |
| Below | Facts only, no effects |
| Household type | Euros a year from taxes and benefits |

**Any country, honestly.** Every country gets an answer, on one of three levels, and the answer says which. The range grows
where the data gets thin.

| Level | What it uses | Countries |
| --- | --- | --- |
| Own rules | own tax and pension law, own figures | 38 for taxes, Germany first for the rest |
| Own figures | own population, trade and national accounts, effect sizes from similar countries | about 180 |
| Neighbours | averages of similar countries | the rest |

## 2. What is calculated and what is drawn

Our tests decide this, not taste. Exact where rules or bookkeeping decide, drawn from a range where people decide, and a
switch where nobody can know.

| Part | How | What our tests and the research say |
| --- | --- | --- |
| Taxes, contributions, benefits, pension formulas | exact | law; 7 euros a year off for German taxes |
| Bookkeeping: budgets, trade, who owes whom | exact | must add up in every year, or the run stops |
| Ageing of people already born | nearly exact | older people 4% off after 10 years, 10% after 20 |
| Births, migration | drawn | working age 4% and 7% off, children 8% and 18% |
| Spread of a technology that is already visible | curve with a range | AI in EU firms 2026: 33.0% said two years before, 32.5% came |
| How people and firms react: jobs, prices, hours, investment | drawn from published ranges | size right within a third in only 4 of 18 past events |
| General growth, inflation, unemployment | simple rule with a wide range | the best forecasters win by 7 to 12% |
| Start of a new technology, war, crisis, result of an election | a switch in the question | at the end of 2023 every rule missed the AI wave |
| The policy itself | the input | read three ways if the text is vague |

Many runs (thousands) carry the drawn parts through the exact ones. That gives the range, and shows which assumption decides.

## 3. How it works

1. **Question.** You ask in plain words. A language model turns it into a case sheet: which rule changes, by how much, when,
   where. Every line shows its source and can be edited. Vague promises get a low, a middle and a high reading, because
   reading is the largest source of error.
2. **Effects.** For each change the engine looks up the published range (`research/effects.csv`) that fits the situation: slack
   or boom, interest rates near zero or not, small open country or not.
3. **World model.** Countries and industries, linked by who buys from whom. Critical inputs such as gas get a line of their own,
   and a simple formula runs next to it as a check. Three switches are always visible, because they explain most differences
   between models: how the central bank reacts, whether there is spare capacity, whether public debt pushes up interest rates.
4. **Households.** The Zenarios tax rules, plus benefits, for a set of typical households weighted to the population.
5. **Places.** Exposure of the place times the measured effect.
6. **Many runs.** Starting data, effect sizes and the method itself are drawn at random in thousands of runs. The spread is the
   answer, and the engine names the three assumptions that matter most.
7. **Answer.** A language model explains the result. It may only use numbers from the run. Next to it stand the assumptions,
   which can be changed with sliders, a short grade sheet (data, checks, backtest, fit for this question) and the date after
   which the answer should no longer be used.

Every measure of a programme is run alone and then together with the others, because measures help or block each other.

A programme is shown in three layers: as written, as a likely coalition would change it, and what is likely to be carried
out (governing parties keep about 61% of their promises). The party's name has no effect in the engine, only its measures.

Language models read and explain. They never supply a number: they remember the past, so a backtest with them would look
better than it is.

## 4. What has to be set up

| Per | What | State |
| --- | --- | --- |
| Country | Yearly figures from seven free sources | one program for all countries |
| Country | Tax and contribution rules | done for 38; each needs a way to pass in changed rules |
| Country | Benefits | mostly missing, the largest piece; the EU's open model EUROMOD could supply them (licence still to confirm) |
| Country | Typical households with weights | missing; official household records may not be used commercially, published tables may |
| World | Who buys from whom: 80 economies, 50 industries | one free file |
| Lever | Effect with range and conditions | about 70 proposed ranges in the two policy summaries, 1,000 single results in the table |
| Programme | 19 to 177 measures per party in the Dutch case | read by a language model, checked by a person |
| Past measures | Date and size of each | nobody offers a list; we build it for the test countries |
| AI | 6 to 8 dials with low, middle and high | proposed in the research, first version runs |

## 5. What we reuse

- **Zenarios:** tax rules for 38 countries (most within 0.75 to 2 points of the OECD's figures, 63 German payslips to the
  cent), repeatable random numbers, readers for World Bank, OECD and Eurostat data, 400 German districts, and the French 2027
  page with its way of storing measures: wording, source, what is still missing.
- **Not from Zenarios:** the projection engine. It follows one household and knows no economy around it.
- **PaperScores:** the Rust service with its job queue, batch calls to language models, spending limit and check that every
  quote really stands in the source. That is the machine for reading programmes and studies.
- **Open models:** the World Bank's country models and solver, the Federal Reserve's US model as a check, the Bank of
  England's package for scoring forecasts.

## 6. Speed

TypeScript for households, Rust for the world model only (11 times faster there, `backtests/speed`). Measured: one scenario
through 80 countries and 50 industries in 26 ms, 10,000 variants over 10 years in about 6 minutes on this Mac, a smaller world
in 8 seconds. We do not simulate every single person: the research shows no gain for growth forecasts, and typical households
are enough for taxes.

## 7. Code structure

Few blocks of code, many questions as data. A first working version is in [engine/](engine/README.md): 120 lines, two blocks,
eight questions.

```
engine/
  run.mjs          checks a question, draws uncertain values, runs the blocks, reports
  modules/         one block per mechanism: german-taxes, ai-output, later world-model, benefits, regions
  state/           the shared world: places, years, quantities with units
  questions/       one data file per question
  events/          wars, shocks, technologies: data files that questions can include
  views/           household, country, table: read the state, calculate nothing new
  known/           published results that every version has to match
data/              dated editions, never overwritten
```

A question looks like this. It holds no code, and every change names its source:

```json
{
  "id": "ai-2030",
  "question": "How far could AI move output, pay and labour's share by 2030?",
  "engine": "0.1",
  "changes": [
    { "block": "ai-output", "lever": "reach", "value": { "low": 0.2, "middle": 0.3, "high": 0.5 }, "source": "Korinek and others 2026, table 1" }
  ],
  "ask": ["output", "pay", "labour_share"]
}
```

**How everything works together.** All blocks read and write one shared state: people by age, jobs, pay, prices, output by
industry, budgets, trade, for every place and year. Blocks never call each other. The runner goes year by year and runs the
blocks a question needs, so a war, a US downturn and a pension reform can stand in the same question. An event is a data file
like a question. A **view** reads the state for one purpose: one household, one country page, one table.

**How far can configuration go?** Three steps, and each new wish starts at the first:

1. **Change values.** Any lever of any block, as a number or a range. Covers most questions, no code.
2. **Choose a method.** Where experts disagree, a block offers named variants (for example two ways to count what a tax rise
   costs). The question picks one, or runs both.
3. **Add a block.** Only when the mechanism does not exist yet. The runner stays as it is, and every question can use the block.

**What keeps it maintainable**

- A block knows nothing about parties, elections or files. It names its levers with unit and limits, and has one function.
- The runner has no special cases. If a question does not fit, a lever or block is missing, never an `if`.
- Strict checks: unknown fields, values outside the limits and changes without a source are errors, with the reason.
- Every question names the engine version, later the data edition too. A saved answer can be repeated exactly.
- Known results are tests. Today: five party programmes against ZEW and three AI scenarios against the paper.
- Every lever needs a question that uses it and a test that covers it. What nobody uses goes out.
- When it grows: TypeScript with Zod for the checks, as in Zenarios, the tax rules as a shared package for both projects, and
  Rust behind the same interface for the world model.

## 8. Build order, each step with a pass mark

Every step ends with something that can be used and with tests that all later versions must pass again.

| Step | What we build | What it answers when done | Pass mark |
| --- | --- | --- | --- |
| **0. Foundation** | shared state, checks, dated data store, the runner year by year, scoring | nothing yet, carries all the rest | the two blocks of the sketch run on it, same results |
| **1. People** | population of every country by age: ageing exact, births and migration drawn | how countries age | 80% ranges hold in 80% of the cases for 49 countries |
| **2. Pensions, Germany first** | work and pay (simple), pension rules, money, typical lives, then five other systems | question 1 | contribution rate 2025 closer than the government's reports of 2010, 2017 and 2020 |
| **3. Households** | tax rules as a shared package, benefits, typical households with weights | question 2, and the **household tool** | seven German programmes including low incomes: within 1 point of ZEW per tenth |
| **4. A country's economy** | jobs, pay, prices, budget, effect sizes by situation | what a law does to a country | the outcome inside our range in 4 of 5 past events, closer than "no effect" in 4 of 5 |
| **5. AI and technology** | spread, jobs, pay, state income | question 3 | computers from 1995 and robots from 1994 beat "nothing changes" |
| **6. The connected world** | trade and energy between countries, events: war, tariffs, a US downturn | question 4 | Ukraine 2022, Russian gas and the Swiss franc beat "same miss for all" |
| **7. Regions** | large regions, then exposure by district | where it hits | better than each region's own trend |
| **8. Reading programmes** | party programme to list of changes, checked by a person | whole programmes of any party | the Dutch list of about 1,030 measures found and dated |

**Runs next to all steps:** the public record. A dated prediction is the only proof of accuracy, and its clock starts when it is
written down. The [first ten](predictions/README.md) are from 25 December 2026; each step adds its own.

**What we can build now:** steps 0 to 3. The data is free, the rules are law, and most of the code exists in Zenarios. Steps 4 to
6 start as experiments and become blocks only if they pass. If they fail, the first four steps still stand: ageing, pensions,
taxes and households for real countries.

**One date to keep in mind:** the French presidential election on 18 April and 2 May 2027. The French income tax of three
candidates is already calculated on the Zenarios website, so France is the natural second country for step 3.

## 9. Cases to try first

The tests for steps 3 to 6. The full list with what is done is in [EXPERIMENTS.md](EXPERIMENTS.md).

| Case | Said beforehand | What came | Tests |
| --- | --- | --- | --- |
| Seven German programmes 2025 | results from ZEW, ifo, DIW, IW | | households, then budget |
| Ten Dutch programmes 2025 | CPB: about 1,030 measures in, 40 results per party out | | everything at country level |
| German minimum wage 2015 | 426,000 to 911,000 jobs lost | 0 to 260,000 | households, jobs |
| Budget cuts in Europe 2010 | misses unrelated to the cuts | 1.1% of GDP lost per 1% cut, on top of the forecast | slump or boom |
| Germany without Russian gas 2022 | 0.5 to 12.7% of GDP lost | 0 to 4.1% | industry links |
| Swiss franc 2015 | growth -0.5 or 0.9% | 1.5%; factory jobs -4% | currency, exports |
| US tariffs 2025 | prices +2.3% | +0.5 to 1.0% | trade, who pays |
| AI in Germany, the US and India | nothing to compare yet | | dials; a dated live record |

The bar is high: in 7 of 18 past events "no effect" was closer than the best-known forecast. In every replay all effect
sizes published after the event are switched off (`source_year` in `effects.csv`), or the engine would know the answer.

## 10. Risks

- **False precision.** One number without a range would be the fastest way to lose trust.
- **Politics.** Same rules, order and length for every party, all inputs open, no scores, no advice on whom to vote for.
- **Fixed effects.** An effect learned in one crisis failed in the next period (backtest 2).
- **Old data.** Regional figures are overwritten by the offices. We save dated copies from day one.
- **Licences.** IMF figures need permission for commercial reuse; household records are for research only.
