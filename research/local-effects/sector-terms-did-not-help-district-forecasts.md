---
id: sector-terms-did-not-help-district-forecasts
title: Adding sector terms to two-year forecasts for German districts did not make them better
topic: local-effects
questions: [accuracy, scale, build]
level: [district, sector]
places: [DE]
kind: backtest
result: For 326 West German districts the average miss was 5.85% with extra terms on how each of nine sectors did against the nation and 5.67% without them; in 113 East German districts they helped on one error measure and hurt on the other.
meaning: A coarse sector breakdown adds little once a district's own past growth is known, which fits our first test; try finer industries and keep them only if they beat the own-trend baseline out of sample.
trust: C
trust_why: Real out-of-sample tests, but the method is unstable; the same baseline model scores 3.59% in one table and 5.67% in another.
read: part
source: Roberto Patuelli, Aura Reggiani, Peter Nijkamp and Norbert Schanne, Neural networks for cross-sectional employment forecasts, VU Amsterdam Research Memorandum 2009-14
year: 2009
url: https://research.vu.nl/ws/files/1762934/20090014.pdf
checked: 2026-12-25
tags: [forecast, jobs, districts, shift-share, neural-network, industry-mix]
---

## What they did

The authors trained neural networks (flexible curve-fitting programs) to forecast full-time jobs two years ahead in all
439 German districts. The baseline sees the district's own growth over the last two years in nine sectors. Five variants
add one thing each: type of district, wages, or three versions of a sector comparison (how each local sector grew against
the same sector in the nation or in neighbouring districts). They tested four forecasts, for 2001 to 2004.

## What they found

- In the west, the three sector variants ranked fourth to sixth of six. Type of district and wages did better on average.
- In the east, one sector variant had the smallest percentage miss but the largest squared error, so it was closer on
  average and very wrong now and then.
- The authors conclude that past growth of the district itself carries most of the information.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss of two-year job forecasts, baseline, West German districts | 5.67 | % |  |  | DE | 2001-2004 | 326 districts |
| same with sector comparison to the nation | 5.85 | % |  |  | DE | 2001-2004 |  |
| same with sector comparison to neighbours | 7.18 | % |  |  | DE | 2001-2004 |  |
| same with type of district | 5.1 | % |  |  | DE | 2001-2004 |  |
| same with wages | 4.29 | % |  |  | DE | 2001-2004 | baseline still wins in most single cases |
| average miss of two-year job forecasts, baseline, East German districts | 3.43 | % |  |  | DE | 2001-2004 | 113 districts |
| same with sector comparison to the nation | 2.86 | % |  |  | DE | 2001-2004 | but largest squared error |

## Limits

The baseline already contains growth by sector, so the test is about extra sector terms, not about sectors as such. The
settings were tuned for the baseline only. 2001 to 2004 was a weak period in Germany. An older IAB method that combined
district type, industry, state and own trend had
[about half the squared error of a plain trend](https://www-mlgd.wu.ac.at/ersa/ersaconfs/ersa99/Papers/a344.pdf) for 327
western districts in 1995 (0.00052 against 0.00098), although some trends were adjusted by hand for that test. Structure
can help when it is combined with care.
