---
id: nafta-model-forecasts
title: The trade model used to predict NAFTA missed most of the later growth in trade; newer models fed with the same old data get close
topic: past-events
questions: [accuracy, build]
level: [country, sector]
places: [US, CA, MX]
kind: backtest
result: The 1992 forecast had Canadian exports up 4.3% and US exports up 2.9% relative to GDP; the data show 66.7% and 39.2%, and its industry pattern had a correlation of only 0.31 with reality, against 0.95 for a newer model.
meaning: Use a trade block that reacts strongly to trade costs (around 8% more trade for 1% lower cost, or producers of differing productivity), and rerun NAFTA with 1989 data as a standing test before trusting any trade result.
trust: B
trust_why: Direct backtest by economists at the US trade commission with tables for every industry, but the draft is marked preliminary.
read: full
source: Fox, Shikher and Tsigas, Predicting the effects of NAFTA with the BDS, GTAP, and EK models, conference paper at GTAP (Purdue University)
year: 2015
url: https://www.gtap.agecon.purdue.edu/resources/res_download.asp?D_ID=7539
checked: 2026-12-25
tags: [trade, nafta, cge, model-comparison, elasticity]
---

## What they did

They took the original 1992 forecast (the Brown-Deardorff-Stern model), and two later models - GTAP, the standard world trade
model, and one in which many producers of differing productivity compete (after Eaton and Kortum). The later two get only data
from around 1989 and the removed barriers. All results are compared with trade in 2008, when the phase-in was over.

A second check is by [Kehoe (2014)](https://www.dallasfed.org/~/media/documents/research/events/2014/14naftakehoe.pdf), who
tested the older models industry by industry up to 2009.

## What they found

- The 1992 model got the ranking of countries roughly right and the sizes badly wrong.
- With standard settings GTAP predicts two thirds of Mexico's change and a third or less for the others. With all elasticities
  (how much trade reacts to a 1% change in cost) set to 8 it does better across industries (correlation 0.90).
- The newer type of model predicts trade inside the bloc up 62.2% relative to income; it rose 66.5% (the draft's text says
  77.5%, its table 66.5%).
- No model explains trade between Canada and Mexico, which started from almost nothing.
- Kehoe: another 1992 model (Sobarzo) had a correlation of -0.12 with actual growth by industry. The best simple predictor was how
  much of an industry's products had hardly been traded before (0.47).
- Studies after the event agree that effects on jobs, prices and welfare were small, as the 1992 studies had said.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| NAFTA | Brown, Deardorff and Stern | 1992 | 50.8 | 120.3 | % change in Mexican exports relative to GDP, 1989-2008 | less than half |
| NAFTA | Brown, Deardorff and Stern | 1992 | 34.0 | 64.2 | % change in Mexican imports relative to GDP, 1989-2008 | half |
| NAFTA | Brown, Deardorff and Stern | 1992 | 4.3 | 66.7 | % change in Canadian exports relative to GDP, 1989-2008 | far too small |
| NAFTA | Brown, Deardorff and Stern | 1992 | 2.9 | 39.2 | % change in US exports relative to GDP, 1989-2008 | far too small |
| NAFTA | Brown, Deardorff and Stern | 1992 | 2.3 | 46.2 | % change in US imports relative to GDP, 1989-2008 | far too small |
| NAFTA | model with differing producers, 1989 data, run later | 2015 | 130.4 | 120.3 | % change in Mexican exports relative to GDP, 1989-2008 | close, made with hindsight |
| NAFTA | model with differing producers, 1989 data, run later | 2015 | 24.0 | 39.2 | % change in US exports relative to GDP, 1989-2008 | too small, made with hindsight |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| match of predicted and actual changes by industry, 1992 model | 0.31 | correlation |  |  | US | 1989-2008 | 32 trade flows, without Canada-Mexico |
| match by industry, GTAP with standard elasticities | 0.86 | correlation |  |  | US | 1989-2008 | same flows |
| match by industry, GTAP with all elasticities at 8 | 0.90 | correlation |  |  | US | 1989-2008 | same flows |
| match by industry, model with differing producers | 0.95 | correlation |  |  | US | 1989-2008 | same flows |

## Limits

Actual trade also grew for other reasons, such as falling trade costs worldwide, so part of the gap is not the model's
fault. The newer models were built by people who knew the result. Barriers other than tariffs come from
1999-2001 data. The paper looks at trade only, not at jobs or wages.

**As an exam question:** the best one for the trade block, because the tables by industry exist. **To replay it:** the paper
prints the removed barriers for eight industry groups; trade data by industry for 1989 and 2008 are public.
