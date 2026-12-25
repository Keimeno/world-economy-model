---
id: job-projections-by-occupation
title: Ten-year US job projections by occupation were only 7% closer than assuming that the job mix stays the same
topic: forecast-record
questions: [accuracy, ai, scale]
level: [country, sector]
places: [US]
kind: backtest
result: For 2014 to 2024 the official projections missed the shares of detailed occupations by 19.6 points in total, against 21.1 for an unchanged job mix, and expected 6.5% more jobs where 12.9% came.
meaning: Make "the job mix stays as it is" the rival for every result on AI and jobs, keep the total number of jobs apart from the mix, and trust the direction for large groups more than numbers for single occupations.
trust: B
trust_why: Official comparison with published tables, done by the agency that makes the projections, for one ten-year period.
read: full
source: US Bureau of Labor Statistics, Occupational projections evaluation 2014-24, with the industry evaluation for the same years
year: 2025
url: https://www.bls.gov/emp/evaluations/2014-2024-occupational.htm
checked: 2026-12-25
tags: [jobs, occupations, sectors, ten years ahead, unchanged mix, bureau of labor statistics, employment, ai]
---

## What they did

The US Bureau of Labor Statistics compared its projections for 2014 to 2024 with the jobs counted in 2024. The rival for
occupations assumes that every occupation keeps its share of all jobs. A second page does the same for sectors
(https://www.bls.gov/emp/evaluations/2014-2024-industry.htm).

## What they found

- Detailed occupations: the misses in job shares add up to 19.6 points, against 21.1 for the unchanged mix. The official
  figure was closer for 475 occupations, the unchanged mix for 345.
- The 22 large groups: 9.6 points against 11.5. The official figure was closer for 13 groups, the unchanged mix for 9,
  among them management, health care support and transport.
- The direction (growth or decline) was right for 86% of occupational groups and for 69% of large sectors.
- Growth of all jobs was 12.9%, not 6.5%. The agency assumes steady growth and full employment in the final year and
  points to the recovery from the 2008 crisis and from the pandemic.
- All jobs in 2024: 149 million expected, 159 million counted, a miss of 6.0%. A simple trend rule missed by 13.0%.
- Sectors were missed by far more: mining by 58%, transport and warehousing by 28%, the federal government by 22% (worse
  than the simple rule's 3%), construction by 16%.

## Limits

One period that starts in a weak recovery and includes the pandemic. Changes in how occupations are counted blur the
comparison for single occupations. A sum over all occupations hides which ones were missed. It does not test how such a
method copes with a fast change like AI. The page was read through an automatic reading tool. It gives no publication
date; 2025 is the earliest possible year.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US jobs, growth 2014 to 2024 | US Bureau of Labor Statistics | base year 2014 | 6.5 | 12.9 | % | half of the actual growth |
| US jobs in 2024 | US Bureau of Labor Statistics | base year 2014 | 149.1 | 158.6 | million | 6.0% too low |
| US jobs in transport and warehousing in 2024 | US Bureau of Labor Statistics | base year 2014 | 4.78 | 6.66 | million | 28% too low |
| US jobs in manufacturing in 2024 | US Bureau of Labor Statistics | base year 2014 | 11.37 | 12.82 | million | 11% too low, small decline expected but growth came |
| US jobs in mining in 2024 | US Bureau of Labor Statistics | base year 2014 | 0.92 | 0.59 | million | 58% too high |
| US federal government jobs in 2024 | US Bureau of Labor Statistics | base year 2014 | 2.35 | 3.00 | million | 22% too low, decline expected but growth came |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| sum of misses in job shares over detailed occupations, official projection | 19.6 | points |  |  | US | 2014-2024 | unchanged job mix: 21.1 |
| sum of misses in job shares over 22 large groups, official projection | 9.6 | points |  |  | US | 2014-2024 | unchanged job mix: 11.5 |
| occupational groups with the right direction of change | 86 | % |  |  | US | 2014-2024 |  |
| large sectors with the right direction of change | 69 | % |  |  | US | 2014-2024 |  |
| miss of total jobs after ten years, official projection | 6.0 | % |  |  | US | 2014-2024 | simple rule: 13.0 |
