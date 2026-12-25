---
id: ecb-mc
title: The ECB forecasts the five largest euro economies with one shared model design, and prints every equation
topic: macro-models
questions: [build, parties, scale]
level: [country]
places: [DE, FR, IT, ES, NL]
kind: model
result: One design, estimated separately for Germany, France, Italy, Spain and the Netherlands (over 80% of euro area GDP), says a 1 point higher policy rate held for four years lowers GDP by 0.6 to 0.8% and consumer prices by about 0.3%.
meaning: Build our country blocks the same way, one template with country-specific numbers that can run alone or linked by trade; the printed equation list is a ready blueprint for Europe.
trust: B
trust_why: Official documentation of the model the ECB actually forecasts with, but its error record is not in the paper.
read: part
source: Angelini, Bokan, Ciccarelli, Lalik and Zimic, The ECB-Multi Country Model, ECB Working Paper 3119
year: 2025
url: https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp3119~e5562a32b9.en.pdf
checked: 2026-12-25
tags: [euro-area, central-bank, semi-structural, dynare, linked-countries]
scope: five euro countries, each alone or all five linked by trade, one interest rate and one exchange rate
detail: quarterly; demand, trade, supply, prices, finance and government per country; no industries, no regions
open: partly (all equations and variables are printed, no code release found)
language: Dynare
licence: not given
tested: its parent ECB-BASE beat simple benchmarks (no change for inflation, own past for growth) on average and matched a statistical model for 2004-2017, but with numbers estimated on the full period; no error record for ECB-MC itself
---

## What they did

The authors took the euro-wide model ECB-BASE, itself modelled on the Fed's FRB/US, and gave it a version per country.
Long-run relations are mostly set from theory and micro evidence; the speed of adjustment is estimated. They then applied
standard shocks, with other policies held still, to show how each country block reacts.

## What they found

- The same shock list is run through all central-bank models in the euro system, so results can be compared. We can use
  the same list as an acceptance test.
- Forecasters use the model together with judgement: they fix some variables by hand or add corrections to equations,
  and they can now measure how much of a forecast is judgement.
- An [ECB survey](https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op381.en.pdf) of 24 institutions found that 18 build
  their main forecast on this kind of model (part theory, part fit to data) and 4 on fully theory-based models.
- The [ECB-BASE paper](https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2315~73e5b1c3cd.en.pdf) tested errors up to 12
  quarters ahead for 2004-2017. After 2010, knowing the true path of the outside inputs helped for growth but made the
  inflation forecast worse.

## Limits

Only five countries. The linked version is left to a later paper. The ECB-BASE test used parameters estimated on data
from the test period, so it flatters the model. Government debt is not stabilised in the forecast version.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| policy interest rate | +1 point for 4 years | GDP | -0.7 | % | -0.8 | -0.6 | DE, FR, IT, ES, NL | after 4 years | range across countries, exchange rate and budgets held still |
| policy interest rate | +1 point for 4 years | consumer prices | -0.3 | % |  |  | DE, FR, IT, ES, NL | after 4 years | about |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| share of euro area GDP covered | 80 | % |  |  | EU | 2025 | more than 80 |
