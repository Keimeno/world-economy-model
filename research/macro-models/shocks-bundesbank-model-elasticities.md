---
id: shocks-bundesbank-model-elasticities
title: The Bundesbank prints what foreign demand and oil prices do to German output, pay, jobs and prices in its own model
topic: macro-models
questions: [build, accuracy]
level: [country]
places: [DE]
kind: estimate
result: Foreign demand that is 1% higher for good raises German output by 0.42%, employment by 0.10% and pay per employee by 0.17% in the first year; oil that is 10% dearer raises consumer prices by 0.19% and lowers output by 0.04%.
meaning: Use these tables to turn a published path of output into pay and jobs for the pension calculator, only for small shocks to demand or oil, and never for missing goods.
trust: B
trust_why: The central bank's own forecasting model with all numbers printed, but average links of the past, some judgement, and no ranges.
read: part
source: Haertel, Hamburg and Kusin, The macroeconometric model of the Bundesbank revisited, Deutsche Bundesbank Technical Paper 01/2022
year: 2022
url: https://www.bundesbank.de/resource/blob/888376/7495ae46eccc5fa1dcdfe29a461e0833/mL/2022-01-technical-paper-data.pdf
checked: 2026-12-26
tags: [germany, exports, oil, wages, employment]
---

## What they did

The authors describe the quarterly model of the German economy with which the Bundesbank prepares its forecasts. Chapter 4 changes one thing from outside at a time, for good, and prints the
distance from the usual path for four years. Interest rates and government decisions stay as they are; other countries do not react.

## What they found

- Foreign demand 1% higher (page 58 of the file): output +0.42, +0.43, +0.40, +0.38% in years one to four; employment +0.10 to +0.17%; pay per employee +0.17, +0.39, +0.61, +0.89%.
- Oil 10% dearer, starting from 85 euros a barrel (page 60): consumer prices +0.19, +0.33, +0.38, +0.41%; output -0.04, -0.10, -0.13, -0.16%; pay per employee 0.00 to +0.14%.
- The effect of oil grows with the level of its price, since the fuel tax is a fixed amount per litre.

## Limits

The authors say that the numbers suit limited movements; very large shocks may work differently (page 56). There are no ranges. Pay still falls in the fourth year after a loss of demand because
no central bank reacts. Our own trial: with the fall of output of 2009 the table says 2.9% less pay and 1.7% fewer jobs in the first year; pay came out 3.3% lower, but the number of
contributors was 1.1% higher than the pension report of 2008 had expected (views/answers/germany-us-slump-war-trade-route.ts).

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| foreign demand | +1% | real GDP | 0.42 | % |  |  | DE | first year | for good; 0.38 in the fourth year |
| foreign demand | +1% | pay per employee | 0.17 | % |  |  | DE | first year | 0.89 in the fourth year |
| foreign demand | +1% | employment | 0.10 | % |  |  | DE | first year | 0.16 in the fourth year |
| oil price | +10% | consumer prices | 0.19 | % |  |  | DE | first year | 0.41 in the fourth year |
| oil price | +10% | real GDP | -0.04 | % |  |  | DE | first year | -0.16 in the fourth year |
