---
id: bis-multisector-model
title: The BIS offers a free 20-industry model that can be set to any of 80+ countries from input-output tables
topic: macro-models
questions: [build, scale, data]
level: [country, sector]
places: [world]
kind: model
result: One free toolbox turns the published input-output table of any of more than 80 economies into a working model with 20 industries, prices that adjust slowly and a central bank; one shock run takes about 520 seconds on a laptop.
meaning: Best open template for our country-by-industry layer. Reuse its table-loading code and industry mapping, check our own results against it for the same shock, and write our own faster solver.
trust: B
trust_why: Published code and paper by the Bank for International Settlements, but I found no test against real events.
read: part
source: Burgert, Cornelli, Erik, Mojon, Rees and Rottner, The BIS Multisector Model, BIS Working Paper 1297, with public code
year: 2025
url: https://github.com/bis-med-it/BIS_Multisector_Model
checked: 2026-12-25
tags: [open-source, input-output, industries, energy-prices, central-bank]
scope: one chosen country at a time, more than 80 economies available
detail: quarterly; 20 industries in the model file; two kinds of households, prices that adjust slowly at a different pace per industry, interest-rate rule
open: yes
language: MATLAB with Dynare 5.5 and the Optimization Toolbox
licence: Apache 2.0 for the code; the OECD, ADB and US tables keep their own terms
tested: no comparison with real outcomes found in what could be read
---

## What they did

The authors joined a standard central-bank model with a full table of who buys from whom. The toolbox reads the OECD
inter-country table (2023 and 2025 editions), the Asian Development Bank's table or the US table, builds the starting
point for a chosen country and runs either a temporary or a permanent shock.

## What they found

- The effect of the same energy price rise differs by country because the supplier networks differ, and the way the
  central bank reacts changes both the total and the split between industries.
- Three central-bank rules ship with the code: react to all prices, to prices without energy and food, or to average
  inflation over time. This is a useful menu for policy scenarios.
- The data step (mapping national tables to 20 industries, job shares by industry) is ready-made for 80+ countries.

## Limits

I read the repository and the summary of the paper, not its 72 pages. Countries are not solved together, so effects do
not travel across borders by themselves. MATLAB is paid software. The repository is archived (read-only). The model is
set to match the tables; I saw no estimation on past data.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| economies the model can be set to | 80 | count |  |  | world | 2025 | more than |
| industries in the model | 20 | count |  |  | world | 2025 | from the model file |
| time for one temporary-shock run | 520 | seconds |  |  |  | 2025 | authors' estimate, laptop processor, 64 GB memory, three policy rules |
