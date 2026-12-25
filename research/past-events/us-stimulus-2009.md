---
id: us-stimulus-2009
title: The famous 2009 US stimulus chart missed because the recession was misjudged, not mainly because of the effect it assumed for the stimulus
topic: past-events
questions: [accuracy, parties, build]
level: [country]
places: [US]
kind: backtest
result: Unemployment was forecast at 7.0% with and 8.8% without the plan for late 2010 and came in at 9.5%; the assumed gain of 3.7 million jobs compares with 2.3 million or more in later estimates.
meaning: Always publish the baseline and the policy effect as two numbers with two error ranges, and grade them separately, because the public will judge the policy by the baseline miss.
trust: B
trust_why: Forecast read in the original and unemployment from the official series; the size of the stimulus effect rests on models and regional comparisons, partly by members of the same administration.
read: full
source: Romer and Bernstein, The Job Impact of the American Recovery and Reinvestment Plan
year: 2009
url: https://www.economy.com/mark-zandi/documents/The_Job_Impact_of_the_American_Recovery_and_Reinvestment_Plan.pdf
checked: 2026-12-25
tags: [stimulus, multiplier, unemployment, baseline-error]
---

## What they did

In January 2009 two advisers of the incoming president applied textbook multipliers (extra output per dollar) to a package of about 775 billion dollars and
the rule that 1% more GDP means about one million more jobs. Their chart showed two lines for unemployment, with and without
the plan.

For the outcome we use the [official monthly rate](https://fred.stlouisfed.org/data/UNRATE.txt), the
[five-year review by the president's advisers](https://obamaWhitehouse.archives.gov/sites/default/files/docs/cea_arra_report.pdf) and
[Chodorow-Reich's review](http://www.aeaweb.org/conference/2019/preliminary/paper/yFkhHKh2) of studies that compare states with more and
less money.

## What they found

- The starting point was wrong. In December 2008 private forecasters on average expected 7.7% unemployment by mid 2009; it was 9.3%.
  GDP was falling twice as fast as they thought.
- So the actual rate ended above even the "without" line: 9.5% in late 2010.
- The effect of the plan was smaller than forecast but not small: more than 2.3 million jobs in 2010 by the advisers' own later estimate; the
  budget office's range for all years together is 1.6 to 8.4 million job-years.
- State comparisons give about 1.8 dollars of output per dollar spent and about 50,000 dollars per job-year when interest rates do not
  react.
- The authors had warned that their uncertainty was "surely higher than normal".

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| US stimulus 2009 | Romer and Bernstein, with the plan | 2009-01 | 7.0 | 9.5 | % unemployment, last quarter of 2010 | 2.5 points too low |
| US stimulus 2009 | Romer and Bernstein, without the plan | 2009-01 | 8.8 | 9.5 | % unemployment, last quarter of 2010 (outcome is with the plan) | baseline too rosy |
| US stimulus 2009 | Romer and Bernstein, effect of the plan | 2009-01 | 3.675 | 2.3 to 2.6 | million jobs in 2010 (outcome: advisers' later estimate and Chodorow-Reich, spending part only, 2009-2010) | right sign, about 1.5 times too large |
| US recession 2009 | average of private forecasters (Blue Chip) | 2008-12 | 7.7 | 9.3 | % unemployment, second quarter of 2009 | same miss without any policy question |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| government spending in a slump, interest rates fixed | 1% of GDP | GDP | 1.7 | % | 1.7 |  | US | 1-2 years | given as a rough lower limit from state comparisons |
| government spending in a slump | 100000 US dollars | employment | 2 | job-years |  |  | US | 2 years | Chodorow-Reich |

## Limits

The final law differed a little from the package in the chart. Nobody can observe the "without" line. Estimates by the
administration's own advisers need care, although the budget office's range covers them. Sums for the last quarter of 2010 are our average of three
months.

**As an exam question:** very good for one habit: separating baseline from effect. **To replay it:** old editions of US data and of
forecasts from January 2009 are public.
