---
id: night-lights-miss-local-change
title: Satellite night lights show where output is, not how it changes from year to year
topic: local-effects
questions: [data, scale, accuracy]
level: [region, district]
places: [US]
kind: estimate
result: Across 3,109 US counties night lights explain 86% of the differences in output between places but only about a thirtieth of that, roughly 3%, of a county's change from year to year.
meaning: Do not use satellite light to track or score local change in rich countries; use it at most to spread known totals over places without accounts, and spend the effort on official job registers instead.
trust: B
trust_why: Peer-reviewed comparison with official county accounts using the best light product, in one rich country.
read: part
source: John Gibson and Geua Boe-Gibson, Nighttime Lights and County-Level Economic Activity in the United States 2001 to 2019, Remote Sensing 13(14)
year: 2021
url: https://mdpi.com/2072-4292/13/14/2741
checked: 2026-12-25
tags: [satellite, nowcast, gdp, counties, mobile-phone]
---

## What they did

The authors compared several satellite light products with the official output figures of all US counties. They asked two
separate questions: do brighter counties produce more, and does a county that gets brighter grow?

## What they found

- Between places the newest product works very well, and better for counties than for whole states (just below 70%).
- Over time it fails. In farming counties lights explain 1% of the yearly changes, in the others 8%. One percent more
  light goes with about 0.12% more output.
- Lights follow services better than industry and miss farming almost completely.
- The authors warn that policy effects measured with lights may come out far too small.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| differences in output between counties explained by night lights | 86 | % |  |  | US | 2014-2019 | 71% before stray light is masked |
| yearly change of county output explained by night lights | 3 | % |  |  | US | 2014-2019 | our division; the authors say the figure between places is almost 30 times as high |
| same, counties where farming matters | 1 | % |  |  | US | 2014-2019 |  |
| same, other counties | 8 | % |  |  | US | 2014-2019 |  |

## Limits

Poor countries without local accounts are a different case. Other fast data also lose value as places get smaller. In a
study that infers job loss from the phone locations of almost one million people in seven US states in 2020, the estimate
matched official unemployment with a [correlation of 0.72 for states and 0.53 for
counties](https://arxiv.org/abs/2403.10276). Card payments show the same pattern (`card-data-weak-between-states`).
