---
id: eu-agent-model-beforeit
title: The Bank of Italy's open agent-based model is fast, but a one-line rule forecasts GDP better in 20 of 25 EU countries
topic: agent-and-household-models
questions: [accuracy, build, scale]
level: [country, sector, person]
places: [EU]
kind: model
result: One year ahead over 2010 to 2019 the one-line rule had the smaller GDP error in 20 of 25 EU countries, clearly so in 14, while a quarter with 8 million agents takes 47 seconds on one processor core.
meaning: Copy its design (accounts that must add up, ready files for each country, an automatic test against a one-line rule) and run at one agent per 1,000 people, but do not expect better GDP forecasts from more agents.
trust: B
trust_why: Open code and an automatic test in 25 countries by staff of two central banks who report results against their own model; preprint, revised data.
read: full
source: Meligrana, Devetak, Hoekstra, Reiter, Minnella, Poledna, Bardoscia and Glielmo, BeforeIT.jl - High-Performance Agent-Based Macroeconomics Made Easy, arXiv 2502.13267, version 2 of October 2026
year: 2026
url: https://arxiv.org/abs/2502.13267
checked: 2026-12-25
tags: [agent-based, speed, julia, gdp, inflation, backtest, open-source]
scope: Whole economy of an EU country after the Austrian model, with variants after the Bank of Canada model; foreign trade comes from outside the model
detail: From one agent per 2,000 people up to one to one, by quarter; ready start files for all 27 EU countries, 2015 to 2023
open: yes
language: Julia
licence: Apache 2.0
tested: One year ahead 2010 to 2019 in 25 EU countries against a one-line rule, better on GDP in 5, on inflation in 4, on household spending in 9 and on investment in 15
---

## What they did

The Bank of Italy rewrote the Austrian model (note `austria-agent-model-forecasts`) in Julia, a fast language that reads like
Python. Version 2 adds start files for all 27 EU countries built from Eurostat data, and a script that forecasts from every
quarter of 2010 to 2019 and compares the error with AR, a one-line rule that projects a series from its own past values.

## What they found

Speed, seconds for one simulated quarter of Austria on a laptop processor (AMD Ryzen 5 5600H):

| Version | 8,000 agents, 1 core | 8,000 agents, 4 cores | 8 million agents, 1 core | 8 million agents, 4 cores |
| --- | --- | --- | --- | --- |
| Original MATLAB (cores not given) | 0.365 |  | 1996.2 |  |
| C code generated from it | 0.079 | 0.027 | 574.7 | 210.1 |
| Supercomputer version in C++ (estimate) |  |  | 91.7 | 22.9 |
| BeforeIT in Julia | 0.018 | 0.006 | 46.7 | 21.6 |

- Our arithmetic: 500 runs of three years take under two minutes on one core at one agent per 1,000 people, and more than
  three days at full size.
- Most of the speed came from a better way of matching buyers with sellers, not from the language.
- Forecasts one year ahead, number of the 25 countries where the agent-based model had the smaller error: GDP 5 (Slovakia,
  Portugal, Latvia, Finland, Cyprus), inflation 4, household spending 9, investment 15. For Austria and Germany the one-line
  rule was clearly better on GDP.
- Exact slopes for all 106,955 values in the model cost about as much as one step; the usual trial method needs about a
  minute per 1,000 values. That makes tuning much cheaper.

## Limits

- The test uses the growth-rate variant of the model, one agent per 2,000 people and untuned settings. Tuning helped in the
  Oxford study (note `oecd-agent-model-38-countries`).
- Revised data. The error gaps are given as differences, without the error level of each country.
- Version 1 of the paper (February 2025) had slightly slower times (55.6 seconds instead of 46.7) and another licence.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| EU countries where the agent-based model beats a one-line rule on GDP, 4 quarters ahead | 5 | of 25 |  |  | EU | 2010-2019 | counted from its figure 11 |
| EU countries where the one-line rule is clearly better on GDP, 4 quarters ahead | 14 | of 25 |  |  | EU | 2010-2019 | statistically reliable at 10% |
| EU countries where the agent-based model beats a one-line rule on inflation, 4 quarters ahead | 4 | of 25 |  |  | EU | 2010-2019 | counted from its figure 11 |
| EU countries where the agent-based model beats a one-line rule on investment, 4 quarters ahead | 15 | of 25 |  |  | EU | 2010-2019 | counted from its figure 11 |
| Time per simulated quarter, 8 thousand agents, 1 core | 0.018 | seconds |  |  | AT | 2026 | Julia |
| Time per simulated quarter, 8 million agents, 1 core | 46.7 | seconds |  |  | AT | 2026 | Julia |
| Time per simulated quarter, 8 million agents, 4 cores | 21.6 | seconds |  |  | AT | 2026 | Julia |
| Time per simulated quarter, 8 million agents, original MATLAB | 1996.2 | seconds |  |  | AT | 2026 | number of cores not given |
| Agents processed per second, 1 core | 171000 | agents |  |  | AT | 2026 | our arithmetic, 8 million agents in 46.7 seconds |
