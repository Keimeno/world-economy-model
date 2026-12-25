---
id: oecd-agent-model-38-countries
title: Tuning seven parameters made an agent-based model beat a one-line rule across 38 countries
topic: agent-and-household-models
questions: [accuracy, build, scale]
level: [country, household, person]
places: [world]
kind: model
result: For forecasts started in 2013 to 2017 its median GDP error was 43% smaller than the one-line rule's at one year and 62% smaller at three years, while the untuned Austrian model it builds on was 9% to 10% worse than that rule.
meaning: Fit a handful of behaviour settings per country on data before the test period, score every country against a one-line rule, and publish the countries where we lose.
trust: C
trust_why: Broad test over 38 countries, but an unreviewed preprint with closed code, calm test years, revised data and an unusual way of scoring.
read: part
source: Wiese, Kaszowska-Mojsa, Dyer, Moran, Pangallo, Lafond, Muellbauer, Calinescu and Farmer, Forecasting Macroeconomic Dynamics using a Calibrated Data-Driven Agent-based Model, arXiv 2409.18760
year: 2024
url: https://arxiv.org/abs/2409.18760
checked: 2026-12-25
tags: [agent-based, oecd, gdp, calibration, housing, backtest]
scope: 38 OECD countries, one at a time with the rest of the world as one block; 18 industries; markets for goods, work, credit and homes
detail: One agent per 1,000 people or firms, people grouped into households, by quarter
open: no
language: Python
licence: closed code
tested: Out of sample from start dates 2013 to 2017 in 38 countries, median GDP error 43% below a one-line rule at one year and 62% below at three years; better than the untuned Austrian model in 33 of 38
---

## What they did

The Oxford team took the Austrian model (note `austria-agent-model-forecasts`), added a housing market, real households with
different income and wealth, several banks and more forward-looking firms. Seven behaviour settings were fitted per country
on 1990 to 2013 with neural networks (note `neural-fitting-fewer-runs`). Then it forecast three years ahead from 20 start
dates between 2013 and 2017, 1,000 runs each, for 38 countries.

## What they found

Error against AR(1), a one-line rule that projects a series from its own last value. Gain in %, plus means smaller error:

| Series | Model | 1 quarter | 1 year | 3 years |
| --- | --- | --- | --- | --- |
| GDP | untuned Austrian model | -3 | -9 | -10 |
| GDP | Oxford model | 41 | 43 | 62 |
| Inflation | untuned Austrian model | -2 | 2 | 2 |
| Inflation | Oxford model | 44 | 50 | 63 |
| Household spending | untuned Austrian model | -12 | -19 | -22 |
| Household spending | Oxford model | 60 | 38 | 44 |
| Investment | untuned Austrian model | 30 | 28 | 31 |
| Investment | Oxford model | 62 | 57 | 58 |

- It beats the untuned model on every series in 33 of 38 countries.
- Five of the seven fitted settings steer how firms set output, two how they set prices. The tuning works through firms,
  not through households.

## Limits

- Each single random run is scored and the middle value reported. Averaging runs first, as other papers do, is the usual
  way; scoring single runs favours a model with little noise.
- The Austrian model ran at one agent per 10,000 people, which leaves small countries with very few agents.
- The start dates were calm years, and medians hide the few forecasts that reach into 2020. Countries are run one by one;
  linking all 38 is left for later.
- The team now adapts the model for the UK government's climate planning and names the missing bond market as a weakness
  ([arXiv 2602.15607](https://arxiv.org/abs/2602.15607)).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Median GDP error of the one-line rule AR(1), 4 quarters ahead | 1.0 | % |  |  | world | 2013-2017 | 38 OECD countries, growth rates |
| Median GDP error of the one-line rule AR(1), 12 quarters ahead | 1.1 | % |  |  | world | 2013-2017 | 38 OECD countries, growth rates |
| GDP error cut by the tuned agent-based model against AR(1), 4 quarters ahead | 43 | % |  |  | world | 2013-2017 | 38 OECD countries, median |
| GDP error cut by the tuned agent-based model against AR(1), 12 quarters ahead | 62 | % |  |  | world | 2013-2017 | 38 OECD countries, median |
| GDP error cut by the untuned agent-based model against AR(1), 4 quarters ahead | -9 | % |  |  | world | 2013-2017 | 38 OECD countries, minus means a larger error |
| Countries where the tuned model beats the untuned one on every series | 33 | of 38 countries |  |  | world | 2013-2017 | OECD countries |
| Behaviour settings fitted per country | 7 | settings |  |  | world | 1990-2013 | 38 OECD countries |
