---
id: us-tariffs-2025
title: The Yale Budget Lab said in April 2025 that US tariffs would raise prices by 2.3%; a year later it puts the effect at 0.5% to 1%
topic: past-events
questions: [accuracy, parties, build]
level: [country, sector, household]
places: [US]
kind: backtest
result: Of the 1.3-point miss, about 40% came from tariffs that were later changed, a quarter from counting announced tariffs as if in force, 4% from method, and the rest from assuming buyers pay everything.
meaning: Copy this review - score every forecast by splitting the miss into policy changed, input measured wrongly, method and behaviour - and always run "as announced" and "as actually collected" as two cases.
trust: B
trust_why: Forecaster reviews itself with open data and names its own errors; one year is short and the outcome is itself an estimate.
read: full
source: The Budget Lab at Yale, One Year of Tariff Analysis - What We Got Right, What Changed, and What We Learned
year: 2026
url: https://budgetlab.yale.edu/research/one-year-tariff-analysis-what-we-got-right-what-changed-and-what-we-learned
checked: 2026-12-25
tags: [tariffs, prices, pass-through, forecast-review]
---

## What they did

On 2 April 2025 the lab used a one-line formula: change in the average tariff (20 points) times the share of goods in
spending (33%) times the import content of goods (26%) times 1.35 (domestic firms follow with half the rise, a stronger dollar takes
back 15%). That gives 2.3%. A year later it swapped in better numbers one at a time to see which one mattered. We read
the [PDF version](https://budgetlab.yale.edu/sites/default/files/page_to_pdf/1423/publication_1423.pdf) and the
[original forecast](https://budgetlab.yale.edu/sites/default/files/page_to_pdf/472/publication_472.pdf).

Trade and welfare results are from [Fajgelbaum and Khandelwal (March 2026)](https://www.brookings.edu/wp-content/uploads/2026/03/1_Fajgelbaum-Khandelwal_unembargoed.pdf).

## What they found

- Tariffs did not stay as announced: the average over the year was 17.5% in the lab's own reports, not 22.4%. That alone
  takes the forecast to 1.8%.
- Tariffs actually in force averaged 14.8% from April to December. That takes it to 1.4%.
- All changes of method together moved the result by only 0.04 points: a lower import share pulled it down, other changes offset that.
- The rest closes if buyers paid 40% to 76% of the tariff and not 100%. Whether the remainder is still to come is open: firms
  had stocked up on 160 billion dollars of extra imports by March 2025.
- The dollar fell by more than 5%, where the formula assumed a rise.
- Collected tariffs were 9.6% of import value in December 2025, up from 2.4%; importers bore 90% of them; the net effect
  on the country is between a loss of 0.13% and a gain of 0.10% of GDP (Fajgelbaum and Khandelwal).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US tariffs 2025 | Yale Budget Lab | 2025-04 | 2.3 | 0.5 to 1.0 | % consumer price level (outcome: through December 2025) | 2 to 4 times too large |
| US tariffs 2025 | Yale Budget Lab, same formula with tariffs actually in force | 2026-04 | 1.4 | 0.5 to 1.0 | % consumer price level (hindsight run) | still too large |
| US tariffs 2025 | Yale Budget Lab | 2025-04 | 22.4 | 14.8 | % average legal tariff rate (outcome: April to December 2025) | too high; policy changed |
| US tariffs 2025 | Yale Budget Lab | 2025-04 | -0.9 | not given | percentage points of GDP growth in 2025 | the lab says it is too early to judge |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| import tariffs | +12.4 points on average, in force | consumer prices | 0.75 | % | 0.5 | 1.0 | US | 9 months | middle is ours; two studies by others |
| import tariffs | collected rate 2.4% to 9.6% | prices paid by importers including duty | 90 | % of the tariff | 80 | 100 | US | 2025 | Fajgelbaum and Khandelwal |
| import tariffs | collected rate 2.4% to 9.6% | real national income | 0 | % of GDP | -0.13 | 0.10 | US | 2025 | Fajgelbaum and Khandelwal, middle is ours |

## Limits

One year may be too short; prices can keep rising. The outcome range rests on two studies stretched by the lab to December.
GDP and jobs were left out of the review. The US Supreme Court struck down part of the tariffs in February 2026, so the
policy never settled.

**As an exam question:** good, and the freshest one. Test whether the engine gives 0.5% to 1% when fed the tariffs that were
collected, month by month. **To replay it:** the lab publishes its data file; monthly import and duty data are public.
