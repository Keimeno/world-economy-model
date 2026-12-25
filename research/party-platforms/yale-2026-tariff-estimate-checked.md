---
id: yale-2026-tariff-estimate-checked
title: Yale checked its own tariff estimate after a year: 2.3% on prices became 0.5% to 1%, mostly because policy kept changing
topic: party-platforms
questions: [accuracy, parties]
level: [country, household]
places: [US]
kind: backtest
result: The Budget Lab said on 2 April 2025 that new US tariffs would raise consumer prices by 2.3%; a year later it puts the effect at 0.5% to 1%, and about 40% of the miss comes from the policy itself changing.
meaning: Split every backtest miss into three parts (the policy that was assumed, the way it was measured, the model's own parameters), so that we do not repair a model that was right about a policy that never happened.
trust: B
trust_why: A rare public self-check with each step of the error shown, but written by the forecaster and after only one year.
read: part
source: The Budget Lab at Yale, One Year of Tariff Analysis: What We Got Right, What Changed, and What We Learned, 2 April 2026
year: 2026
url: https://budgetlab.yale.edu/research/one-year-tariff-analysis-what-we-got-right-what-changed-and-what-we-learned
checked: 2026-12-25
tags: [tariffs, prices, backtest, error-breakdown]
---

## What they did

The lab re-ran its first estimate of the April 2025 tariffs step by step with what is known a year later, and set it
against later studies of actual prices.

## What they found

| Step | Price effect after this step |
| --- | --- |
| First estimate, 2 April 2025 (average tariff rate 22.4%) | 2.3% |
| Use the average of the rates the lab published through the year (17.5%) | 1.8% |
| Count only tariffs in force, on the right dates and goods (14.8%) | 1.4% |
| Use the improved price method | just under 1.4% |
| Let buyers bear 40% to 76% of the cost instead of all of it | 0.55% to 1.05% |

- About 40% of the miss is policy that changed after the estimate, about a quarter is announced tariffs that came later or
  never, and only about 4% is the method for turning tariffs into prices.
- The rest depends on how much of a tariff ends up in shop prices, which is still open.

The lab had also scored the campaign promise in October 2024: a tariff of 10% to 20% on all goods and 60% on China, in twelve
versions, would raise prices by 1.2% to 5.1% and lower GDP by 0.5% to 1.4%
([report](https://budgetlab.yale.edu/sites/default/files/2024-10/The%20Budget%20Lab%20Tariffs%20Analysis%202024_0.pdf)).

## Limits

Prices may still catch up; the lab says the short run could last three years. GDP and jobs were not checked. Assuming that
a policy stays in force forever is normal practice for official scorers too, so their figures share this weakness.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US tariffs of April 2025: consumer prices | Budget Lab at Yale | 2025-04 | 2.3 | 0.5 to 1.0 | % higher price level | too high; mostly a changed policy, partly pass-through |
| US tariffs of April 2025: average tariff rate | Budget Lab at Yale | 2025-04 | 22.4 | 14.8 | %, average April to December 2025 | too high: many tariffs were delayed, cut or dropped |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| import tariffs | 10% on all goods and 60% on China, no retaliation | consumer prices | 1.56 | % |  |  | US | first years | before buyers switch; campaign proposal 2024 |
| import tariffs | 10% on all goods and 60% on China, no retaliation | GDP | -0.5 | % |  |  | US | medium term | campaign proposal 2024 |
| import tariffs | 20% on all goods and 60% on China, with retaliation | consumer prices | 2.51 | % |  |  | US | first years | before buyers switch; campaign proposal 2024 |
| import tariffs | 20% on all goods and 60% on China, with retaliation | GDP | -1.0 | % |  |  | US | medium term | campaign proposal 2024 |
