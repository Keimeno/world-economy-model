---
id: qmore-german-regional-breakdown
title: Germany's official job projection already breaks a national input-output model down to districts, without publishing how well it did
topic: local-effects
questions: [build, scale, accuracy]
level: [country, region, district, sector]
places: [DE]
kind: model
result: The projection passes the national result for 37 industries down to 16 states, 96 planning regions and 401 districts and reports 34 labour market regions to 2035, letting each local industry react to its parent region as it did in the past; the report contains no check of earlier regional projections.
meaning: This is the closest existing design to ours, so copy its cascade, its reaction factor per place and industry and its supplier-demand indicator, and add what it lacks, a published backtest.
trust: B
trust_why: Official joint project of three institutes with a detailed method report, but no accuracy figures.
scope: Germany, projection from 2016 to 2035
detail: 37 industries, 37 occupations, 16 states, 34 labour market regions built from 401 districts; population and commuting included
open: no
language: unknown
licence: unknown
tested: No backtest of the regional results in the report; it only notes that the population assumptions had held up to 2018.
read: part
source: Zika, Schneemann, Hummel, Maier, Kalinowski, Bernardt, Mönnig, Parton, Sonnenburg, Ulrich and Wolter, Langfristige Folgen von Demografie und Strukturwandel für regionale Arbeitsmärkte, IAB-Forschungsbericht 1/2020
year: 2020
url: https://doku.iab.de/forschungsbericht/2020/fb0120.pdf
checked: 2026-12-25
tags: [regional-model, input-output, shift-share, projection, labour-market-regions]
---

## What they did

The labour market institute IAB, the vocational training institute BIBB and the consultancy GWS project jobs and workers
for Germany with an input-output model. This report explains how they bring the result down to places.

## How it works

1. **Country to state.** For each industry and state, past data show how strongly local jobs react when the industry
   moves nationally (more or less than one for one) and whether there is a trend of its own.
2. **Reasons instead of trends.** Where possible a cause replaces the trend. Industries that sell to other companies
   follow the output of their local customers, calculated from the national input-output table. Shops and public services
   follow local population. Export industries follow the nation.
3. **State to planning region to district.** The same reaction method is used again, with less detail at each step.
4. **One-off events are taken out.** Jumps caused by the opening or closing of a large plant are removed from the past
   and not forecast.
5. **Back up.** Districts are added up to labour market regions that contain most commuting. An existing map of 50 was
   merged to 34 to get stable numbers. Everything is forced to add up to the national figure.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| labour market regions reported | 34 | regions |  |  | DE | 2020 | 263,000 people in the smallest, 9.6 million in the largest |
| industries passed down to districts | 37 | industries |  |  | DE | 2020 | our own first test used 6 |

## Limits

The authors admit that own trends are common and large and that their cause stays unknown, so nobody can say whether they
continue. The projection extends past behaviour and does not contain policy changes. A test on German districts
found no gain from extra sector terms (`sector-terms-did-not-help-district-forecasts`), so the size of the benefit of all
this detail is an open question that our backtest could answer.
