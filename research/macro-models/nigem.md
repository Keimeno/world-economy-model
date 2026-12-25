---
id: nigem
title: NiGEM links 50 countries and 7 regions in one closed world, but only for paying users
topic: macro-models
questions: [build, scale]
level: [world, country]
places: [world]
kind: model
result: About 50 country models plus 7 regions, over 10,000 equations and 7,500 variables, are solved together; one run takes more than 10 million calculations and an uncertainty test uses 1,000 runs.
meaning: This is the size a serious world block can reach, and the work per run is small for a modern computer; we should copy its rule that every import is someone's export, since the model itself cannot be reused.
trust: C
trust_why: Described by its own maintainers and their client; no published error record was found.
read: part
source: Network for Greening the Financial System, NGFS Climate Scenarios Technical Documentation V5.0, Module 8 (NiGEM)
year: 2024
url: https://www.ngfs.net/system/files/2025-01/NGFS%20Climate%20Scenarios%20Technical%20Documentation.pdf
checked: 2026-12-25
tags: [world-model, closed-source, central-bank, climate, performance]
scope: 50 countries and 7 regions, so that all trade and capital flows add up to zero
detail: quarterly; full models for large economies, simpler ones for others; whole-economy totals plus energy; no split by industry or by region within a country is described
open: no
language: own Windows program
licence: paid subscription, price not published
tested: no error record found; its uncertainty bands are drawn from the past errors of its own equations
---

## What they did

The National Institute of Economic and Social Research has run NiGEM since 1987 for forecasts, scenarios and
stress tests. This document explains how central banks feed climate scenarios into it. Coverage and equation counts come
from the [institute's own page](https://www.niesr.ac.uk/nigem-macroeconomic-model).

## What they found

- Countries are tied together by trade volumes, trade prices, exchange rates and who owns whose assets.
- By default, financial markets look ahead and consumers do not. Users can change this, and results differ, so the
  authors ask people to quote the assumptions along with the result.
- Very large shocks break it: a fall in capacity of more than 70% makes the model unstable.
- To study a local weather shock they had to switch trade off, because otherwise other countries gained. Links between
  countries can hide or reverse the effect a user is looking for.

## Limits

Closed code and data, so only paying users can check a result. The same holds for the other large commercial world model,
[Oxford Economics' Global Economic Model](https://www.oxfordeconomics.com/subscriptions/global-economic-model/): 87
economies and six blocs, over 70,000 variables, updated twice a month, and no published accuracy figures found. The US
energy agency [describes its equations](https://www.eia.gov/analysis/handbook/pdf/weps2023_globalactivity.pdf): simple
estimated relations for spending, investment and trade.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| countries in NiGEM | 50 | count |  |  | world | 2026 | plus 7 regions |
| equations in NiGEM | 10000 | count |  |  | world | 2026 | more than |
| calculations in one NiGEM run | 10000000 | count |  |  | world | 2024 | more than |
| runs in one uncertainty test | 1000 | count | 1000 | 5000 | world | 2024 | about 40 billion calculations for 1,000 runs |
| economies in Oxford Economics' model | 87 | count |  |  | world | 2026 | plus six blocs |
