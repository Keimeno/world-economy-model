---
id: fiscal-change-records
title: Records of deliberate budget changes let us test tax and spending effects
topic: data-sources
questions: [data, accuracy, parties]
level: [country]
places: [world, GB]
kind: dataset
result: The IMF's 2024 list holds 324 cases of tax rises and spending cuts made to reduce deficits in 31 economies between 1978 and 2020, each sized in % of GDP.
meaning: Use these cases as the main test set for our fiscal effects, because they are choices of governments and not reactions to the state of the economy.
trust: B
trust_why: Careful reading of budget documents; two lists by different teams agree closely for 1981 to 2009.
read: part
source: Adler, Allen, Ganelli and Leigh, An Updated Action-based Dataset of Fiscal Consolidation, IMF Working Paper 24/210
year: 2024
url: https://www.imf.org/en/publications/wp/issues/2024/09/27/an-updated-action-based-dataset-of-fiscal-consolidation-554986
checked: 2026-12-25
tags: [fiscal-policy, tax, spending, backtest]
coverage: 17 OECD countries and 14 in Latin America and the Caribbean
detail: size per year and country, taxes and spending apart
span: 1978 to 2020 (Latin America and the Caribbean from 1989)
updated: once, in 2024, building on a list from 2011
vintages: not given
licence: IMF terms, commercial reuse needs permission
access: file
key: no
---

## What they did

The authors read budgets, central bank reports and IMF and OECD country reports of the time. They kept only measures whose main reason was to
cut the deficit, that were carried out, and entered them in the year they took effect.

## What they found

- 242 cases in the rich countries and 82 in Latin America and the Caribbean. Example: Finland in 2015, 1.0% of GDP, of which
  0.35 points taxes and 0.65 points spending.
- The UK's budget office OBR goes further for one country: every tax measure since 1970 and spending measures since 2010, each with its
  expected cost or yield per year. It also keeps all official UK forecasts since 1970.

## Limits

Deficit cuts only: tax cuts and spending programmes, which parties promise most, are missing. Sizes are plans of the time, not results. The page
offers no separate data file, only tables in the paper. The OBR site refused automated reading, so its description comes from the guide of
an R package that loads the files.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| recorded deficit-cutting cases | 324 | cases |  |  | world | 1978-2020 | 31 economies |
