---
id: canada-agent-model-canvas
title: The Bank of Canada's agent-based model beats the Bank's standard model on GDP, not on inflation
topic: agent-and-household-models
questions: [accuracy, build]
level: [country, sector, person]
places: [CA]
kind: model
result: One year ahead its GDP error was 1.03 against 1.10 for a one-line rule, 1.24 for a small statistical model and 2.15 for the Bank's standard model, while for inflation all four lay between 0.64 and 0.68.
meaning: Use this as the template for our accuracy table, with the same start dates and horizons for every method, a one-line rule always included, and separate results for GDP, prices, spending and trade.
trust: B
trust_why: Central bank paper with a full error table over 39 start dates, later published in a journal; but it uses revised data and the code is closed.
read: part
source: Hommes, He, Poledna, Siqueira and Zhang, CANVAS - A Canadian Behavioral Agent-Based Model, Bank of Canada Staff Working Paper 2022-51
year: 2022
url: https://doi.org/10.34989/swp-2022-51
checked: 2026-12-25
tags: [agent-based, central-bank, gdp, inflation, backtest, covid]
scope: Whole economy of Canada with 19 industries, households by age and sex, firms, banks, the state and a central bank rule; foreign trade comes from outside the model
detail: One agent per 100 people or firms (about 13,200 firms), by quarter
open: no
language: MATLAB
licence: none, closed code
tested: Out of sample 2010 to 2019, GDP error 7% below a one-line rule at one year and 18% below at three years, inflation error 5% above the rule at both
---

## What they did

The model builds on the Austrian one (note `austria-agent-model-forecasts`) and adds age, sex, pay differences and a central
bank that sets interest rates. It was set up 39 times on data up to each quarter from 2010 to 2019 and run 12 quarters
ahead, 500 runs each. Three rivals got the same test: AR(1), a one-line rule that projects a series from its own last value;
VAR, a small statistical model in which seven series explain each other; and ToTEM, the Bank's DSGE model (the standard
central bank type, with planning households and firms).

## What they found

Error (root mean squared error, the typical miss) by quarters ahead. We worked the AR, ToTEM and CANVAS figures out from
the paper's VAR errors and percentage gains:

| Series | Model | 1 | 2 | 4 | 8 | 12 |
| --- | --- | --- | --- | --- | --- | --- |
| GDP | VAR | 0.48 | 0.76 | 1.24 | 1.90 | 2.24 |
| GDP | AR(1) | 0.48 | 0.75 | 1.10 | 1.70 | 1.82 |
| GDP | ToTEM | 0.61 | 1.19 | 2.15 | 3.01 | 3.00 |
| GDP | CANVAS | 0.48 | 0.73 | 1.03 | 1.51 | 1.49 |
| Inflation | VAR | 0.73 | 0.68 | 0.65 | 0.69 | 0.71 |
| Inflation | AR(1) | 0.65 | 0.66 | 0.65 | 0.67 | 0.69 |
| Inflation | ToTEM | 0.62 | 0.63 | 0.64 | 0.63 | 0.66 |
| Inflation | CANVAS | 0.66 | 0.68 | 0.68 | 0.73 | 0.73 |
| Consumption | VAR | 0.33 | 0.54 | 1.01 | 1.66 | 1.98 |
| Consumption | AR(1) | 0.29 | 0.51 | 0.95 | 1.53 | 1.81 |
| Consumption | ToTEM | 0.49 | 0.96 | 1.78 | 2.60 | 2.76 |
| Consumption | CANVAS | 0.50 | 0.91 | 1.27 | 1.53 | 1.35 |
| Investment | VAR | 1.54 | 2.70 | 5.19 | 9.95 | 15.14 |
| Investment | AR(1) | 1.45 | 2.39 | 4.29 | 7.84 | 11.20 |
| Investment | ToTEM | 1.83 | 3.47 | 6.06 | 8.37 | 8.86 |
| Investment | CANVAS | 1.46 | 2.34 | 3.97 | 6.62 | 8.58 |

- GDP: CANVAS is 17% better than VAR at one year and 33% better at three years, both statistically reliable. Against the
  one-line rule the edge is 7% and 18% (our calculation, not tested in the paper).
- Consumption is weak in the first year: 52% to 68% worse than VAR in the first two quarters.
- Exports get worse with time (39% worse than VAR at three years); imports are 80% better.
- Fed with actual industry output for the first half of 2020 and actual trade to the end of 2021 it reproduces the slump, the
  rebound and an unemployment peak of about 13%. That is a check of the story, not a forecast.

## Limits

- Final data were used. The authors leave a test on data known at the time to later work. The unit of the errors is not
  stated; they look like per cent.
- 2010 to 2019 held no deep recession in Canada.
- The paper lists the usual objections itself: too much freedom in the rules, behaviour that may change with policy, weak
  tests, and results that are hard to explain.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GDP error, agent-based model, 1 quarter ahead | 0.48 | % (unit not stated) |  |  | CA | 2010-2019 | worked out from gain of 0.6% on VAR |
| GDP error, agent-based model, 2 quarters ahead | 0.73 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 4% on VAR |
| GDP error, agent-based model, 4 quarters ahead | 1.03 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 17.2% on VAR, p 0.02 |
| GDP error, agent-based model, 8 quarters ahead | 1.51 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 20.6% on VAR, p 0.04 |
| GDP error, agent-based model, 12 quarters ahead | 1.49 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 33.4% on VAR, p 0.00 |
| GDP error, one-line rule AR(1), 1 quarter ahead | 0.48 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -0.4% on VAR |
| GDP error, one-line rule AR(1), 4 quarters ahead | 1.10 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 11.1% on VAR |
| GDP error, one-line rule AR(1), 12 quarters ahead | 1.82 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 18.6% on VAR |
| GDP error, small statistical model VAR, 1 quarter ahead | 0.48 | % (unit not stated) |  |  | CA | 2010-2019 |  |
| GDP error, small statistical model VAR, 4 quarters ahead | 1.24 | % (unit not stated) |  |  | CA | 2010-2019 |  |
| GDP error, small statistical model VAR, 12 quarters ahead | 2.24 | % (unit not stated) |  |  | CA | 2010-2019 |  |
| GDP error, central bank model ToTEM, 1 quarter ahead | 0.61 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -27.2% on VAR |
| GDP error, central bank model ToTEM, 4 quarters ahead | 2.15 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -73.4% on VAR |
| GDP error, central bank model ToTEM, 12 quarters ahead | 3.00 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -33.8% on VAR |
| Inflation error, agent-based model, 4 quarters ahead | 0.68 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -5.3% on VAR |
| Inflation error, one-line rule AR(1), 4 quarters ahead | 0.65 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -0.5% on VAR |
| Inflation error, central bank model ToTEM, 4 quarters ahead | 0.64 | % (unit not stated) |  |  | CA | 2010-2019 | gain of 1.9% on VAR |
| Inflation error, agent-based model, 12 quarters ahead | 0.73 | % (unit not stated) |  |  | CA | 2010-2019 | gain of -2.4% on VAR |
