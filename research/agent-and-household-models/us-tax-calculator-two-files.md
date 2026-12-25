---
id: us-tax-calculator-two-files
title: The same US tax rules give 20% less income tax when they run on survey households
topic: agent-and-household-models
questions: [accuracy, data, parties]
level: [country, household]
places: [US]
kind: model
result: For 2025 the open Tax-Calculator puts federal income tax at 1,951 billion dollars with households from a survey and at 2,427 billion with households built from tax records.
meaning: State with every result which household file was used, and never compare two countries or two parties across different files.
trust: B
trust_why: Published test results of an open program that anyone can rerun; the comparison between the two files is ours, and the page shows no official total next to them.
read: part
source: Policy Simulation Library, Tax-Calculator, expected results cps-25.tables and tmd-25.tables
year: 2026
url: https://github.com/PSLmodels/Tax-Calculator/tree/master/taxcalc/cli/input_data_tests
checked: 2026-12-25
tags: [microsimulation, tax, us, receipts, open-source, data-quality]
scope: US federal income tax and payroll tax
detail: Tax units (persons or couples who file together), 2025 to 2035, results by income tenth
open: yes
language: Python
licence: unknown
tested: Against the older TAXSIM program on 100,000 invented families per test, differences generally small; no comparison with official receipts on the pages read
---

## What they did

Tax-Calculator applies US federal tax law to a file of tax units. Two files exist. One comes from the Census Bureau's yearly
survey (CPS). The other (TMD) starts from anonymised tax returns of 2015, adds other surveys and is weighted to published tax
statistics. The program's own tests list the results with both files for the same law and year.

## What they found

| 2025, billion dollars | Survey file | Tax record file | Survey against records |
| --- | --- | --- | --- |
| Income tax, all | 1,951 | 2,427 | -20% |
| Income tax, richest tenth | 1,490 | 1,954 | -24% |
| Payroll tax | 1,670 | 1,707 | -2% |

- Wage-based tax hardly depends on the file, tax on high and mixed incomes does.
- In the tax record file the lowest tenth has an income of minus 312 billion dollars, because people with large business
  losses land there; in the survey file it is plus 50 billion. So even the lowest tenth is a different group.
- A second open model, PolicyEngine, now offers a drop-in replacement for TAXSIM, so rules can be checked across three
  programs.

## Limits

- Neither figure is shown next to actual receipts here. The size of the gap is the finding, not which file is right.
- At the level of one family it is worse: a study that linked the survey to real tax returns finds that survey-based estimates
  of federal income tax miss by 10% of income on average, against 2% when some tax data are used
  ([Meyer and others](https://ideas.repec.org/h/nbr/nberch/14441.html), abstract only).

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Federal income tax with survey households | 1951.2 | billion dollars |  |  | US | 2025 | file cps-25 |
| Federal income tax with households from tax records | 2426.7 | billion dollars |  |  | US | 2025 | file tmd-25 |
| Income tax with survey households against tax record households | -19.6 | % |  |  | US | 2025 | same rules, our division |
| Payroll tax with survey households against tax record households | -2.2 | % |  |  | US | 2025 | same rules, our division |
