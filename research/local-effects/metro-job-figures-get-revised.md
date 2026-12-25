---
id: metro-job-figures-get-revised
title: First job figures for metro areas are revised by almost as much as the yearly change they report
topic: local-effects
questions: [data, accuracy, scale]
level: [region]
places: [US]
kind: backtest
result: For six US metro areas the later correction was typically 35% to 86% as large as the reported yearly change in jobs, and the first figure had the wrong sign in 3% to 21% of months.
meaning: Score local backtests only against final figures, take register data and not surveys below country level, and never let the engine react to a first local figure.
trust: B
trust_why: Central bank comparison of published figures over six years, but only for areas around Cleveland.
read: part
source: Joel Elvery and Christopher Vecchio, Which Estimates of Metropolitan-Area Jobs Growth Should We Trust?, Federal Reserve Bank of Cleveland, Economic Commentary 2014-05
year: 2014
url: https://www.clevelandfed.org/newsroom-and-events/publications/economic-commentary/2014-economic-commentaries/ec-201405-which-estimates-of-metropolitan-area-jobs-growth-should-we-trust.aspx
checked: 2026-12-25
tags: [data-quality, revisions, small-areas, jobs, survey]
---

## What they did

US job figures for metro areas and states first come from a survey five weeks after the month. Once a year they are
aligned with a near-complete count from unemployment insurance. The authors compared the first with the final figures for
six metro areas and four states, January 2006 to March 2012.

## What they found

- Smaller places are worse: the average correction was 1.2% of all jobs in Akron and 0.4% in Pittsburgh, but 0.2% in the
  state of Pennsylvania. A normal yearly change is only 1.1% to 2.0%.
- The survey's own error margin is about five times the yearly change in areas below 250,000 people, three times up to
  one million, and about as large as the change above that.
- The insurance count matches the final figures almost perfectly (correlation 0.96 to 1.00) but comes four to nine months
  later.
- Example: Cleveland, March 2012, was first reported as 800 jobs lost and ended as 21,500 gained.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| average correction of metro job figures | 0.8 | % of jobs | 0.4 | 1.2 | US | 2006-2012 | six metro areas; the middle value is their simple average |
| typical size of the correction against the yearly change | 0.54 | ratio | 0.35 | 0.86 | US | 2006-2012 | six metro areas, simple average of medians |
| months in which the first metro figure had the wrong sign | 13.1 | % of months | 2.7 | 21.3 | US | 2006-2012 | simple average over six metro areas |
| months in which the insurance count had the wrong sign | 4.7 | % of months | 2.7 | 9.3 | US | 2006-2012 | simple average over six metro areas |
| correlation of first and final yearly change | 0.9 | correlation | 0.79 | 0.95 | US | 2006-2012 | six metro areas |

## Limits

US survey practice only. German district figures come from a full register of insured jobs, so they are closer to the
insurance count, but their latest months are also estimates. The article says nothing about output or income figures.
