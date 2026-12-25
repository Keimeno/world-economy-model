---
id: uk-region-nowcast-errors
title: UK regional growth is known only within 1 to 2 points even with a good model, until the regional accounts arrive
topic: local-effects
questions: [accuracy, scale, data]
level: [region]
places: [GB]
kind: backtest
result: For the yearly growth of 12 UK regions a model tied to the national figure was off by 2.1 points before the national figure was out, by 1.3 points once it was known and by 0.7 points one quarter later; a simple own-trend model was off by 2.9, 2.0 and 1.7 points.
meaning: Make regional figures add up to the national figure loosely and with uncertainty, because that alone cuts the error most, and show at least 1 to 2 points of uncertainty for current regional growth.
trust: B
trust_why: Peer-reviewed test in simulated real time on all 12 regions, but only six years long and partly in the pandemic.
read: part
source: Gary Koop, Stuart McIntyre, James Mitchell and Aubrey Poon, Using stochastic hierarchical aggregation constraints to nowcast regional economic aggregates, International Journal of Forecasting 40
year: 2024
url: https://strathprints.strath.ac.uk/80196/13/Koop-etal-IJF-2022-Using-stochastic-hierarchical-aggregation-constraints-to-nowcast.pdf
checked: 2026-12-25
tags: [nowcast, gdp, regions, reconciliation, data-delay]
---

## What they did

Regional output figures in the UK arrive about six months after the quarter ends, the yearly accounts about a year late.
The authors estimate the missing quarters for 12 regions with a model that links output and hours in all regions and the
nation. A soft rule says that the regions should add up to the national total. Test period: spring 2014 to autumn 2020,
using at each date only what was published by then.

## What they found

- The adding-up rule matters most. With it the error one quarter after the national release is 0.72 points, without it
  1.00.
- Extra regional indicators add very little. The adding-up rule helps for certain only once the national figure is known.
- The spread between places is large: with the national figure known, the error is 0.45 points for Scotland and 1.96 for
  North West England.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| typical error of yearly output growth by region, national figure not yet known | 2.09 | percentage points | 1.07 | 3.18 | GB | 2014-2020 | range over 12 regions, root mean squared error |
| same, national figure known | 1.27 | percentage points | 0.45 | 1.96 | GB | 2014-2020 |  |
| same, one quarter further back | 0.72 | percentage points | 0.2 | 1.19 | GB | 2014-2020 | 1.00 without the adding-up rule |
| simple own-trend model, national figure not yet known | 2.93 | percentage points | 1.91 | 4.35 | GB | 2014-2020 | 2.04 and 1.66 at the two later dates |
| delay of quarterly regional output figures | 6 | months |  |  | GB | 2022 | yearly regional accounts about 12 months |

## Limits

The 2020 collapse is inside the test period; the authors say the main conclusions are the same without it. These are
large regions, so districts will be worse. The study is about knowing the present, not about forecasting ahead or about
policy.
