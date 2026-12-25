# Experiments

Test nearly everything on the past before trusting it on the future. Rules for every test: use only what was known at the time,
compare with "no change" and one simple rule, fix the pass mark first, and write the result down even if it is bad.

## Done

| Test | Result | What it means |
| --- | --- | --- |
| [AI's spread until now](backtests/ai-spread/hindcast.py), EU firms | Standing at the end of **2023**, every rule gives about 9% for 2026. Standing at the end of **2024**, the S-curve gives 33.0%. It came **32.5%** | The start of a wave cannot be predicted, its spread can, for one or two years. Across 12 places the S-curve missed by 4.5 points |
| [Population](backtests/population/cohort.py), 49 countries | Older people: 4% off after 10 years, 10% after 20. Working age: 4% and 7%. Children: 8% and 18% | Ageing is nearly certain, births and migration are not |
| [Tuning](backtests/tuning/blend.py) forecasts of growth, inflation, unemployment | A mix tuned on 2008 to 2014 was up to 3% better there. On 2015 to 2022 it was better in 1 of 6 cases, worse in 4 | Tuning weights finds noise. Better rules and better data help, turning knobs does not |
| [Tax rules](backtests/german-households/zew_households.mjs), five German programmes | 7 euros a year off on average | Rules can be exact |
| [IMF forecasts](backtests/imf-forecasts/accuracy.py) | 7 to 12% better than a ten-year average | Do not compete on plain growth forecasts |
| [Budget cuts](backtests/imf-forecasts/policy_test.py) in Europe | 1 point of growth lost per 1% cut in 2010, nothing after 2013 | Effects depend on the situation |
| [Jobs by district](backtests/local-jobs/granularity.py) | Country known: 65% of the differences between large regions explained, 22% between districts | Numbers for regions, exposure for districts |

## Next, all possible with free data

| Test | Standing in | Known result | To beat |
| --- | --- | --- | --- |
| German pension contribution rate | 2005, 2010, 2017, 2020 | 18.6% in 2025 | the government's report of that year |
| Computers and office work | 1995 | jobs by occupation in 2005 | every occupation keeps its share |
| Robots in German factories | 1994 | factory and service jobs in 2014 | no change |
| War in Ukraine | February 2022 | growth misses of about 40 countries in 2022 and 2023 | same miss for all |
| How much a US downturn reaches others | each year since 2008 | growth misses by country | same miss for all |
| German minimum wage | 2014 | 0 to 260,000 jobs | no effect |
| End of Russian gas | March 2022 | 0 to 4.1% of GDP | no effect |
| Swiss franc jump | January 2015 | growth 1.5%, factory jobs -4% | no effect |
| Ten Dutch programmes | October 2025 | results of the planning bureau | one-line model |

## How we tune without fooling ourselves

1. Three periods: learn on the first, choose on the second, and touch the third once, at the very end.
2. Count the tries. Twenty attempts will find one that looks good by chance.
3. Tune the few numbers with a meaning (how fast people react), never weights without one.
4. A range has to hold as often as it says: 80% ranges in 80% of the cases, checked for every block.
5. When a test fails, the reason goes into one of four boxes: wrong input, wrong rule, wrong size of effect, or a shock.
