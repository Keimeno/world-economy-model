---
id: uk-housing-agent-model
title: A Bank of England model of 10,000 artificial households shows lending caps cooling booms far more than busts
topic: agent-and-household-models
questions: [build, accuracy, parties]
level: [country, household]
places: [GB]
kind: model
result: A cap on home loans at 85% of the price lowers average house prices by 3.1% in the model, by 5.1% in booms and only 0.3% in busts; a cap measured against income lowers them by 4.1%.
meaning: Take effect sizes for housing from measured studies, and use this model only for the pattern that caps bite in booms and shift homes from owners to landlords.
trust: C
trust_why: Careful central bank paper with detailed loan data, but matched to averages of one year only and never tested on a real policy change.
read: part
source: Carro, Hinterschweiger, Uluc and Farmer, Heterogeneous effects and spillovers of macroprudential policy in an agent-based model of the UK housing market, Bank of England Staff Working Paper 976
year: 2022
url: https://www.bankofengland.co.uk/-/media/boe/files/working-paper/2022/heterogeneous-effects-and-spillovers-of-macroprudential-policy-in-model-of-uk-housing-market.pdf
checked: 2026-12-25
tags: [housing, mortgages, house-prices, rent, central-bank, agent-based]
scope: UK market for buying, renting and home loans; incomes and the number of homes are fixed
detail: 10,000 households by month, tried with up to 2 million; 50 runs averaged
open: yes
language: unknown
licence: unknown
tested: Averages compared with 2011, house price 2% too high, loans 5% too high, debt to income 98% against 104%, home sales 36% too high
---

## What they did

Renters, first-time buyers, owners and landlords decide each month whether to buy, sell or rent; one bank lends under rules.
Most behaviour is estimated from surveys, listings and loan records, the rest is tuned. Then two rules are tried: no loan
above 85% of the price (90% before), and at most 15% of new loans above 3.35 times income. This follows a first version from
2016 (Bank of England Staff Working Paper 619).

## What they found

- Fit for 2011: average price £171,800 against £167,900, loans approved 51,900 against 49,300 a month, debt to income 98%
  against 103.8%, but sales 100,000 against 73,700 a month.
- Both caps cut household debt to income by about 10 points. The number of sales hardly changes, because cash buyers and
  landlords step in.
- Loan approvals swing by 34% around the average in booms and busts without caps, and by 26% with them.
- The price cycle comes from two things: buyers who expect rising prices to go on, and households that differ in income and
  wealth. Take either away and the cycle vanishes.

## Limits

- Long-run averages, not the effect in the first years. The authors stress that these are trials of the model, not a
  judgement on the Bank's actual rules.
- No new homes are built, incomes do not react, and there is one bank and no regions.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cap on loan to house price | from 90% to 85% | house prices | -3.1 | % |  |  | GB | long-run average | model result, -5.1 in booms and -0.3 in busts |
| cap on loan to income | 3.35 times income with 15% exceptions | house prices | -4.1 | % |  |  | GB | long-run average | model result, -6.1 in booms and -1.4 in busts |
| cap on loan to house price | from 90% to 85% | number of home loans approved | -3.5 | % |  |  | GB | long-run average | model result |
| cap on loan to house price | from 90% to 85% | household debt to income | -8.9 | percentage points |  |  | GB | long-run average | model result, from 98.0 to 89.1 |
| cap on loan to income | 3.35 times income with 15% exceptions | household debt to income | -10.1 | percentage points |  |  | GB | long-run average | model result, from 98.0 to 87.9 |
