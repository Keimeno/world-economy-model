---
id: cbo-ai-in-official-baseline
title: The US budget office already counts 0.1 points a year of extra AI productivity in its baseline
topic: ai-growth
questions: [ai, accuracy, build]
level: [country]
places: [US]
kind: forecast
result: Since February 2026 the CBO raises yearly productivity growth by 0.1 points on average over ten years because of generative AI, which makes output about 1% higher by 2036.
meaning: Store for every imported baseline forecast whether AI is already in it, and add only the difference, or our AI scenarios count it twice.
trust: B
trust_why: Official non-partisan forecaster explaining its own method; the slides give no inputs and cbo.gov itself refused automated reading.
read: part
source: Aaron Betz, Understanding Productivity Growth in CBO's Economic Forecast, Congressional Budget Office slides of 28 July 2026
year: 2026
url: https://www.slideshare.net/slideshow/understanding-productivity-growth-in-cbo-s-economic-forecast/288856715
checked: 2026-12-25
tags: [ai, baseline, budget, productivity, double-counting]
---

## What they did

The CBO, which prepares the budget forecasts of the US Congress, explains how it projects total factor productivity (TFP,
output from the same labour and machines). For AI it uses the task approach of Acemoglu, Aghion and Bunel, and Penn
Wharton: exposure by occupation x adoption x cost saving x labour share.

## What they found

- AI adds 0.1 points a year to TFP growth on average over the next decade, starting with the February 2026 outlook.
- With that included, TFP grows 1.1% a year and potential GDP 1.9% a year from 2026 to 2036.
- Fortune reported from the outlook that output in 2036 is 1% higher than without AI
  ([article](https://fortune.com/2026/02/11/trump-shrinking-workforce-ai-productivity-cbo/)).
- In December 2026 the CBO raised its growth forecast for 2027 from 1.8% to 2.2% because of AI investment and consumer
  spending, and noted that much of the equipment is imported
  ([summary](https://stockanalysis.com/news/cbo-raises-us-growth-forecast-december-2026/)).

## Limits

The CBO lists what its method leaves out: more productive machines, new tasks for people and faster innovation. It also
says its trend method is slow to notice real changes, and that productivity since the pandemic ran above its trend. The
exact values for exposure, adoption and savings are not given in the slides.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| generative AI adoption | official assumption | total factor productivity growth | 0.1 | percentage points per year |  |  | US | 2026-2036 | already inside the CBO baseline |
| generative AI adoption | official assumption | output level | 1 | % vs no AI |  |  | US | by 2036 | reported by Fortune |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| potential productivity growth (TFP) | 1.1 | % per year |  |  | US | 2026-2036 | includes the AI push |
| potential productivity growth (TFP) | 1.0 | % per year |  |  | US | 2008-2025 |  |
| potential GDP growth | 1.9 | % per year |  |  | US | 2026-2036 |  |
| potential labour force growth | 0.4 | % per year |  |  | US | 2026-2036 |  |
