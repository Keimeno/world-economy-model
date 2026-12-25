---
id: china-shock-losses-last
title: Places hit by Chinese imports had not recovered nine years after the shock peaked
topic: local-effects
questions: [scale, accuracy, ai]
level: [region, district, sector]
places: [US]
kind: estimate
result: Import competition explains 59% of the fall in the share of people with a factory job in US commuting zones from 2001 to 2019 (1.6 points); other sectors did not make up for it, few people moved away, and there was no recovery by 2019.
meaning: Give local shocks a long memory; no automatic return within ten years, little migration, the loss placed by industry mix, and a warning that standard spatial models show far too little difference between places.
trust: A
trust_why: Repeated by many teams with different data, and the effect survives the corrected error bars; the size remains uncertain.
read: part
source: David Autor, David Dorn and Gordon Hanson, On the Persistence of the China Shock, Brookings Papers on Economic Activity, Fall 2021
year: 2021
url: https://www.brookings.edu/wp-content/uploads/2021/09/15985-BPEA-BPEA-FA21_WEB_Autor-et-al-Online-Appendix.pdf
checked: 2026-12-25
tags: [china-shock, trade, commuting-zones, persistence, coal, great-recession]
---

## What they did

US imports from China jumped after 2000 and levelled off in 2010. The authors gave each of 722 commuting zones an
exposure to this shock from its industry mix in the starting year, using China's exports to other rich countries to
isolate the Chinese side, and followed jobs, incomes and population year by year to 2019.

## What they found

- The effect grows until about 2015 and then hardly fades. Between 74% and 97% of the lost factory share shows up as a
  lower share of people with any job, depending on the data source.
- Only foreign-born workers and native-born people aged 25 to 39 left in larger numbers.
- Income per person grew 1.8 points less in a zone with high exposure (75th percentile) than in one with low exposure
  (25th). The usual gap between zones was 12.2 points, so even this famous shock is a small part of all differences.
- The same method for the 2008 recession also finds places that had not fully recovered by 2019. The decline of coal
  after 1980 has the same shape but touched only 258 zones.
- Standard trade models predict differences in income effects between places of 0.1 to 0.6 points; the measured spread is
  1.2 points.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| import competition from China | +1 point share of Chinese imports in local demand per decade | share of working-age people with a factory job | -1.79 | percentage points | -2.44 | -1.14 | US | 18 years | range worked out by us from the published t-value |
| import competition from China | +1 point share of Chinese imports in local demand per decade | share of working-age people with any job | -1.74 | percentage points | -3.19 | -0.29 | US | 18 years | range worked out by us |
| import competition from China | +1 point share of Chinese imports in local demand per decade | income per person | -2.66 | % | -5.4 | 0.08 | US | 19 years | range worked out by us |
| recession of 2008 | 1% fewer jobs predicted by industry mix | share of working-age people with any job | -1.6 | percentage points | -2.18 | -1.02 | US | 3 years | range worked out by us |
| recession of 2008 | 1% fewer jobs predicted by industry mix | share of working-age people with any job | -0.76 | percentage points | -1.47 | -0.05 | US | 13 years | range worked out by us |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fall in factory job share explained by Chinese imports | 59.3 | % | 50.9 | 59.3 | US | 2001-2019 | second data source gives the low value |
| spread of income effects between commuting zones, measured | 1.22 | percentage points |  |  | US | 2000-2019 | standard deviation |
| spread of income effects predicted by models | 0.31 | percentage points | 0.09 | 0.56 | US | 2000-2007 | three models; the lowest is for states and not zones |

## Limits

These are differences between places. They do not say what the whole country lost, and cheaper goods are a gain for all.
Germany shows the opposite balance, because exports to the East outweighed imports (`east-trade-german-districts`). The
certainty is lower than the paper suggests (`shift-share-false-precision`).
