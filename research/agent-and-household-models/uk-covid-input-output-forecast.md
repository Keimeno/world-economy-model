---
id: uk-covid-input-output-forecast
title: A plain industry model with stocks forecast Britain's 2020 slump within one point
topic: agent-and-household-models
questions: [accuracy, build]
level: [country, sector]
places: [GB]
kind: backtest
result: On 21 May 2020 it put second-quarter GDP 21.5% below the end of 2019; the statistics office measured 22.1%, the Bank of England had said about 30% and the median forecaster 16.6%.
meaning: Copy this pattern for sudden shocks, with industries linked by an input-output table, stocks as buffers and only truly essential inputs able to stop production, and publish forecasts with their date.
trust: B
trust_why: A real forecast made before the outcome, peer-reviewed, with open code and an honest look back; but it is one event, and the shock sizes fed in were partly luck.
read: part
source: Pichler, Pangallo, del Rio-Chanona, Lafond and Farmer, Forecasting the propagation of pandemic shocks with a dynamic input-output model, Journal of Economic Dynamics and Control 144 (2022)
year: 2022
url: https://discovery.ucl.ac.uk/id/eprint/10218120
checked: 2026-12-25
tags: [covid, input-output, supply-chain, gdp, forecast, industries]
---

## What they did

55 industries buy from each other as in the 2014 input-output table (a record of who buys what from whom). Lockdown cuts labour
and demand in each industry by amounts taken from an earlier study; the model then runs day by day. Two ideas matter. Firms
hold stocks, which delay trouble. And industry experts said, for every pair, whether production can go on for two months
without that input, so a steel mill stops without iron but not without its canteen.

The forecast was put online on 21 May 2020. A 2021 draft and the 2022 paper look back at it, repair small errors and test 30
combinations of shocks and production rules.

## What they found

- Total: 21.5% predicted, 22.1% measured. With one wrong input for real estate corrected it would have been 22.1%.
- By industry the average miss was 13.5 points, and 11.8 points in the improved version. The link between predicted and
  measured falls, weighted by size, is 0.75 (1 would be perfect).
- Big misses: car making (63% of normal output predicted, about 20% measured) and air travel (3% measured). Missing
  imports, voluntary closures and travel bans were not in the model.
- The strict textbook rule, where every missing input stops production, makes the slump about 30 points too deep when the
  shocks are severe. A rule where everything can be replaced makes it too mild.

## Limits

- The size of the first shock came from outside and decides most of the result: across 28 of the 30 settings the total miss
  ranges from about -10 to +10 points.
- Forecasters used different starting points: the median 16.6% was measured against the first quarter, which was itself 2%
  down.
- The rows below marked as hindsight come from the improved model of 2022.
- A sister model of New York with 416,442 artificial residents adds who loses the job, and fits that low earners lost work
  while high earners cut spending ([Nature Human Behaviour 2024](https://www.nature.com/articles/s41562-023-01747-x)).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| UK GDP second quarter 2020 | Oxford input-output model | 2020-05 | -21.5 | -22.1 | % against fourth quarter 2019 | hit |
| UK GDP second quarter 2020 | Bank of England | 2020-05 | -30 | -22.1 | % against fourth quarter 2019 | too dark |
| UK GDP second quarter 2020 | median of institutions and financial firms | 2020-05 | -16.6 | -22.1 | % (forecast against first quarter 2020) | too mild |
| UK household spending second quarter 2020 | Oxford input-output model | 2022, hindsight | -21.3 | -25.3 | % against fourth quarter 2019 | close |
| UK investment second quarter 2020 | Oxford input-output model | 2022, hindsight | -29.7 | -26.3 | % against fourth quarter 2019 | close |
| UK exports second quarter 2020 | Oxford input-output model | 2022, hindsight | -27.8 | -23.3 | % against fourth quarter 2019 | too dark |
| UK imports second quarter 2020 | Oxford input-output model | 2022, hindsight | -23.9 | -30.6 | % against fourth quarter 2019 | too mild |
| UK wages second quarter 2020 | Oxford input-output model | 2022, hindsight | -4.3 | -1.1 | % against fourth quarter 2019 | too dark |
| UK profits second quarter 2020 | Oxford input-output model | 2022, hindsight | -22.3 | -26.7 | % against fourth quarter 2019 | close |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Average miss per industry, real-time forecast | 13.5 | percentage points |  |  | GB | 2020 Q2 | weighted by industry size |
| Average miss per industry, improved model | 11.8 | percentage points |  |  | GB | 2020 Q2 | hindsight |
| Link between predicted and measured industry output | 0.75 | correlation |  |  | GB | 2020 Q2 | weighted by industry size |
