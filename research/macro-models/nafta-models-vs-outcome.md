---
id: nafta-models-vs-outcome
title: Models made before NAFTA got its effect on trade by industry wrong, while a similar model got the revenue from Spain's tax reform right
topic: macro-models
questions: [accuracy, scale]
level: [country, sector]
places: [MX, US, CA, ES]
kind: backtest
result: For Mexico's imports from its two partners in 1989-2009 one model's predictions by industry had a correlation of -0.12 with what happened and expected 9.5% growth where metal products grew 94.8%; a simple rule based on little-traded products reached 0.47.
meaning: Treat trade effects by industry as unproven until our trade block passes a NAFTA replay; public revenue looks safer. Add a rule for goods that are hardly traded today, and test each industry claim.
trust: B
trust_why: Several published papers by the same group support it, and the author helped build one of the models; other researchers dispute the test method.
read: full
source: Kehoe, The Challenges of Predicting the Impact of Trade Reforms, in NAFTA at 20, Federal Reserve Bank of Dallas
year: 2014
url: https://www.dallasfed.org/-/media/Documents/research/pubs/nafta20/nafta20c1.pdf
checked: 2026-12-25
tags: [nafta, trade, tariffs, general-equilibrium, backtest, industries]
---

## What they did

Kehoe took models presented to the US trade commission in 1992 and compared their predicted changes in trade by industry
with the data for 1989-2009. He set them against a rule without theory: industries in which many products are traded
very little before a deal will grow most after it. His [talk](https://www.dallasfed.org/~/media/documents/research/events/2014/14naftakehoe.pdf)
adds the check of a model of Spain in 1986.

## What they found

- Across the 1992 models, correlations with the outcome averaged about zero.
- The simple rule averaged 0.39 over the six directions of trade between the three countries (0.19 to 0.55). Better,
  not good.
- The main cause: these models let trade grow from existing shares, but after a deal hundreds of hardly traded products
  take off. They were a tenth of trade before and account for an outsized part of the growth.
- Spain is the other side. The model of its 1986 tax change matched the change in public revenue by type with a
  correlation of 0.99. For consumer prices the policy alone had -0.08, but policy plus the other shocks of that year had
  0.94.
- So the same family of models can be right about budgets and wrong about trade by industry, and a fair test must include
  the other shocks of the period.

## Limits

One presentation of a longer line of work; the 2005 study itself could not be opened. Comparing with raw outcomes over
20 years mixes the trade deal with everything else, which is the objection in trade-war-model-test. The failure is not
shared by every model of this kind: a later [replay](https://www.gtap.agecon.purdue.edu/resources/res_download.asp?D_ID=7539)
with the GTAP model matched the pattern by industry (0.86) but made the rise in total trade much too small, and it was run
with the result already known (nafta-model-forecasts under past-events).

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Mexico's imports of metal products after NAFTA | Sobarzo model | 1992 | 9.5 | 94.8 | % relative to Mexican GDP, 1989-2009 | far too low |
| Mexico's imports of chemicals after NAFTA | Sobarzo model | 1992 | -2.7 | 218.5 | % relative to Mexican GDP, 1989-2009 | wrong sign |
| Mexico's imports of machinery after NAFTA | Sobarzo model | 1992 | 20.7 | 115.8 | % relative to Mexican GDP, 1989-2009 | far too low |
| Mexico's imports of farm goods after NAFTA | Sobarzo model | 1992 | 3.4 | 61.0 | % relative to Mexican GDP, 1989-2009 | far too low |
| Spain, change in revenue from taxes on goods, 1986 reform | Kehoe and others, model of Spain |  | 3.32 | 2.38 | % of GDP | right direction, somewhat too high; policy only |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| match between predicted and actual trade growth by industry, Sobarzo model | -0.12 | correlation |  |  | MX | 1989-2009 | weighted by size |
| match between predicted and actual trade growth by industry, little-traded-products rule | 0.47 | correlation | 0.19 | 0.55 | MX | 1989-2009 | range over six trade directions |
| match for Spain's consumer prices, policy only | -0.08 | correlation |  |  | ES | 1985-1986 | 0.94 once other shocks are added |
| match for Spain's public revenue by type, policy only | 0.99 | correlation |  |  | ES | 1985-1986 |  |
