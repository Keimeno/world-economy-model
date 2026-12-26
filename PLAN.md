# World Economy Model: the plan

Working title. Second version of 25 December 2026, after two outside reviews and our own checks. What changed and why is in
[DECISIONS.md](DECISIONS.md).

**Where we are (26 December 2026).** Every step of the build order has been worked on once; not every pass mark is met (section 5). German pension law is right to the cent for all 22 years since 2005. **The
pension forecast did not pass its own test:** put back to 2015 to 2025 it was about as good as the government's, not better, and its ranges were far too narrow. The calculator now answers "[what would it change?](views/WHAT-IF.md)" for pension reforms, knows [five more countries](views/COUNTRIES.md), and works out taxes and benefits of a
[household](views/HOUSEHOLDS.md). The [first experiments](experiments/README.md) on the economy found nothing that helps to say beforehand what will happen, so AI, a US slump and war are answered [as scenarios](views/answers/README.md).
Seven [party programmes](views/PROGRAMMES.md) have been read and calculated; that test is not passed either.

**The goal: any country, any policy, any event.** Change a law, a budget, a price, a technology or a war, and see who gains, who loses, by how much,
and how sure we are. Every answer is a difference ("against today's law") with a range.

**The way there: two calculators, joined in one direction.** The first covers rules and people: population, pensions, taxes, households. It can be close to
exact and is built now. The second covers the economy and the world: AI, trade, war, budgets. It stays an experiment until it beats simple rules on past
cases. It hands the first one yearly paths of pay, jobs and prices. The household tool is a view of the first.

**The first question:** where does Germany's pension system lead? ([QUESTIONS.md](QUESTIONS.md))

| File | What is in it |
| --- | --- |
| [STANDARDS.md](STANDARDS.md) | rules for code, money, ranges and records, and what checks each of them |
| [DECISIONS.md](DECISIONS.md) | every decision with its reason and evidence |
| [EXPERIMENTS.md](EXPERIMENTS.md) | what we tested on the past, and what comes next |
| [backtests](backtests/README.md) | the numbers behind this plan |
| [research](research/WHAT-IT-MEANS.md) | what others found |

## 1. What it can answer

| Question | Can it? | Why |
| --- | --- | --- |
| Where does today's pension law lead, and what would change it? | **Yes, with ranges. Built** | The law is exact. People, jobs and pay are ranges. Of 49 official estimates of reforms we meet 28 within 0.2 points of the contribution rate at once. |
| What would this programme change for a household like mine? | **Today's law yes. Programmes only in part** | Official examples are met to the euro. The exam with a research institute's households is not passed: of 175 published results 128 lie within 25 euros a year, but only one of five household types is close enough on average. Most large misses are at low pay and for families. |
| What does a whole programme cost, and which of two does more for low incomes? | **Income tax only, with a wide range. Test not passed** | Where the text names all numbers, as for one of seven programmes, we are within 5% of two institutes. Where rates at the top rise, we count too much. Where the text says "clearly higher", [our range](views/PROGRAMMES.md) for one party runs from 30 to 136 billion euros a year. Jobs and house prices: not yet. |
| What happens if gas stops, a tariff comes, a border closes? | **Experiment** | An industry model got Britain's lockdown right within a point. For German gas the big model alone was ten times too low. |
| What happens to jobs and pay if AI takes over x% of the work? | **Experiment, as scenarios** | Two leading studies use the same formula and differ tenfold: the inputs decide. |
| What will growth be in 2028? | Only as background | The IMF beats a ten-year average by 7 to 12%. |
| When is the next recession, where will shares stand? | **No** | Seen a year ahead in 8 of 113 cases. |

| Place | What we may say |
| --- | --- |
| Household type | Euros a year from taxes, benefits and pensions |
| Country | Size and direction of a change, with a range |
| Large region (a German state) | The same, plus the region's own trend |
| District | "Hit about twice as hard as average", with a range |
| Below | Facts only, no effects |

**Any country, honestly.** Every country gets an answer on one of three levels, and the answer says which: its own rules and figures (pensions: Germany and
five others; taxes: Germany here, 38 countries in Zenarios), its own figures with effects from similar countries (about 180), or averages of similar countries.

## 2. Two calculators

```
ECONOMY AND WORLD, experiments             RULES AND PEOPLE, built first

AI and technology  \                       people by age
budgets and laws    \    yearly paths of     -> work and pay
trade, energy, war   >   pay, jobs, prices,    -> pension law and its money
regions             /    interest, migration     -> households in euros
```

Until an experiment has passed, the paths come from official forecasts, with a low and a high version.

**An example.** A US downturn hits a pensioner in Germany. The second calculator turns it into a path of German jobs and pay. The first turns that path into less
money for the pension system, a smaller rise of pensions, and euros a month for one household.

**Why not everything in one.**

- Blocks that change the same data within one year get in each other's way. In a [small test](backtests/design-checks/block_order.mjs) the result depended on which
  block ran first, and the books were up to 5% off.
- An uncertain economy does not spoil a comparison, as long as both runs use the same path. With pay uncertain by 10%, a single person on 50,000 euros gains
  2,080 to 2,810 euros a year under one programme. With a different pay in each run it would be -1,900 to 6,190 ([test](backtests/design-checks/paired_runs.mjs)).
- The two can be built, checked and replaced apart. If the experiments fail, population, pensions and households still stand.

**Feedback** (households spend less, so firms earn less) comes in when a replay shows that it makes results better. The blocks concerned are then repeated within
the year until nothing moves.

**Nothing is counted twice.** A published effect of a budget cut already contains how households react. A block that uses it is never combined with a block that
calculates the same reaction.

## 3. Exact, range or switch

| Part | How | What our checks and the research say |
| --- | --- | --- |
| Taxes, contributions, pension formulas | exact | 7 euros a year off for German employees without children |
| Money within the first calculator | exact | adds up every year; what comes from outside has a named account |
| Growing older, for people already born | narrow range | people aged 65 to 84: 4% off after 10 years, 10% after 20, mostly too low, because people live longer |
| Births and migration | wide range | working age 4% and 7% off, children 8% and 18% |
| Pay, jobs, prices | path with a range, from outside | even the IMF is only 7 to 12% better than an average |
| Spread of a technology that is already visible | curve, about 5 points up or down, one to two years ahead | AI in EU firms 2026: 33.0% expected two years before, 28.5% one year before, 32.5% came |
| How people and firms react | range from studies, by situation | size right within a third in only 4 of 18 past events |
| Start of a technology, war, crisis, result of an election | switch in the question | at the end of 2023 no rule saw the AI wave |
| The policy itself | the input, as written | several readings where the text is vague |

**How ranges are made.** Low and high are the 10% and 90% points, not hard limits. Uncertain values can hang together, so every answer shows its range twice: with
values drawn separately and with values that move together. This decides a lot: for AI's effect on output by 2030 the sketch gives 2.6 to 12.6%, and 1.5 to 33% if the
uncertain values move together ([test](backtests/design-checks/linked_draws.mjs)). Details are in [STANDARDS.md](STANDARDS.md).

## 4. From question to answer

1. **A question is a data file:** what changes, by how much, when, where, from which source. A change is a number, a table (a tax curve, a list of who is covered) or a
   named variant of a rule. A single party's wish never becomes a lever of its own.
2. **A programme counts as written.** Numbers in the text are taken over. Where it is vague, a person sets a low, a middle and a high reading with the reason. A language
   model may prepare this, but until a person has checked it the answer carries the lowest grade.
3. **Effects come from a short checked list,** each with range, situation and a link to the notes. `research/effects.csv` is the evidence behind it, not the input.
4. **Two runs on the same draws:** today's law and the change. Every measure also runs alone, because measures help or block each other.
5. **The answer:** the difference, both ranges, the assumption that decides most, a grade (data, checks, replays, fit for this question) and the date after which it should
   no longer be used. A language model may explain it, only with numbers from the run.

The party's name has no effect. We do not guess coalitions or which promises will be kept.

## 5. Build order

| Step | State on 26 December 2026 |
| --- | --- |
| 0. Small foundation | done: money labels, figures with two dates, paired runs, scores, `npm run check` |
| 1. People | **passed only in part:** works for 39 countries and beats the simple rule; ranges hold in 64 to 72% of later cases, below the target of 70 to 90%. Too many older people in Germany: the second version of the forecast takes the statistics office's |
| How many work | two better-looking rules failed on [years and countries nobody had seen](replays/work/RULES.md); the simple one stays |
| 2. German pensions | law passed for the pension value; the contribution rate is checked against the government's reports only. The [forecast](replays/de-pensions/results/locked.md) did not pass its test. First prediction published, [typical lives](views/PENSION-LIVES.md), [the way to 2070](views/LONG-RUN.md), [reforms](views/WHAT-IF.md). Five other countries: Austria, the Netherlands, France and Sweden pass, Denmark is 3.0 points off, and Germany itself 2.3 |
| 3. Households | official examples to the euro. **The exam with ZEW's households is not passed:** one of five types, and that one only with two readings of ours |
| 4. Joined questions | **not passed:** in the replay of 2009 three of four comparisons are better than "no downturn". No experiment hands over a path yet |
| 5. Reading programmes | **not passed:** for two of [seven programmes](views/PROGRAMMES.md) our range holds the sums that institutes print, and there it is very wide. Read tax by tax, [none is left](replays/programmes-2025/RESULT.md#tax-by-tax), because we count the end of the solidarity surcharge 10 to 15% too high. With an institute's own assumptions we come within 2.4 billion euros in seven of eleven cases; in the other four rates at the top rise, and we get 3 to 25 billion more than they do; only a part of the reason is known. The paper of the fourth institute, ifo, could not be opened, and the Dutch list has not been tried. No person has checked the readings yet |

Each step ends with something usable, and later versions have to pass its tests again.

| Step | What we build | What you can ask then |
| --- | --- | --- |
| **0. Small foundation** | labels for amounts, figures with two dates, paired runs with ranges and scores, one check command | nothing new yet |
| **1. People** | population by single age, 85 and older included; births, life expectancy and migration as ranges | How does a country age, and who can work? |
| **2. German pensions** | pension law, money in and out, work and pay, typical lives; then five other countries | Where does today's system lead, is it enough, what would change it? |
| **3. Households** | benefits, typical households, a view for one household | What does this programme mean for a household like mine? |
| **4. Joined questions** | paths from experiments that have passed go into the first calculator | What do a US downturn, AI or a war mean for pensions and households here? |
| **5. Reading programmes** | from a party programme to a list of changes, checked by a person | What does a whole programme do? |

**Done when**

- **Step 0:** the German taxes of the sketch give the same results in the new structure. The AI question shows both ranges. Impossible tax brackets and all planted mistakes
  are refused.
- **Step 1:** in 49 countries it scores better than today's [simple rule](backtests/population/cohort.py) for the working age, for 65 to 84 and for 85 and older, and the 80%
  ranges hold in 70 to 90% of the cases.
- **Step 2:** three things.
  1. Fed with the real pay, jobs and people of each year, the law part gives the yearly rise of the pension value since 2005 within 0.1 points in every year, and the
     contribution rate in the years in which no law fixed it. A [first try](backtests/design-checks/pension_formula.py) with two inputs is 0.65 points off on average.
  2. In Austria, Sweden, the Netherlands, Denmark and France the pension of an average earner comes within 2 points of the OECD's figure.
  3. The first predictions are published with ranges: the pension value of July 2027 (known in spring 2027), the contribution rate of 2028 (known in autumn 2027), then both
     for 2030 and 2035.
- **Step 3:** official calculators are met to the euro. Every household type that ZEW published, lowest pay included, is less than 25 euros a year off on average.
- **Step 4:** the downturn of 2009 is replayed with the forecasts of early 2009, and German pension rises and contributions from 2009 to 2012 score better than "no downturn".
- **Step 5:** for the German programmes of 2025 our readings span those of the four institutes, counted over the same taxes. The Dutch list of about 1,030 measures is found
  and dated; that is the easy case, because parties and planning bureau settle the wording together.

**Not a proof:** foreseeing the contribution rate of 2025. It is one number, and a law of 2018 made 18.6% the minimum until 2025.

**Alongside, in its own session: the timeline.** [timeline/](timeline/README.md) collects past decisions and events and delivers the cases for replays, in this order: a
trial with ten German events, then all of Germany with several agents at once, then the rest of the world once Germany is verified. Step 2 needs pension and labour law first.

**Alongside: the public record.** We know how every past case ended, so only dated predictions prove accuracy. The [first ten](predictions/README.md) are from 25 December
2026; each step adds its own.

## 6. Experiments on the economy and the world

**State on 26 December 2026:** the first three have been scored once on locked countries ([results](experiments/README.md)). No path goes into the first calculator. The experiment on regions has not begun. The table is the plan as it was written before.

| Experiment | Past cases | Has to beat | First hurdle |
| --- | --- | --- | --- |
| Budgets and laws: growth, jobs | [324 budget changes](research/data-sources/fiscal-change-records.md) in 31 economies, 1978 to 2020 | "no effect" and "the same effect everywhere" | the list exists only as tables in an IMF paper; commercial reuse needs permission |
| Technology: spread, jobs, pay | computers from 1995, robots from 1994, AI in firms since 2021 | "no change" and "the same trend" | the start of a wave stays a switch |
| Trade, energy, war | US downturns, Ukraine 2022, Russian gas, Swiss franc 2015, tariffs 2018 and 2025 | "the same miss for all countries" | trade tables from the OECD; the free GTAP 10 archive may be used, republishing it is unclear |
| Regions | jobs in about 1,200 European districts since 2014 | each region's own trend | offices overwrite old figures |

Rules for all of them:

1. Cases are split before anyone looks at results: one part to learn from, one to choose with, and a locked part that is opened once.
2. The famous cases shaped our design. They are examples, not proof.
3. The score counts the distance from the outcome and the width of the range, so a wide range costs points.
4. Effects published after the event are switched off (`source_year` in `effects.csv`).
5. How the central bank reacts, whether there is spare capacity and whether debt raises interest rates are separate scenarios. They are not mixed into one range.
6. An experiment is a folder with a script and a result. Only when it passes does its path go into the first calculator.

## 7. Not in this plan

- One system of equations for the whole world.
- Results by income tenth. They need household records (SOEP, EU-SILC) that may not be used commercially.
- The French election of 2027. The French page of Zenarios goes its own way.
- A general language for laws. Each country's law is its own code.
- Our own growth forecast as a product.
- What nothing needs yet: a store for results, automatic reruns, answers calculated in advance. Each has a trigger in [STANDARDS.md](STANDARDS.md). Currencies and an invented test country came with the five countries.

## 8. What has to be set up

| What | For | State |
| --- | --- | --- |
| Population by single age, 49 countries | step 1 | here, from Eurostat, up to age 99; only in today's revised version, old editions were not kept |
| Pension value, contribution rate, average pay, life tables since the 1950s | step 2 | here: `data/facts/de-pensions` (from 2000 on) and `timeline/rates/DE-pensions.csv` (rate from 1957, pension value from 1992 on). Life expectancy is worked out from deaths by age, `data/facts/people` |
| Income and spending of the pension system by year | step 2 | here, 2000 to 2025, from the government's pension reports |
| German pension and tax rules as code | steps 0, 2, 3 | done, in `rules/de`; the tax and points rules came from Zenarios with the owner's agreement |
| Benefits | step 3 | done from the laws themselves, in `rules/de/benefits`: basic support, housing benefit, child supplement, child benefit, support in old age, advance on maintenance |
| Effect sizes | experiments | 1,049 rows of evidence, about three quarters of them without a full range and in 56 units; about 70 ranges proposed in two summaries are the start of the checked list |
| Who buys from whom: 80 economies, 50 industries | experiments | one free OECD file, not used yet |
| Past decisions with date and size | replays | in `timeline/`: Germany and the United States done, the rest being built |
| Second place for raw copies | everything | official tables: a private repository, add-only, with checksums. Source documents (papers as PDF): still on one Mac only |

Licences: Eurostat is free with credit, for commercial use without the rows for countries outside the EU, EFTA and the candidates. IMF figures need permission for commercial use.

## 9. What we reuse

- **Zenarios:** tax rules for 38 countries (most within 0.75 to 2 points of the OECD's figures, 63 German payslips to the cent), German pension rules, repeatable random numbers,
  readers for World Bank, OECD and Eurostat data, 400 German districts. Not its projection engine: it follows one household and knows no economy around it.
- **PaperScores:** the Rust service with its job queue, batch calls to language models, spending limit and the check that every quote really stands in the source. That is the
  machine for reading programmes and studies.
- **Open models:** the World Bank's country models and solver, the Federal Reserve's US model as a check, the Bank of England's package for scoring forecasts.

## 10. Speed

- **First calculator:** TypeScript. The German tax rules handle 2.6 million people a second on one core.
- **Second calculator:** a simple pass through 80 countries and 50 industries takes 26 ms in Rust. With prices, demand and wages that adjust it takes about
  [4 times as long](backtests/design-checks/trade_solver.rs), measured with made-up data. 10,000 variants over ten years are then a matter of roughly 25 minutes on this Mac.
- So experiments run beforehand and store their paths. Sliders work on the first calculator or on stored paths. The two programs exchange one file per question.
- We do not simulate every single person: the research shows no gain for growth forecasts, and typical households are enough for taxes.

## 11. Risks

- **False precision.** One number without a range, or a range that is too narrow, would be the fastest way to lose trust.
- **Knowing the end.** Our design was made by people who know what happened. Locked cases and dated predictions are the answer to that.
- **Too much foundation.** Step 0 ends when pensions can start.
- **Wrong inputs.** A replay with wrong figures proves the wrong thing. Even official growth figures move for years: in 35 rich countries today's figure is 0.7 points away,
  on average, from the one published two years after the event ([check 8](backtests/README.md)).
- **Fixed effects.** An effect learned in one crisis failed in the next period (backtest 2).
- **Politics.** Same rules, order and length for every party, all inputs open, no scores, no advice on whom to vote for.
- **Old data and licences.** Offices overwrite regional figures, so we save dated copies from day one. Household records are for research only.
