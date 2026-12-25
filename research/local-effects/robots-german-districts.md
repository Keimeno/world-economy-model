---
id: robots-german-districts
title: Robots removed factory jobs in German districts, and services in the same districts added as many
topic: local-effects
questions: [ai, scale]
level: [district, sector, person]
places: [DE]
kind: estimate
result: From 1994 to 2014 each extra robot in a German district went along with about 1.7 fewer factory jobs and 2.0 more jobs outside factories, so total local employment did not change; young people entering work carried the adjustment.
meaning: For the AI question model lost and new jobs as two separate local effects with their own ranges, let entrants feel it first, and do not subtract exposed jobs from a district's total.
trust: B
trust_why: Complete job records, many checks and three different region sizes, but the split effects are no longer clearly different from zero with corrected error bars.
read: part
source: Wolfgang Dauth, Sebastian Findeisen, Jens Suedekum and Nicole Woessner, The Adjustment of Labor Markets to Robots, version of 21 January 2021 (published in Journal of the European Economic Association 19(6))
year: 2021
url: https://sebastian-findeisen.com/papers/adjustmentslaborrobots.pdf
checked: 2026-12-25
tags: [robots, automation, districts, services, entrants]
---

## What they did

The authors estimate how many robots each of 402 districts received from the robot use of its industries in 1994 and the
national growth of robots by industry until 2014. They compare job and wage growth between districts with high and low
exposure, holding constant trade, computers and the broad industry mix, and also follow single workers.

## What they found

- Total jobs: no effect. A highly exposed district (75th percentile) grew 0.16 points more over 20 years than one with
  low exposure (25th), which is not different from zero.
- New jobs came mostly in services for companies, such as IT, cleaning and security, hardly in shops or restaurants.
- Workers already in the factories were more likely to stay with their employer and moved to new tasks there. The loss
  was fewer openings for the young.
- Wages fell a little in factories and rose a little elsewhere.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| robots | +1 per 1,000 workers | factory jobs in the district | -0.47 | % | -1.04 | 0.11 | DE | 20 years | corrected range; usual range -0.78 to -0.15 |
| robots | +1 per 1,000 workers | jobs outside factories in the district | 0.72 | % | -0.17 | 1.62 | DE | 20 years | corrected range; usual range 0.08 to 1.37 |
| robots | +1 per 1,000 workers | all jobs in the district | 0.07 | % | -0.28 | 0.42 | DE | 20 years | corrected range |
| robots | +1 robot | factory jobs in the district | -1.7 | jobs |  |  | DE | 20 years |  |
| robots | +1 robot | jobs outside factories in the district | 2 | jobs |  |  | DE | 20 years |  |

## Limits

A similar US study finds that local employment and wages fall, so the offset is not a law. In Germany the factory losses
are concentrated in districts where workers are less protected. AI may reach office jobs in services, which were the
cushion here (our caution). National effects that hit all districts alike are not visible.
