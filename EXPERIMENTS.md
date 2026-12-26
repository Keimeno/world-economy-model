# Experiments

Test nearly everything on the past before trusting it on the future. Rules for every test: use only what was known at the time, compare with "no change" and one simple
rule, fix the pass mark first, and write the result down even if it is bad.

## Done

| Test | Result | What it means |
| --- | --- | --- |
| [AI's spread until now](backtests/ai-spread/hindcast.py), EU firms, 2026 (32.5% came) | Standing at the end of 2023 every rule gives about 9%, at the end of 2024 the S-curve gives 33.0%, at the end of 2025 only 28.5% | The start of a wave cannot be seen. After that the curve is about 5 points off, one to two years ahead. The hit of 33.0% was partly luck |
| [Population](backtests/population/cohort.py), 49 countries | Older people: 4% off after 10 years, 10% after 20. Working age: 4% and 7%. Children: 8% and 18% | All three need a range, older people too: the rule forgets that people live longer |
| [Longer lives](backtests/design-checks/longevity.py) | Miss for people aged 65 to 84 after 20 years: 9.0% with the old rule, 7.1% when survival keeps improving at half the past speed | The fault is known, not solved. The speed was chosen on the same data |
| [Tuning](backtests/tuning/blend.py) forecasts of growth, inflation, unemployment | A mix tuned on 2008 to 2014 was up to 3% better there. On 2015 to 2022 it was better in 1 of 6 cases, worse in 4 | Tuning weights finds noise. Better rules and better data help |
| [Tax rules](backtests/german-households/zew_households.mjs), five German programmes | 7 euros a year off on average, 310 at the lowest pay | Tax rules can be exact. Benefits were missing then. The exam with them is further down: "Tax and benefits of households" |
| [Pension law](rules/de/pension/value.test.ts), 2005 to 2026, with the official inputs | right to the cent in all 22 years | The law can be calculated exactly |
| [The government's 22 pension reports](replays/de-pensions/REPRODUCE.md), fed with their own assumptions | contribution rate 0.06 points and level 0.11 points off on average | We know how the government calculates |
| [Pension forecast](replays/de-pensions/results/locked.md), put back to the reports of 2015 to 2025, scored once | miss 0.96 of the government's, 1.05 with equal weights; ranges held in 53 and 31% instead of 80% | **Not passed.** Not better than the government. All forecasts were too pessimistic in the same direction |
| [How many people work](replays/work/RULES.md), two new rules on years and countries nobody had looked at | People followed by year of birth: 13% worse than the rule in use after 5 years, 12% after 10. Leaning on other countries: 1.5% and 9% worse | Not passed, closed. The rule in use was confirmed: 5.1% off after 5 years in Europe since 2015, "shares stay" 6.6% |
| [Statistics office against us](replays/people/OFFICE.md), seven old forecasts | People of 65 and older: 1.5% off, ours 3.7%. Working age and migration: about level | The office's older people are taken over in the [second version](replays/de-pensions/SECOND.md) of the pension forecast |
| [Reforms](views/WHAT-IF.md) next to 49 official estimates | 28 met within 0.2 points of the contribution rate, 13 more with the paper's own assumptions, 8 open | Good enough to compare reforms, not to predict the rate |
| [Pensions of six countries](views/COUNTRIES.md) against the OECD | Austria, the Netherlands, France, Sweden within 0.5 points; Denmark 3.0 off, Germany 2.3 | Passed for four of the five new countries. **Not passed** for Denmark and for Germany itself (mark: 2 points) |
| [Tax and benefits of households](views/HOUSEHOLDS.md) | official examples to the euro; ZEW's 175 results: 128 within 25 euros a year, one of five household types passes, and only with two readings of ours | **Not passed.** Today's law is safe, programmes at low pay are not |
| [Money of a tax change](replays/tax-laws/README.md) against the finance ministry, laws from 2021 on scored once | 12 printed effects: 2.5% off on average, 7.9% at most. Higher rates at the top, which no law had in these years: 15 to 25% too much | Passed for the kind of change that these laws made. Not usable for plans that raise the top rate a lot |
| [Seven party programmes](replays/programmes-2025/RESULT.md), two blind readers each, against DIW, IW and ZEW | our range holds the sums they print for two of seven parties; read tax by tax for none, because we count the end of the solidarity surcharge 10 to 15% too high. With their assumptions our calculator is within 2.4 billion euros in seven of eleven cases; in the other four rates at the top rise, and it gets 3 to 25 billion more | **Not passed.** Where no rate at the top rises, the reading decides and not the calculation |
| [Downturn of 2009](replays/downturn-2009/RESULT.md), first joined replay | 3 of 4 comparisons better than "no downturn", the covering rate of April far worse | **Not passed** |
| [Budget changes, technology, shocks across borders](experiments/README.md), scored once on locked countries | nothing found that helps to say beforehand what will happen. Three of six scores passed by the letter, but by the expectation without the technology or the shock | No path goes into the calculators; AI and shocks stay scenarios |
| [IMF forecasts](backtests/imf-forecasts/accuracy.py) | 7 to 12% better than a ten-year average | Do not compete on plain growth forecasts |
| [Budget cuts](backtests/imf-forecasts/policy_test.py) in Europe | 1 point of growth lost per 1% cut in 2010, nothing after 2013 | Effects depend on the situation |
| [Jobs by district](backtests/local-jobs/granularity.py) | Country known: 65% of the differences between large regions explained, 22% between districts | Numbers for regions, exposure for districts |
| [Separate or linked](backtests/design-checks/linked_draws.mjs) uncertain values | AI's effect on output by 2030: 2.6 to 12.6% drawn separately, 1.5 to 33% moving together | Always show both |
| [Same path in both runs](backtests/design-checks/paired_runs.mjs) | Gain under one programme with pay uncertain by 10%: 2,080 to 2,810 euros with the same pay, -1,900 to 6,190 with different pay | An uncertain economy does not spoil a comparison |
| [Inputs against a second source](backtests/second-source/compare.py) | The results on IMF forecasts hold. Growth figures move by 0.7 points on average after two years | Keep every edition |

## Next, for rules and people

| Test | Pass mark |
| --- | --- |
| The first dated pension prediction | the pension value of July 2027, known by May 2027 |
| People by age: ranges too narrow since the start | ranges hold in 70 to 90% of the cases |
| Pension of an average earner in Denmark and Germany | within 2 points of the OECD. Germany: once the OECD uses the final figure for average pay. Denmark: a reason for the 8% that its law takes off contributions |
| Households with children and low pay under a programme | less than 25 euros a year off ZEW on average, or an explanation from ZEW |

## Next, for the economy and the world

Cases are split before anyone looks at results: learn, choose, and a locked part that is opened once. The locked parts of the first three experiments are used up. A second try needs new cases: later years, or countries that were not in them.

| Experiment | Cases | To beat |
| --- | --- | --- |
| AI and jobs, second try | outcomes from 2026 on, and the countries left out in 2026 | no change; the same trend |
| Shocks that cross borders, second try | the next shock, written down before its outcome | the same miss for all |
| Regions | about 1,200 districts since 2014 | each region's own trend |

## Next, for the weights

What counts how much, by kind of question and years ahead ([decision 22](DECISIONS.md)).

| Question | Test | Cases |
| --- | --- | --- |
| Numbers or judgement? | simple rule, our model and AI answer the same dated question, same score | live only, from the day the log starts |
| Which inputs? | run a replay with what was known, then put in the true value of one input at a time | the forecasts in the German timeline, IMF editions |
| How do we read it? | two or more readers turn the same law or programme into numbers without seeing each other. First try with language models: [seven programmes](replays/programmes-2025/RESULT.md). Next: people | laws in the German timeline whose official cost is known; the next election |

**Famous cases** are examples, not proof: everybody knows how they ended, and they shaped our design.

| Case | Said beforehand | What came |
| --- | --- | --- |
| German minimum wage 2015 | 426,000 to 911,000 jobs lost | 0 to 260,000 |
| Budget cuts in Europe 2010 | misses unrelated to the cuts | 1.1% of GDP lost per 1% cut, on top of the forecast |
| Germany without Russian gas 2022 | 0.5 to 12.7% of GDP lost | 0 to 4.1% |
| Swiss franc 2015 | growth -0.5 or 0.9% | 1.5%; factory jobs -4% |
| US tariffs 2025 | prices +2.3% | +0.5 to 1.0% |

The bar is high: in 7 of 18 past events "no effect" was closer than the best-known forecast.

## How we test without fooling ourselves

1. Three parts: learn on the first, choose on the second, open the third once, at the very end.
2. Count the tries. Twenty attempts will find one that looks good by chance.
3. Tune the few numbers with a meaning (how fast people react), never weights without one.
4. Score the distance and the width of the range together. "Inside the range" alone can be had with a range that is wide enough.
5. Cases that share one shock count as one. Four forecasts of the same year are not four tests.
6. Say whether the figures are as published then or revised since.
7. When a test fails, the reason goes into one of four boxes: wrong input, wrong rule, wrong size of effect, or a shock.
