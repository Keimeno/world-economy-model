# Backtests

First checks, made on 25 December 2026, before any engine exists. They ask what there is to beat, how far down anyone can
see, and which parts already work. The list of all experiments, done and next, is in [EXPERIMENTS.md](../EXPERIMENTS.md). All data is public and was read without a key (IMF figures: free with credit, commercial
reuse needs permission). Every script runs with plain Python or Node.

## 1. How good are the best forecasts? (`imf-forecasts/`)

34 old editions of the IMF World Economic Outlook, 2008 to 2025, about 190 countries. The April forecasts are compared
with the figure printed two years after the year in question, and with two rules anyone can use: "same as last year" and
"the average of the last ten years".

Average miss for 36 advanced economies, in percentage points (debt and budget: points of GDP), all years to 2023:

| | Rule or IMF | This year | Next year | In 2 years | In 5 years |
| --- | --- | --- | --- | --- | --- |
| Growth | IMF | 1.3 | 2.3 | 2.1 | 2.2 |
| | ten-year average | 2.6 | 2.6 | 2.3 | 2.4 |
| Inflation | IMF | 0.7 | 1.6 | 1.4 | 1.8 |
| | ten-year average | 1.8 | 1.9 | 1.5 | 2.2 |
| Unemployment | IMF | 0.6 | 1.1 | 1.2 | 1.5 |
| | same as last year | 0.8 | 1.4 | 1.7 | 2.6 |
| Public debt | IMF | 4.1 | 7.1 | 9.9 | 13.9 |
| | same as last year | 4.8 | 8.1 | 10.2 | 12.6 |

- For the current year the IMF is about twice as good as a simple rule. **From next year on its lead in growth is 7 to 12%.**
  Without the pandemic years it is 12 to 14%.
- For the world as a whole and for five-year debt, a simple rule did better than the IMF.
- **Recessions are not seen coming.** Output fell in 113 country-years. The forecast of the April before showed a fall in 8.
  By April of the year itself it was 93.
- After five years the size of an advanced economy was off by 6.2% on average (G7: 3.9%; the ten-year average: 4.0%).
- Greece: in April 2010 the IMF expected output to shrink 1.9% in total from 2010 to 2013. It shrank 23%.

What it means: a plain "growth will be 1.8%" is not where an engine can win. Any forecast we show has to be scored
against these simple rules.

## 2. Can a policy effect be read from the data, and does it help next time? (`imf-forecasts/policy_test.py`)

If a forecaster has the effect of budget cuts right, planned cuts cannot explain the forecast's errors. In Europe in 2010
and 2011 they did: **for each point of GDP a country planned to cut, growth fell short by another 1.0 point** (95% range
0.5 to 1.5), which explains 48% of the misses in 19 countries. This repeats a known result by Blanchard and Leigh (2013).

Then the exam: learn the effect only from outcomes already known, and correct the next forecast with it.

- April 2012: the average miss falls from 2.0 to 1.5 points, a quarter better.
- From 2013 on the effect is gone, and the same correction makes most forecasts worse. Over all ten editions: 2.8 without
  the correction, 2.9 with it.

What it means: policy effects are real and large enough to see, but they depend on the situation (deep recession, no room
for rate cuts). A fixed number learned in one crisis fails in the next period. The engine needs a range per situation.

## 3. How far down can job growth be predicted? (`local-jobs/`)

Eurostat jobs data, 30 countries, about 1,200 districts, tested on 2014 to 2024. The best case: suppose the country's job
growth is known exactly. How much of the difference between places and years does that explain, and how much more do we get
from each place's mix of six broad sectors and its own past trend?

| | Country known | + sector mix | + own trend | Still missed, points a year |
| --- | --- | --- | --- | --- |
| Large region (NUTS 1), one year | 65% | 70% | 71% | 0.8 |
| Region (NUTS 2), one year | 44% | 52% | 53% | 1.2 |
| District (NUTS 3), one year | 22% | 29% | 28% | 1.8 |
| Large region, five years | 70% | 78% | 78% | 0.4 |
| District, five years | 25% | 37% | 36% | 0.9 |

- In Germany the country's figure says almost nothing about a single district (1 to 3%), but a place's own path lasts:
  with its trend, 77% of the differences between large regions are explained for one year and 84% for five, and 20% and
  28% for districts. In Europe as a whole a district's lead of last year says nothing about the next.
- The best official forecasts for German districts do better than our simple test: 60% of the differences between about
  150 larger districts ([note](../research/local-effects/iab-district-forecasts-tested.md)).
- Small districts are missed by half as much again as large ones (1.5 against 1.0 points).

What it means: numbers for countries and large regions, with ranges. For districts, show **who is more exposed**, not a
yearly figure. Six sectors are too coarse; a finer mix of industries and occupations is the next thing to test.

## 4. How fast can it run? (`speed/`)

Apple M5 Pro, 15 cores, made-up data of realistic size.

| Work | Rust, 1 core | JavaScript, 1 core | Rust, 15 cores |
| --- | --- | --- | --- |
| One scenario through 80 countries x 50 industries | 26 ms | 289 ms | 3.4 ms |
| The same, 10,000 variants x 10 years | | | about 6 minutes, see below |
| A smaller world (40 regions x 20 industries), 10,000 variants x 10 years | | | 8 seconds |
| 1 million people, month by month for 10 years, simple behaviour | 0.23 s | 1.1 s | |
| All 84 million people in Germany, the same | | | 1.5 s |

The full German tax and contribution rules from Zenarios, as they are, in TypeScript: 2.6 million people a second on one
core.

This is the simplest version, a shock passed on in fixed proportions. With prices, demand and wages that adjust until everything fits, a solution takes about 4 times as
long ([`design-checks/trade_solver.rs`](design-checks/trade_solver.rs), made-up data, 17 rounds on average): roughly 25 minutes instead of 6.

What it means: Rust is 11 times faster for world trade and worth it there. The household part does not need it. These
people follow very simple rules; people who trade, borrow and look for work will be much slower.

## 6. The household part already works (`german-households/`)

Before the 2025 election the ZEW institute calculated what seven party programmes would do to the take-home income of
sample households, and printed the tax rules it used. We put the same rules into the **Zenarios tax code, unchanged**, and
compared single employees and couples with one earner at several pay levels.

| | Results | Average miss | Largest miss | For scale: average size of the change |
| --- | --- | --- | --- | --- |
| Five parties whose tax curve ZEW prints in full | 40 | **7 euros a year** | 53 | 2,128 |
| All seven parties | 54 | 28 | 745 | 2,058 |
| Lowest pay level of each household type | 14 | 310 | 2,931 | 904 |

What it means: changed tax rules can go through the Zenarios code as it is, and the result matches a research institute to
a few euros. The missing piece is benefits (basic income support, housing benefit), which decide the lowest incomes.

Not covered: children, pensioners, the self-employed, wealth, and how many households of each kind there are. For Die Linke
and BSW, ZEW leaves one corner of the tax curve open; we used the one that fits, so those two prove nothing. This is
arithmetic on rules, not a forecast: nobody works more or less, and nothing is said about growth or jobs.

## 7. AI's spread, population and tuning (`ai-spread/`, `population/`, `tuning/`)

- **AI:** at the end of 2023, with the figures of 2021 and 2023, every rule gives about 9% of EU firms for 2026. One year later the
  S-curve gives 33.0%, and another year later, with more data, only 28.5%. It came 32.5%. Across 12 places the average miss was 4.5 and 5.1 points.
- **Population:** letting every age group grow older as in the five years before misses people aged 65 to 84 by 4% after ten
  years and 10% after twenty, the working age by 4% and 7%, children by 8% and 18% (49 countries, starting years from 1970).
- **Tuning:** the best mix of IMF, last year and average for 2008 to 2014 was up to 3% better there. On 2015 to 2022 the same mix was
  better in one of six cases, equal in one and worse in four.

What it means: the spread of a visible technology can be told to about 5 points, one to two years ahead; its beginning cannot. Ageing needs a range as well, because the rule
is mostly too low for older people (test 9). Turning weights brings nothing.

## 8. Are the inputs right? (`second-source/`)

The figures behind tests 1 and 7 against the World Bank's of today (read on 25 December 2026).

- **The conclusions hold.** With the World Bank as "what came", the IMF still beats the best simple rule on growth by 13% one year
  ahead, 7% two years and 8% five years ahead (before: 13, 7 and 9%). Recessions seen the April before: 6 of 109 (before: 8 of 112).
- **Growth figures move for years.** In 35 rich countries from 2008 to 2023, today's figure is on average 0.7 points away from the one
  published two years after the event, and more than 1 point in 22% of the cases. Germany 2023: -0.3% then, -1.0% now. Reasons are
  later corrections by the offices and small differences in definition. Inflation moves far less, 0.16 points.
- **The same country is not always the same area.** Population of 48 countries is typically 0.1 to 0.2% apart, but about 40% for
  Cyprus: Eurostat counts the part controlled by the government, the World Bank takes the UN's figure, which fits the whole island.
  Moldova is 9% apart, Georgia 6 to 7%, Ukraine 4 to 5%. Our tests use one source per test, so no result is affected.
- **Not fully independent.** Both sources often copy the same national office. The check finds mix-ups and old figures, not mistakes of
  the office itself.

## 9. Checks behind design decisions (`design-checks/`)

Made after two outside reviews of the first plan. The decisions they led to are in [DECISIONS.md](../DECISIONS.md).

| Check | Result |
| --- | --- |
| `linked_draws.mjs`: AI's effect on output by 2030, 80% range | 2.6 to 12.6% as the sketch does it, -1.1 to 16.5% with tails, 1.0 to 23.4% half linked, 1.5 to 32.9% fully linked. Hard limits cover only 55% of the way from low to high. Three ways to measure what matters most name the same main assumption |
| `paired_runs.mjs`: gain of a single person on 50,000 euros under the FDP plan of 2025, pay uncertain by 10% | 2,444 euros without uncertainty, 2,078 to 2,814 with the same pay in both runs, -1,902 to 6,192 with different pay |
| `block_order.mjs`: three blocks that change shared data in one year | books off by 4 to 5% in three of four orders; the same result in every order once they are repeated until nothing moves (about 44 rounds) |
| `trade_solver.rs`: world trade with prices, demand and wages that adjust | about 4 times slower than the simple version of test 4 |
| `longevity.py`: people aged 65 to 84 after 20 years, 49 countries | 9.0% off (mostly too low) with the old rule, 7.1% when survival keeps improving at half the past speed, 10.6% at full speed |
| `times_ten.mjs`: German tax code with all money multiplied by ten | income tax the same to less than one euro; taxable income at low pay differs, because a cap of 1,900 euros is written into the code |
| `pension_formula.py`: yearly rise of the German pension value since 2005 from average pay and contribution rate | 0.65 points off on average. With the provisional pay figure for 2025 the rise of 2026 looked 3 points wrong, with the final one 0.1 |

## Limits of these checks

- The recession test counts years in which output fell, not quarters.
- Outcomes are themselves revised. Two years later is a compromise.
- Test 3 assumes the country's figure is known, so real forecasts are worse than this table.
- Test 2 uses the countries for which each edition printed a structural budget balance (19 to 30).

## 5. An answer key for party programmes (`dutch-answer-key/`)

Nobody can watch the same election end two ways, so a party's effect cannot be checked against history. But the Dutch
planning bureau (CPB) has scored party programmes before elections since 1986. The October 2025 edition covers ten parties
and prints both sides: about 1,030 numbered measures with their rules and amounts, and the calculated result for each
party. An engine that reads the measures should land close to those results.

How far apart are the ten programmes, 2027 to 2030?

| | Without new policy | Lowest and highest of the ten |
| --- | --- | --- |
| Growth a year | 1.3% | 1.1 to 1.6% |
| Unemployment in 2030 | 4.4% | 3.2 to 4.7% |
| House prices a year | +2.7% | -2.1 to +3.6% |
| Purchasing power a year, poorest fifth | +0.6% | +0.6 to +3.5% |
| Purchasing power a year, richest fifth | +0.8% | +0.5 to +1.4% |

**Within one term, parties hardly change how fast the economy grows. They change who gets what.** The whole spread in
growth, half a point, is smaller than the normal error of a forecast for next year (test 1). This is one country and one
bureau's models, and effects after the term can be larger: hours worked in the long run range from -3.0 to +1.2%.

A one-line model that only knows each party's change in public spending gets growth within 0.09 points on average. Saying
"no effect" gets within 0.11. So growth is a poor exam question; incomes by group, jobs and house prices are good ones.
