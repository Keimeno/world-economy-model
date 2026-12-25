---
id: zone-borders-change-local-results
title: Where the borders of a local labour market are drawn changes local results, and the usual error bars ignore it
topic: local-effects
questions: [scale, accuracy, build]
level: [region, district]
places: [US]
kind: critique
result: Equally defensible settings split the US into anywhere from 303 to 1,423 commuting zones; the China shock estimate stays negative in all versions but changes in size, and ignoring uncertain borders makes standard errors about 20% too small.
meaning: Run each local result for districts and again for labour market regions, report both, and expect effects to look smaller in small units because commuters carry them across the border.
trust: B
trust_why: Census Bureau authors with open code and data, two worked examples, US only.
read: full
source: Andrew Foote, Mark Kutzbach and Lars Vilhuber, Recalculating, How Uncertainty in Local Labor Market Definitions Affects Empirical Findings, US Census Bureau CES 17-49R (published in Applied Economics 53(14), 2021)
year: 2021
url: https://www2.census.gov/ces/wp/2017/CES-WP-17-49R.pdf
checked: 2026-12-25
tags: [commuting-zones, unit-of-analysis, uncertainty, china-shock]
---

## What they did

Commuting zones are groups of counties joined by a clustering method when many people travel between them. The authors
rebuilt the well-known 1990 zones, changed the cut-off that decides when to stop merging, and redrew the zones 1,000 times
within the survey error of the commuting data. For each version they repeated two typical studies: local demand and
unemployment benefits, and the China shock.

## What they found

- The original cut-off is a rule of thumb. Tiny changes near it add 29 zones or remove 20.
- Even a faithful rebuild put 17% of the population into a different zone.
- Finer zones give smaller and more precise-looking effects, coarser zones larger ones, because small zones cut through
  real labour markets.
- The original China shock estimate is one of the largest among all versions.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| import competition from China | +$1,000 imports per worker | share of working-age people in manufacturing | -0.89 | percentage points | -1.24 | -0.53 | US | 1990-2000 | original zones; range from the published standard error |
| import competition from China | +$1,000 imports per worker | share of working-age people in manufacturing | -0.87 | percentage points | -1 | -0.75 | US | 1990-2000 | rebuilt zones; range from the published standard error |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| commuting zones in the US at different cut-offs | 755 | zones | 303 | 1423 | US | 1990 | value at the authors' own cut-off |
| population placed in another zone by a rebuild of the same method | 17 | % |  |  | US | 1990 |  |
| standard error too small when borders are treated as certain | 20 | % |  |  | US | 1990-2000 | China shock example |

## Limits

In both examples the main finding survives. German studies point the same way: trade effects are similar for 413 districts
and 50 larger regions (`east-trade-german-districts`), and robot effects for 402 districts, 258 and 141 larger areas
(`robots-german-districts`), each time with wider error bars for fewer areas. So borders matter more for the size and the
certainty of a result than for its sign.
