---
id: policybench-taxes
title: The newest models get most US tax and benefit amounts right without a calculator, but "zero" is right four times out of five
topic: language-models
questions: [parties, build, accuracy, language-models]
level: [household]
places: [US]
kind: backtest
result: In December 2026 the best of 60 models got 98.3% of tax and benefit amounts for 100 US households right to the dollar; answering zero to everything scores 80.5%, and where food aid was really due, only 38% of answers on average came within 10% of the amount.
meaning: Keep the tax model as the calculator and let the language model only set the parameters of a reform; at about 0.03 dollars per household a run over 100,000 households would cost some 3,000 dollars and still contain errors.
trust: B
trust_why: Open method and a public board with 60 models, run by the maker of the tax model used as the yardstick.
read: part
source: PolicyEngine, PolicyBench leaderboard, snapshot of 20 December 2026
year: 2026
url: https://policybench.org
checked: 2026-12-25
tags: [taxes, benefits, households, tax-model, cost, benchmark]
---

## What they did

Models get the facts of 100 US households and must state 18 amounts or entitlements under the rules for 2026, such as
federal tax, food aid and health cover, without calculator, search or tax software. An amount counts as right if it is
within one dollar of PolicyEngine's own tax model. Amounts are weighted by what they mean for the household's income.

## What they found

- Top scores: 98.3%, 98.2% and 98.2%; the weakest of the 60 models get 75%, below the 80.5% for always saying zero.
- Averaged over all models, federal tax before credits is right in 83% of cases, state tax in 81%, food aid in 84%.
  Looking only at households that are really due something, answers come within 10% for food aid in 38% of cases, for
  federal tax in 52% and for state credits in 24%.
- Cost per household from under 0.01 to 0.47 dollars; the second-best model costs 0.027.
- Small changes in how the question is sent moved one model from 80.4% to 92.2%.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| amounts right to the dollar, best model | 98.3 | % | 75.1 | 98.3 | US | 2026-12 | low is the weakest of 60 models; weighted by effect on income |
| amounts right when answering zero to everything | 80.5 | % |  |  | US | 2026-12 |  |
| food aid right where some is due, average of all models | 38.4 | % |  |  | US | 2026-12 | within 10%; federal tax before credits 51.7 |
| cost per household, second-best model | 0.027 | US dollars | 0 | 0.47 | US | 2026-12 | low and high over all models |

## Limits

Simple one-family households, one country and a yardstick that is itself a model. Progress is fast: a separate [test of
July 2025](https://arxiv.org/abs/2507.16126) with 51 full US tax returns found that the best model got only 32% of
returns completely right, and that repeated runs gave different results. Questions are public, so later models may have
seen them.
