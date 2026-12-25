---
id: weather-one-day-per-decade
title: Weather forecasts gained about one day of range per decade, and every forecast was scored
topic: other-fields
questions: [accuracy, build]
level: [world]
places: [world]
kind: review
result: Forecasts for 3 to 10 days ahead improved by about one day per decade over 40 years, so a 6-day forecast in 2015 was as good as a 5-day forecast in 2005.
meaning: Score every past and live run of the engine automatically against what happened and against a plain long-term average, publish one curve per forecast distance, and expect slow steady gains, no breakthrough.
trust: A
trust_why: Review in Nature by leaders of the European and Canadian weather services, and the score is checked every day against the real weather.
read: part
source: Bauer, Thorpe and Brunet, The quiet revolution of numerical weather prediction, Nature 525, 47-55
year: 2015
url: https://www.icon-art.kit.edu/userguide/images/8/84/Nature14956.pdf
checked: 2026-12-25
tags: [weather, skill, baseline, verification, ensembles, computing]
---

## What they did

A review of four decades of computer weather forecasts. The score compares how far the forecast departs from the usual
weather with how far the real weather did (a correlation, in percent). A forecast that only repeats the long-term average
earns nothing.

## What they found

- One more useful day per decade, without jumps. Above 60% counts as useful, above 80% as very accurate.
- The gains came from three places: better formulas for small processes the grid cannot show, many runs with slightly
  different starts, and a better picture of the starting state from about 10 million observations a day.
- The field's great advantage is that success and failure are known every day, so each change can be tested.
- Every forecast has a natural end: about 1 to 2 weeks for dangerous weather, a month for large patterns, a season for
  world-wide shifts. Far ahead, only averages over time and space can be predicted.
- Computing power grew tenfold every five years and was needed. In 2015 one run plus 50 variants meant about 40 billion
  column calculations in 2.5 hours, twice a day.

## Limits

Read up to page 6 of 9. Our own remark: the weather does not react to the forecast, and it gives new test cases every day.
An economy gives a handful a year, so the same routine will teach us more slowly.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| gain in useful forecast range | 1 | days per decade |  |  | world | 1975-2015 | forecasts 3 to 10 days ahead |
| score above which a forecast counts as useful | 60 | % |  |  | world | 2015 | correlation with real departures from the usual weather |
| score above which a forecast counts as very accurate | 80 | % |  |  | world | 2015 |  |
| growth of computing power | 10 | times per five years |  |  | world | 1980-2015 |  |
| variants run beside the main forecast | 50 | runs |  |  | EU | 2015 | European weather centre |
| time for one round of forecasts | 2.5 | hours |  |  | EU | 2015 | about 40 billion column calculations, twice a day |
