---
id: regional-trends-persist-three-years
title: Over three years a German region mostly keeps its trend, and the misses are places with a few dominant companies
topic: local-effects
questions: [accuracy, scale, build]
level: [region, district]
places: [DE]
kind: backtest
result: A 1996 forecast of how each of 204 West German regions would do against the average matched the outcome for 1994-1997 with an average miss of 1.4% and explained 89% of the differences, but it underestimated large changes.
meaning: Judge local forecasts over three years or more and against the national average, not year by year; start from the region's own trend and adjust it only for its few leading industries.
trust: B
trust_why: A real forecast checked on every region, but by its own author, for a single three-year window, and with adjustments made by hand.
read: full
source: Franz-Josef Bade, Regionale Entwicklung der Erwerbstätigkeit 1997-2004, Mitteilungen aus der Arbeitsmarkt- und Berufsforschung 4/1999
year: 1999
url: https://doku.iab.de/mittab/1999/1999_4_MittAB_Bade.pdf
checked: 2026-12-25
tags: [forecast, jobs, persistence, districts, industry-mix]
---

## What they did

Bade forecast only the part that is special to a region: its share of all jobs in the country. Step one continues the
region's own trend with time-series models. Step two looks up the industries that drive the region (large there, sold
beyond the region, moving together with total jobs) and shifts the forecast inside the corridor of step one by hand. This
is done for districts, labour market regions and planning regions, and the results are made to agree. In this article he
checks the forecast made in 1996 (base year 1994) with the outcome up to 1997.

## What they found

- Half of the regions were within 1.1%, nine in ten within 2.8%. Only 11 of 204 went the other way than forecast, all of
  them close to zero.
- The forecast was too timid: it caught 64% of the size of the real differences.
- The worst misses were places such as Dingolfing, whose economy hangs on a few industries or a single company, and places
  where one large plant opened.
- In some areas the errors drop to mostly below 1% when small labour market regions are merged into planning regions.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss of relative job growth over three years | 1.4 | % |  |  | DE | 1994-1997 | 204 West German labour market regions |
| median miss of relative job growth over three years | 1.1 | % |  |  | DE | 1994-1997 |  |
| regions with a miss below 2.8% | 90 | % of regions |  |  | DE | 1994-1997 |  |
| differences between regions explained by the forecast | 89 | % |  |  | DE | 1994-1997 | r squared |
| size of predicted against real differences | 0.64 | ratio |  |  | DE | 1994-1997 | slope of the line through all regions |
| average miss of the previous forecast | 1.5 | % |  |  | DE | 1992-1995 |  |

## Limits

The forecast was for 2002, and the author drew a straight line to 1997 to be able to check it. It is one window of three
years. A trend has no cause in it, so it says nothing about a policy. Our own check of newer IAB figures gives a
weaker picture for smaller areas: three past years explain 31% to 42% of the next three (see
`iab-district-forecasts-tested`).
