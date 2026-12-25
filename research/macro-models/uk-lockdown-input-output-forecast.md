---
id: uk-lockdown-input-output-forecast
title: An industry model published in May 2020 put the UK's second-quarter fall at 21.5%, and the outcome was 22.1%
topic: macro-models
questions: [accuracy, build, scale]
level: [country, sector]
places: [GB]
kind: backtest
result: A 55-industry model released on 21 May 2020 predicted a 21.5% fall in UK GDP for the second quarter; the first official figure was 22.1%, while the median forecaster said 16.6% and the Bank of England 30%. By industry it missed by about 14 points on average.
meaning: For sudden shocks use input-output tables with stocks of goods and only the truly critical inputs as hard limits; trust the total more than any single industry, and be open that the size of the assumed shock decides most.
trust: B
trust_why: A dated forecast with a full review afterwards, including how much was luck; one event and the authors review themselves.
read: part
source: Pichler, Pangallo, del Rio-Chanona, Lafond and Farmer, In and Out of Lockdown - Propagation of Supply and Demand Shocks in a Dynamic Input-Output Model, arXiv 2102.09608 (journal version 2022, Journal of Economic Dynamics and Control 144)
year: 2021
url: https://arxiv.org/pdf/2102.09608
checked: 2026-12-25
tags: [covid, input-output, industries, uk, backtest, supply-chains]
---

## What they did

The team combined the UK's input-output table with estimates of how many workers in each industry could still work and
how much demand would vanish. Each industry follows simple rules: it draws on its stocks, orders what it needs, and
stops only if a critical input runs out. Analysts at IHS Markit rated which inputs are critical. After the event the
authors reran the model in 30 combinations of shock size and production rule.

## What they found

- The size of the assumed shock mattered most, the production rule second.
- Treating every input as essential made the economy collapse by about 50% under the two most severe shock settings.
  Treating none as essential never got the industries right.
- With hindsight settings the average miss by industry was 12 points, and the match between predicted and actual falls
  by industry was 0.75 (correlation, weighted by size). Car making and air transport were badly wrong.
- Real British data on stocks of goods improved the result clearly.
- Luck helped: the list of essential jobs was American and stricter than the British one, which happened to mimic
  firms that closed without being told to.

## Limits

One quarter in one country. The model has no prices and treats exports as given. The comparison uses the official
figure of the time, before later revisions.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| UK GDP in the first lockdown | Pichler and others | 2020-05 | -21.5 | -22.1 | % of end-2019 GDP, second quarter 2020 | close |
| UK GDP in the first lockdown | median of forecasters collected by the UK Treasury | 2020-05 | -16.6 | -22.1 | % of end-2019 GDP, second quarter 2020 | fall too small |
| UK GDP in the first lockdown | Bank of England | 2020-05 | -30 | -22.1 | % of end-2019 GDP, second quarter 2020 | fall too large |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss by industry, original forecast | 14 | points |  |  | GB | second quarter 2020 | 12 with hindsight settings |
| match between predicted and actual falls by industry | 0.75 | correlation |  |  | GB | second quarter 2020 | weighted by size, hindsight settings |
