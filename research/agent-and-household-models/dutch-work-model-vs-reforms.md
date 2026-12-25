---
id: dutch-work-model-vs-reforms
title: A Dutch model of who works how much came close to the measured effect of past tax and childcare reforms
topic: agent-and-household-models
questions: [accuracy, parties, build]
level: [household, person]
places: [NL]
kind: backtest
result: For mothers with a child under four it gives 3.3 points more in work where 2.0 were measured (margin about 1.4 either way), for mothers with children of four to eleven 1.4 points where 2.2 were measured.
meaning: Add work responses per group (mothers, second earners, single parents, all others) from these figures, and use the Dutch reforms as our first answer key, because the same office scores the party programmes.
trust: B
trust_why: Done by the Dutch planning office, checked against separate studies of real reforms; part of the same data served to build the model, and wages do not react.
read: part
source: de Boer and Jongen, Analysing Tax-Benefit Reforms in the Netherlands - Using Structural Models and Natural Experiments, IZA Discussion Paper 12892
year: 2020
url: https://docs.iza.org/dp12892.pdf
checked: 2026-12-25
tags: [labour-supply, tax, childcare, basic-income, netherlands, natural-experiment, microsimulation]
---

## What they did

The Dutch planning office (CPB) estimates from a large set of official records how households choose working hours, given what is
left after tax, benefits and childcare. It then replays past reforms in the model (MICSIM) and compares the answer with studies
that measured the real effect by comparing groups that were and were not affected. Finally it runs new reforms.

## What they found

- Childcare and tax credit reform of 2005 to 2009: the model is close for mothers and fathers, in jobs and in hours (table
  "Predicted and actual"). All eight comparisons lie within two standard errors.
- A tax credit for single parents extended in 2002: no effect in the model, +0.4 points measured, not different from zero.
- Mothers of young children react most, men in couples and childless singles hardly at all. Whether to work reacts more than
  how many hours.
- Income tax cuts of 1.5 billion euros raise hours worked by 0 to 0.1% and pay back at most 13% of their cost. In-work credits,
  childcare and lower benefits move more per euro, but lower benefits raise inequality and childcare costs 41% more than
  planned, because parents switch from unpaid to paid care.
- Basic income of half the welfare level, paid by a 56.5% tax on all income: hours worked fall 5.5%, inequality falls 8%.

## Limits

- Everyone who wants to work finds a job; employers, wages and prices do not react. These are long-run effects on supply.
- The model uses some of the same years as the reform studies, so this is a friendly test.
- One country with much part-time work. Effects on mothers will differ where few work part-time.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| income tax, lowest bracket | -0.8 points, 1.5 billion euros | hours worked | 0.00 | % |  |  | NL | long run | model result |
| income tax, second bracket | -2.1 points, 1.5 billion euros | hours worked | 0.09 | % |  |  | NL | long run | model result |
| income tax, third bracket | -3.5 points, 1.5 billion euros | hours worked | 0.08 | % |  |  | NL | long run | model result |
| income tax, top bracket | -5.2 points, 1.5 billion euros | hours worked | 0.03 | % |  |  | NL | long run | model result |
| welfare benefits | -14%, saves 0.5 billion euros | hours worked | 0.64 | % |  |  | NL | long run | model result |
| income tax credit for people in work | +440 euros aimed at low earners, 1.5 billion euros | hours worked | 0.19 | % |  |  | NL | long run | model result |
| childcare subsidy | parents pay 38% less, 0.5 billion euros | hours worked | 0.19 | % |  |  | NL | long run | model result; mothers in couples +1.71% |
| tax credit for second earners and single parents with young children | +1109 euros, 0.5 billion euros | hours worked | 0.17 | % |  |  | NL | long run | model result; mothers in couples +1.32% |
| child benefit for low incomes | -45%, saves 0.5 billion euros | hours worked | 0.28 | % |  |  | NL | long run | model result |
| one income tax rate for everybody | 39.7% instead of 36.5 to 52% | hours worked | 0.24 | % |  |  | NL | long run | model result |
| one income tax rate for everybody | 45.3% with 1950 euros a year for each adult | hours worked | -0.88 | % |  |  | NL | long run | model result |
| basic income | half the welfare level, 56.5% tax on all income | hours worked | -5.47 | % |  |  | NL | long run | model result; mothers in couples -21.5% |
| joint income tax for couples | instead of one by one, rates +1.9 points | hours worked | -2.18 | % |  |  | NL | long run | model result; mothers in couples -16.3% |
| income tax, lowest bracket | -0.8 points, 1.5 billion euros | inequality (Gini index) | -0.22 | % of the index |  |  | NL | long run | model result, before people change their work |
| income tax, second bracket | -2.1 points, 1.5 billion euros | inequality (Gini index) | 0.30 | % of the index |  |  | NL | long run | model result, before people change their work |
| income tax, third bracket | -3.5 points, 1.5 billion euros | inequality (Gini index) | 0.87 | % of the index |  |  | NL | long run | model result, before people change their work |
| income tax, top bracket | -5.2 points, 1.5 billion euros | inequality (Gini index) | 1.33 | % of the index |  |  | NL | long run | model result, before people change their work |
| welfare benefits | -14%, saves 0.5 billion euros | inequality (Gini index) | 0.78 | % of the index |  |  | NL | long run | model result, before people change their work |
| income tax credit for people in work | +440 euros aimed at low earners, 1.5 billion euros | inequality (Gini index) | -0.35 | % of the index |  |  | NL | long run | model result, before people change their work |
| childcare subsidy | parents pay 38% less, 0.5 billion euros | inequality (Gini index) | 0.01 | % of the index |  |  | NL | long run | model result, before people change their work |
| tax credit for second earners and single parents with young children | +1109 euros, 0.5 billion euros | inequality (Gini index) | -0.01 | % of the index |  |  | NL | long run | model result, before people change their work |
| child benefit for low incomes | -45%, saves 0.5 billion euros | inequality (Gini index) | 0.43 | % of the index |  |  | NL | long run | model result, before people change their work |
| one income tax rate for everybody | 39.7% instead of 36.5 to 52% | inequality (Gini index) | 5.18 | % of the index |  |  | NL | long run | model result, before people change their work |
| one income tax rate for everybody | 45.3% with 1950 euros a year for each adult | inequality (Gini index) | 0.00 | % of the index |  |  | NL | long run | model result, before people change their work |
| basic income | half the welfare level, 56.5% tax on all income | inequality (Gini index) | -7.95 | % of the index |  |  | NL | long run | model result, before people change their work |
| joint income tax for couples | instead of one by one, rates +1.9 points | inequality (Gini index) | 0.76 | % of the index |  |  | NL | long run | model result, before people change their work |
| income tax, lowest bracket | -0.8 points, 1.5 billion euros | share of the cost that pays back through more work | -4 | % of cost |  |  | NL | long run | model result |
| income tax, second bracket | -2.1 points, 1.5 billion euros | share of the cost that pays back through more work | 8 | % of cost |  |  | NL | long run | model result |
| income tax, third bracket | -3.5 points, 1.5 billion euros | share of the cost that pays back through more work | 11 | % of cost |  |  | NL | long run | model result |
| income tax, top bracket | -5.2 points, 1.5 billion euros | share of the cost that pays back through more work | 13 | % of cost |  |  | NL | long run | model result |
| income tax credit for people in work | +440 euros aimed at low earners, 1.5 billion euros | share of the cost that pays back through more work | 0 | % of cost |  |  | NL | long run | model result |
| childcare subsidy | parents pay 38% less, 0.5 billion euros | share of the cost that pays back through more work | -41 | % of cost |  |  | NL | long run | model result |
| tax credit for second earners and single parents with young children | +1109 euros, 0.5 billion euros | share of the cost that pays back through more work | 13 | % of cost |  |  | NL | long run | model result |

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Dutch childcare and tax credit reform 2005-2009, mothers with child 0-3 in work | CPB model MICSIM | 2020, hindsight | 3.3 | 2.0 | percentage points | within two standard errors (0.7) |
| Dutch childcare and tax credit reform 2005-2009, mothers with child 4-11 in work | CPB model MICSIM | 2020, hindsight | 1.4 | 2.2 | percentage points | within two standard errors (0.7) |
| Dutch childcare and tax credit reform 2005-2009, hours of mothers with child 0-3 | CPB model MICSIM | 2020, hindsight | 1.28 | 1.10 | hours a week | hit (standard error 0.22) |
| Dutch childcare and tax credit reform 2005-2009, hours of mothers with child 4-11 | CPB model MICSIM | 2020, hindsight | 0.47 | 0.74 | hours a week | within two standard errors (0.21) |
| Dutch childcare and tax credit reform 2005-2009, hours of fathers with child 0-3 | CPB model MICSIM | 2020, hindsight | 0.08 | -0.36 | hours a week | wrong sign, not reliable (0.23) |
| Dutch single parent credit 2002, in work | CPB model MICSIM | 2020, hindsight | 0.0 | 0.4 | percentage points | no effect in either (0.6) |
