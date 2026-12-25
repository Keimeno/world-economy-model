---
id: fair-mc-model
title: Ray Fair's free 37-country model has published every forecast since 1983, with an average miss of 1.24 points for growth
topic: macro-models
questions: [build, accuracy]
level: [world, country]
places: [world, US]
kind: model
result: In 157 dated forecasts since 1983 the US part missed GDP growth over the next four quarters by 1.24 points on average and inflation by 0.80 points, and it missed the 1990 and 2008 recessions and the 1995-1999 boom.
meaning: Copy two things, the public list of dated forecasts with errors, and the equations and trade table for 37 countries, which are printed so that others can rebuild them; expect about 1.2 points of error a year ahead even from a well-kept model.
trust: B
trust_why: Self-reported, but every forecast is dated and listed next to the outcome, and all equations are published.
read: part
source: Fair, Macroeconometric Modeling 2018, and Forecast Record of October 29, 2026, Yale University
year: 2026
url: https://fairmodel.econ.yale.edu/record/record.pdf
checked: 2026-12-25
tags: [world-model, forecast-record, open-source, trade-table, multipliers]
scope: 37 countries with estimated equations, trade between 56 countries plus a remainder
detail: quarterly for 14 countries, yearly for 23; US part has 6 sectors of the accounts and 25 estimated equations, others up to 10 each; no industries, no regions
open: yes (equations, coefficients, data and program can be downloaded)
language: Fortran program (Fair-Parke), US part also in EViews
licence: none stated
tested: yes, 157 real-time forecasts of the US part since 1983; average miss 1.24 points for four-quarter growth and 0.80 points for inflation
---

## What they did

Fair estimates each equation on past data and keeps what fits, rather than deriving it from theory. The US block sits
inside a world model joined by 1,686 estimated trade-share equations. His [book](https://fairmodel.econ.yale.edu/mmm2/mm2018.pdf)
prints everything needed to rebuild it, and his site lists each forecast since September 1983.

## What they found

- The errors come in runs, not at random: growth was underpredicted by 2.1 points on average in 1995-1999, when share
  prices boomed, and overpredicted by up to 7.2 points in the 2008-2009 recession.
- Share prices, house prices, oil and exchange rates cannot be predicted, and by his estimate they cause 25 to 37% of
  the error in growth two years ahead.
- The same model gave a smaller effect for the same policy after an update: 1% of GDP more federal purchases raised GDP
  by 2.0% after a year in the 2010 version and by 1.4% in the 2018 version.
- He [compared](https://fairmodel.econ.yale.edu/RAYFAIR/pdf/2009c.PDF) his US model with one theory-based model of the
  2000s. The error for GDP four quarters ahead was 1.33% against 2.62%, and 1.84% against 6.05% after eight quarters.

## Limits

The comparison was made by the author of the winning model, on similar but not identical periods. Outcomes are today's
revised figures. No forecasts were made between January 2020 and July 2022. The code is old Fortran.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| federal purchases of goods | +1% of GDP | GDP | 1.4 | % |  |  | US | 4 quarters | 2018 version, Fed reacts as usual; 2.0 in the 2010 version |
| federal purchases of goods | +1% of GDP | GDP | 1.1 | % |  |  | US | 8 quarters | 2018 version; 1.8 in the 2010 version |
| transfers to households | +1% of GDP | GDP | 0.5 | % |  |  | US | 4 quarters | 2018 version; 1.0 in the 2010 version |
| short-term interest rate | +1 point | GDP | -0.8 | % |  |  | US | 8 quarters | 2018 version; -0.7 in the 2010 version |

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US growth, 1983 Q3 to 1984 Q2 | Fair's US model | 1983-09 | 7.4 | 8.0 | % | close |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average miss, GDP growth over next four quarters | 1.24 | points |  |  | US | 1983-2025 | 157 forecasts |
| average miss, inflation over next four quarters | 0.80 | points |  |  | US | 1983-2025 | 157 forecasts, GDP price index |
| largest overprediction of growth | 7.2 | points |  |  | US | 2008-2009 | forecast 101 |
| average underprediction of growth | 2.1 | points |  |  | US | 1995-1999 | stock market boom |
