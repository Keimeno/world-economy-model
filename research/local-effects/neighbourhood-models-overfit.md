---
id: neighbourhood-models-overfit
title: The standard neighbourhood model got real job booms wrong, and a simple one got them right on average
topic: local-effects
questions: [scale, build, accuracy]
level: [district, person]
places: [US]
kind: backtest
result: For 83 real job booms in New York City, a model that copies today's commuting flows exactly was usually wrong even in direction (median slope -0.28), while a version that only knows travel times was right on average (0.99) and better in 80 of 83 cases.
meaning: Never fit local links to today's small counts exactly; use distance and size, work with areas big enough for at least about 50 people per pair of places, and offer no forecasts for single neighbourhoods.
trust: B
trust_why: Direct test against 83 real events with a clear winner, one city and one outcome; we read the 2023 version, a journal version followed in 2026.
read: part
source: Jonathan Dingel and Felix Tintelnot, Spatial Economics for Granular Settings, version of 20 September 2023
year: 2023
url: https://econ.la.psu.edu/wp-content/uploads/sites/5/2023/08/Spatial-Economics-for-Granular-Settings.pdf
checked: 2026-12-25
tags: [spatial-model, commuting, overfitting, granular, neighbourhoods]
---

## What they did

Spatial economic models (people choose where to live and work, wages and rents adjust) are often set up so that they
reproduce today's flows between all places exactly, and then used to simulate a policy. The authors tested this on census
tracts (2,160 small areas) in New York where jobs jumped between 2010 and 2012. They gave two versions of the
model the job jump and compared the predicted with the real change in where the new workers live.

## What they found

- The exact copy fits today perfectly and the future badly. More than 40% of commuters share their home-work pair with at
  most four others, so the model learns chance and not structure.
- With 195 neighbourhoods instead of 2,160 tracts both versions do about equally well.
- They then simulated Amazon's cancelled headquarters with 25,000 jobs. For the city the output gain is certain within
  0.41% to 0.43%. For residents, the 90% range includes "no change" in 194 of 195 neighbourhoods.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| events in which the simple model had the smaller error | 80 | of 83 events |  |  | US | 2010-2012 | New York City census tracts |
| real change per unit of predicted change, exact-copy model | -0.28 | slope |  |  | US | 2010-2012 | median; 1 would be perfect |
| real change per unit of predicted change, travel-time model | 0.99 | slope |  |  | US | 2010-2012 | median |
| neighbourhoods where 25,000 new jobs have a clear effect on residents | 1 | of 195 neighbourhoods |  |  | US | scenario | 90% range excludes zero |

## Limits

The test covers who commutes to the booming place, not wages, rents or total jobs. A model that is right on average can
still be far off in a single event. The same exact-copy step is standard in the larger models that Redding and
Rossi-Hansberg reviewed in 2017; it does less harm there because countries and states have millions of people.
