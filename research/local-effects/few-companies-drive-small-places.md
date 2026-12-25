---
id: few-companies-drive-small-places
title: Events at single large companies move whole economies, and small places far more
topic: local-effects
questions: [scale, accuracy, build]
level: [firm, country, district]
places: [US]
kind: estimate
result: Surprises that hit only the 100 largest US companies explain about one third of the yearly ups and downs in US growth; the swing to expect equals the volatility of a company (12% a year) times how concentrated the economy is (5.3% for the US, 22% for the average country).
meaning: Work out for every district how concentrated its jobs are in its largest employers and use company volatility times that concentration as the smallest honest error band; list the top employers next to every local result.
trust: B
trust_why: Leading journal, simple formula and a clear test, but on listed US companies and national growth; the step to districts is ours.
read: part
source: Xavier Gabaix, The Granular Origins of Aggregate Fluctuations, Econometrica 79(3)
year: 2011
url: https://pages.stern.nyu.edu/~xgabaix/papers/granular.pdf
checked: 2026-12-25
tags: [granularity, large-firms, volatility, uncertainty, concentration]
---

## What they did

The old view was that shocks to single companies cancel out in a large economy. Gabaix shows that they do not when a few
companies are huge. He built a measure from the surprise growth of the 100 largest US companies, each compared with the
average of the group or of its industry, and checked how much of US growth from 1952 to 2008 it explains.

## What they found

- The measure explains 35% of the changes in growth per person, and 48% when each company is compared with its own
  industry. If only economy-wide events mattered, it would explain nothing.
- Concentration is the square root of the sum of squared company shares (sales divided by GDP). With 12% company
  volatility and 5.3% concentration, single companies alone make US productivity growth swing by 0.63 points a year.

**What this means for a district (our arithmetic).** One employer with 20% of the jobs gives a concentration of at least
20%. With the same 12% volatility, job growth there would swing by about 2.4 points a year for reasons that no national or
sector figure contains. Real differences between German agency districts are 0.7 to 0.9 points (standard deviation).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| changes in US growth per person explained by surprises at the 100 largest companies | 35 | % | 33 | 48 | US | 1952-2008 | adjusted r squared; higher with industry comparison and two lags |
| yearly volatility of a large company's productivity | 12 | % |  |  | US | 1952-2008 |  |
| concentration of the economy | 5.3 | % |  |  | US | 2008 | average over countries 22% |
| swing in productivity growth caused by single companies | 0.63 | percentage points |  |  | US | 2008 | 12% times 5.3% |

## Limits

The paper is about countries. For places there is direct support from Japan:
[Kikuchi and O'Connor](https://www.rieti.go.jp/jp/publications/dp/24e005.pdf) find that half of all local labour markets
(one manufacturing industry in one commuting zone) have 13 plants or fewer, and that payroll swings shrink steadily as the
number of plants rises. Volatility of jobs is not the same as volatility of productivity, so the 12% should be replaced by
a figure from job records.
