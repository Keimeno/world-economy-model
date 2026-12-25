---
id: us-state-occupation-projections-tested
title: Ten-year job projections by US state and occupation were no better than using the national rate
topic: local-effects
questions: [accuracy, scale, ai]
level: [region]
places: [US]
kind: backtest
result: State projections for 647 occupations in 36 states missed by 28.5 percentage points on average over ten years, the national rate applied to each state by 28.2, and both got the direction right about 60% of the time.
meaning: Below country level apply the national outlook for an occupation to the local job mix and show a very wide range; a ten-year figure for one occupation in one region must never look like a forecast.
trust: B
trust_why: Central bank study with 16,398 pairs of forecast and outcome, one ten-year window that includes the pandemic.
read: part
source: Kyle Fee and Theresa Dunne, Estimating Occupational Employment, Federal Reserve Bank of Cleveland, Community Development Reports
year: 2026
url: https://www.clevelandfed.org/publications/cd-reports/20260826-estimating-occupational-employment
checked: 2026-12-25
tags: [forecast, occupations, states, naive-benchmark]
---

## What they did

US states publish ten-year job projections by occupation. The authors collected those for 2014 to 2024 from 36 states and
compared them with what happened, next to two alternatives: the national projection for the same occupation, and the
state's own trend from 2009 to 2014 simply continued.

## What they found

- The link between projected and real growth was weak: a correlation of 0.27 for state projections, 0.23 for national
  ones and 0.04 for the continued trend. Squared, that is about 7%, 5% and 0% of the differences.
- National and state projections cannot be told apart statistically. Both beat the continued trend.
- States differ a lot: Connecticut and Wyoming missed by less than 23 points, Nevada by 37.7 and Idaho by 40.9, although
  they use much the same software.
- For truck drivers every state's growth came in above its projection.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Average job growth across occupations in 36 US states 2014-2024 | state labour offices | 2014 | 10.6 | 8.3 | % over ten years | 2.3 points too high |
| Average job growth across occupations in 36 US states 2014-2024 | US labour department, national rate | 2014 | 5.2 | 8.3 | % over ten years | 3.1 points too low |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss, state projections by occupation | 28.5 | percentage points | 23 | 40.9 | US | 2014-2024 | range over states; the best two are below 23 |
| average miss, national projections applied to states | 28.2 | percentage points |  |  | US | 2014-2024 |  |
| average miss, past state trend continued | 34.7 | percentage points |  |  | US | 2014-2024 |  |
| correlation of state projection and outcome | 0.27 | correlation |  |  | US | 2014-2024 | national 0.23, trend 0.04 |
| direction right, state and national projections | 60 | % of cases |  |  | US | 2014-2024 | trend about 50 |

## Limits

647 fine occupations are the hardest possible case, and we suspect that survey noise in small cells adds to the misses.
For the total number of jobs per state, models that combine many indicators do beat a plain trend:
[Rapach and Strauss](https://econpapers.repec.org/RePEc:eee:intfor:v:28:y:2012:i:2:p:315-327) report 40% lower squared
errors on average during national recessions (read only as an abstract).
