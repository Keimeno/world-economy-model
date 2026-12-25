---
id: us-job-projections-checked
title: US official job projections get the direction right four times in five but barely beat assuming that nothing shifts
topic: ai-jobs
questions: [accuracy, ai, build]
level: [person, country]
places: [US]
kind: backtest
result: For 2014 to 2024 the direction was right for 86% of occupation groups, yet the summed error in job shares was 19.6 points against 21.1 for a rule that keeps every occupation's share.
meaning: Make the "shares stay as they are" rule our benchmark for every job projection, publish our score next to it, and aim to beat it by more than the 4 to 17% that the US statisticians manage.
trust: A
trust_why: Formal evaluation by the statistics office itself, published round after round with the losing cases included.
read: full
source: US Bureau of Labor Statistics, Occupational projections evaluation 2014-24, with the evaluations of 2012-22 and of 2002-12 to 2008-18
year: 2026
url: https://www.bls.gov/emp/evaluations/2014-2024-occupational.htm
checked: 2026-12-25
tags: [bls, projections, occupations, naive benchmark, backtest]
---

## What they did

Every ten-year projection of jobs by occupation is set against what happened, and against a simple rule: each occupation
keeps its share of all jobs. The error is the sum of all misses in job shares.

## What they found

- Direction right: 86% for 2014-24, 77% for [2012-22](https://www.bls.gov/emp/evaluations/2012-2022-occupational.htm),
  and 78 to 84% for the [four rounds before](https://www.bls.gov/emp/evaluations/summary-occupational-tables.htm).
- Against the simple rule the gain is small: 17% and 14% less error for 22 broad groups, 7% and 4% for single
  occupations (our calculation). In 2014-24 the projection was closer for 475 single occupations, the rule for 345.
- Whether an occupation would grow faster than average was called right in only 52 to 67% of cases, little better than
  a coin.
- The level depends on the economy: rounds that ran into the financial crisis were far too high, the last two too low.
- The largest misses are in management, sales and office work. The rule won for management and care assistants.

## Limits

An error of 19.6 points means that about one job in ten ended up in another occupation than projected. The rounds hit a
financial crisis and a pandemic, which no projection assumed. None of them covers a period of wide AI use.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| average growth of occupations 2014-24 | US Bureau of Labor Statistics | 2014-24 round | 6.5 | 12.9 | % over ten years | too low |
| average growth of occupations 2012-22 | US Bureau of Labor Statistics | 2012-22 round | 10.8 | 13.2 | % over ten years | slightly too low |
| average growth of occupations 2008-18 | US Bureau of Labor Statistics | 2008-18 round | 10 | 7 | % over ten years | too high |
| average growth of occupations 2006-16 | US Bureau of Labor Statistics | 2006-16 round | 10 | 4 | % over ten years | too high |
| average growth of occupations 2004-14 | US Bureau of Labor Statistics | 2004-14 round | 13 | 3 | % over ten years | far too high |
| average growth of occupations 2002-12 | US Bureau of Labor Statistics | 2002-12 round | 15 | 1 | % over ten years | far too high |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| direction of change right | 86 | % of occupation groups |  |  | US | 2014-2024 |  |
| direction of change right | 77 | % of occupation groups |  |  | US | 2012-2022 |  |
| direction of change right | 78 | % of occupations |  |  | US | 2008-2018 | same value for 2006-2016 |
| direction of change right | 82 | % of occupations |  |  | US | 2004-2014 |  |
| direction of change right | 84 | % of occupations |  |  | US | 2002-2012 |  |
| error in job shares, single occupations, projection | 19.6 | percentage points, summed |  |  | US | 2014-2024 | simple rule 21.1 |
| error in job shares, single occupations, projection | 17.1 | percentage points, summed |  |  | US | 2012-2022 | simple rule 17.8 |
| error in job shares, 22 groups, projection | 9.6 | percentage points, summed |  |  | US | 2014-2024 | simple rule 11.5 |
| error in job shares, 22 groups, projection | 8.7 | percentage points, summed |  |  | US | 2012-2022 | simple rule 10.1 |
| faster-than-average growth called right | 67 | % of occupation groups |  |  | US | 2012-2022 | 52 to 58 in the four rounds before |
