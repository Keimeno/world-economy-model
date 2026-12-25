---
id: ukmod-vs-receipts
title: Britain's open tax-benefit model finds 12% too little income tax because its survey misses high incomes
topic: agent-and-household-models
questions: [accuracy, parties, data]
level: [country, household]
places: [GB]
kind: model
result: For 2023 it gives 261 billion pounds of income tax where 297 billion were due, national insurance 5% too high, Universal Credit within 1% and Housing Benefit 37% too low.
meaning: Show what a reform changes, not the level of receipts; scale each tax and benefit to the official total first and print the scaling factor next to the result.
trust: B
trust_why: Yearly report from the University of Essex that prints its own misses next to official figures for every tax and benefit.
read: part
source: van de Ven and Popova, UKMOD Country Report 2023-2030, CeMPA Working Paper 8/26, University of Essex
year: 2026
url: https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/cempa/cempa8-26.pdf
checked: 2026-12-25
tags: [microsimulation, tax, benefits, uk, receipts, take-up, inequality]
scope: Direct taxes, national insurance and benefits of the UK and its nations, 2023 to 2030
detail: Real survey households (Family Resources Survey), by month
open: partly
language: EUROMOD rule language
licence: CC BY-NC-ND, free but not for commercial products and without changed copies
tested: Against official totals for 2023, income tax -12.4%, national insurance +4.7%, Universal Credit +0.7%, Child Benefit 0.0%, Housing Benefit -36.6%; Gini index 32 against 33, poverty 14% against 15%
---

## What they did

UKMOD applies UK tax and benefit rules to households from the Family Resources Survey 2023/24 and compares totals, numbers of
payers and the income distribution with official statistics. Later years are the same households with incomes raised by
forecast growth.

## What they found

- Income tax: 260.6 against 297.5 billion pounds. The gap grows with income: basic rate payers -9%, higher rate -14%, top rate
  -16% (without Scotland and Wales).
- For 2025 the gap to the official forecast is 16% and for 2030 it is 22%, since the households are not aged and top incomes
  do not pull ahead.
- Benefits that are simple fit well (Child Benefit, Pension Credit, Universal Credit). Old benefits with complex conditions do
  not: tax credits -31%, income-based Employment and Support Allowance -51%.
- Not everybody claims. The model assumes that 69% of those entitled to the main Pension Credit take it and 57% of working
  people entitled to Housing Benefit; without this, benefits are too high and poverty too low.
- Distribution: Gini index 32 against 33 in the official series, poverty 14% against 15%, child poverty 17% against 20%.

## Limits

- The figures on who claims date from 2021 or earlier. The authors note that the match got worse in 2024 and blame falling
  response rates in the survey.
- They recommend the model for comparing a reform with today's rules, not for levels.
- Its [terms](https://www.microsimulation.ac.uk/ukmod/access/) allow selling analyses made with it, but not building it into a
  product.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| UK income tax 2023 | UKMOD on survey households | 2026-03, for 2023 | 260.6 | 297.5 | billion pounds | 12% too low |
| UK national insurance 2023 | UKMOD on survey households | 2026-03, for 2023 | 182.5 | 174.3 | billion pounds | 5% too high |
| UK Universal Credit 2023 | UKMOD on survey households | 2026-03, for 2023 | 52.5 | 52.1 | billion pounds | hit |
| UK Child Benefit 2023 | UKMOD on survey households | 2026-03, for 2023 | 12.1 | 12.1 | billion pounds | hit |
| UK Housing Benefit 2023 | UKMOD on survey households | 2026-03, for 2023 | 10.0 | 15.8 | billion pounds | 37% too low |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Income tax in the model against official total | -12.4 | % |  |  | GB | 2023 | survey-based households |
| Income tax in the model against official forecast | -22.3 | % |  |  | GB | 2030 | same households, incomes raised |
| Tax of top rate payers in the model against official total | -16.1 | % |  |  | GB | 2023 | without Scotland and Wales |
| Gini index in the model minus official figure | -1 | points |  |  | GB | 2023 | 32 against 33 |
| Child poverty in the model minus official figure | -3 | percentage points |  |  | GB | 2023 | 17 against 20 |
| Share of entitled people who claim the main Pension Credit | 69 | % |  |  | GB | 2025 | assumed from official estimates |
