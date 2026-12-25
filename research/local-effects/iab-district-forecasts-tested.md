---
id: iab-district-forecasts-tested
title: Official German forecasts get about 60% of the differences in job growth between districts right
topic: local-effects
questions: [accuracy, scale, build]
level: [region, district]
places: [DE]
kind: backtest
result: Spring forecasts for about 150 employment agency districts explained 60% of the differences in job growth between districts within a year (80% between the 16 federal states) with an average miss of 0.41 points; the forecast made in September 2020 explained 2%.
meaning: Let every place start from its own recent path and add policy effects on top; repeating 70% of last year's gap to the national rate already explains 44%, so this simple rule is the bar that any sector-mix method has to beat.
trust: B
trust_why: Official forecasts made before the outcome, but we calculated the errors ourselves and the later figures contain a few extrapolated months.
read: full
source: Heining, Jahn, Kuhn, Rossen, Sujata, Uhlig, Weyh and earlier authors, Regionale Arbeitsmarktprognosen, IAB, ten editions from 1/2016 to March 2026 (errors are our own calculation)
year: 2026
url: https://doku.iab.de/arbeitsmarktdaten/Regionale_Arbeitsmarktprognosen_2601.pdf
checked: 2026-12-25
tags: [forecast, jobs, unemployment, districts, persistence, baseline]
---

## What they did

The IAB, the research institute of the German employment agency, forecasts jobs and unemployment of the running year for
16 states and 144 to 154 agency districts with roughly 200,000 to 240,000 jobs each. For every district it runs nine
time-series models on the district's own monthly figures, some of them including neighbouring districts, averages those
that fit the national forecast, and lets its regional offices correct the result. Sector mix is not named as an input.

We compared each forecast with the figure for the same year in the next edition we could read: 2016 to 2018 and 2021 to
2025, together 1,191 district and 128 state forecasts. The 2021 forecast dates from September 2020, all others from
spring. 2019 and 2020 are missing because no readable edition gives the outcome. The editions are on the same server under
names ending in 1601, 1701, 1801, 1901, 2001, 2201, 2301, 2401, 2501 and 2601 (2101 could not be opened). The pairs are in
`_iab-forecast-check.csv` in this folder (source IAB, latest edition under CC BY-SA 4.0).

## What we found

- **Own path beats national rate.** Giving every district the exact national growth rate misses by 0.64 points on
  average. The district forecasts, with their national error included, miss by 0.41.
- **A very simple rule comes close.** Take 70% of last year's gap between district and nation: it explains 44% of the
  differences between districts (737 pairs) and 76% between states (80 pairs).
- **It lasts.** Growth from 2015 to 2018 explains 42% of the district differences from 2018 to 2021 and 31% of those from
  2021 to 2024 (states: 89% and 77%).
- **Shocks break it.** The forecast made in the pandemic year explains 2% between districts and 47% between states.
- **Small places jump more.** In the quarter with the smallest districts (106,000 jobs on average) growth differs from the
  national rate by 0.86 points on average, in the quarter with the largest (390,000 jobs) by 0.54.
- **The published bands are too wide for jobs.** They should hold in 66% of cases and held in 97%. For unemployment they
  held in 84%, and in only 41% in 2022, when the national forecast itself was far off.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Jobs in Germany 2022 | IAB | 2022-03 | 1.5 | 1.8 | % change of yearly average | close |
| Jobs in Germany 2024 | IAB | 2024-03 | 0.7 | 0.4 | % change of yearly average | slightly too high |
| Jobs in Germany 2025 | IAB | 2025-03 | 0.2 | 0.1 | % change of yearly average | close |
| Unemployed in Germany 2022 | IAB | 2022-03 | -13.4 | -7.5 | % change of yearly average | far off |
| Jobs in Frankfurt (Oder) district 2022 | IAB | 2022-03 | 1.9 | 4.5 | % change of yearly average | one of 7 misses above 2 points |
| Jobs in Offenburg district 2024 | IAB | 2024-03 | 1.1 | -1.6 | % change of yearly average | wrong direction |
| Jobs in Mettmann district 2025 | IAB | 2025-03 | 0.9 | -2.2 | % change of yearly average | wrong direction |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| differences in job growth between districts explained by spring forecasts | 60 | % | 55 | 66 | DE | 2016-2025 | range over seven years, 1039 forecasts, national error removed |
| differences in job growth between states explained by spring forecasts | 80 | % | 71 | 89 | DE | 2016-2025 | 112 forecasts |
| same for districts, forecast made in September 2020 | 2 | % |  |  | DE | 2021 | 152 forecasts |
| average miss of district job forecasts | 0.41 | percentage points |  |  | DE | 2016-2025 | spring forecasts |
| average miss if every district gets the exact national rate | 0.64 | percentage points |  |  | DE | 2016-2025 |  |
| average miss of state job forecasts | 0.28 | percentage points |  |  | DE | 2016-2025 | 0.55 with the exact national rate |
| district differences explained by 70% of last year's gap | 44 | % |  |  | DE | 2016-2025 | states 76% |
| all variation in district job growth explained by the exact national rate | 48 | % |  |  | DE | 2016-2025 | differences between years included |
| differences in unemployment change between districts explained | 40 | % |  |  | DE | 2016-2025 | spring forecasts; states 50% |
| district job outcomes inside the published 66% band | 97 | % |  |  | DE | 2016-2025 | average half-width of the band 1.3% |

## Limits

A spring forecast of a yearly average has a head start, because part of it is fixed by where jobs stood at the end of the
year before. In most editions the last four months of the base year are estimates, and later corrections are not in our
comparison. Agency districts are about 2.7 times as large as the 401 districts (Kreise) we want to serve, so those will
be harder. And this is a test of forecasts, not of policy effects.

IAB tests of the same family of models: [average miss of 0.7% to 2.1% for jobs twelve months ahead in 176
districts](https://doku.iab.de/discussionpapers/2007/dp0207.pdf), where simple smoothing beat the elaborate models, and
[4% to 10% for unemployment](https://doku.iab.de/discussionpapers/2008/dp2808.pdf).
