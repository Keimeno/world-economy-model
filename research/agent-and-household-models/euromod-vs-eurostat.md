---
id: euromod-vs-eurostat
title: Europe's tax-benefit model comes within about 1.6 points of official inequality, nearly always too equal
topic: agent-and-household-models
questions: [accuracy, parties, data, scale]
level: [country, household]
places: [EU, GB]
kind: model
result: For 2015 incomes in 28 countries its Gini index of inequality differs from Eurostat's by 1.6 points on average and its poverty rate by 1.6 points, and it is too low in 27 and 24 countries (our calculation).
meaning: Take these gaps as the pass mark for our household layer, take the missing benefit rules from its country files if the open licence is confirmed, and add unclaimed benefits, because pure rules make incomes look too equal.
trust: B
trust_why: Long-running model used by the European Commission with published checks for every country; the comparison uses the same survey it runs on, so it tests the rules rather than the data.
read: part
source: Tammik, Baseline results from the EU28 EUROMOD 2015-2018, EUROMOD Working Paper EM 6/19, University of Essex
year: 2019
url: https://www.iser.essex.ac.uk/research/publications/working-papers/euromod/em6-19.pdf
checked: 2026-12-25
tags: [microsimulation, tax, benefits, inequality, poverty, take-up, tax-evasion]
scope: Direct taxes, social contributions and cash benefits of all EU countries (and the UK until it left); no behaviour, no company taxes
detail: Real survey households (EU-SILC), yearly rules
open: yes
language: program for Windows (also Linux through a Python package), country rules in its own format
licence: program EUPL 1.2; country rules CC BY 4.0 according to search results of the Commission page, which was down
tested: Against Eurostat for 2015, poverty rate within 2 points in 22 of 28 countries, Gini within 2 points in 20 of 28
---

## What they did

EUROMOD applies each country's tax and benefit rules to real survey households and adds the results up with survey weights.
The report compares its poverty and inequality figures for 2015 with those Eurostat calculates directly from the same survey.
Tax evasion is modelled in 4 countries and unclaimed benefits in 11; elsewhere everybody pays and claims by the book.

## What they found

Model minus Eurostat, points of the Gini index / points of the poverty rate (our subtraction from its table 6):

| | | | |
| --- | --- | --- | --- |
| AT -2.5 / -1.9 | BE -3.9 / -3.6 | BG -0.8 / -0.3 | CY -1.2 / -1.0 |
| CZ -1.0 / -0.4 | DE -2.2 / -0.8 | DK -3.2 / -2.0 | EE -1.1 / -0.9 |
| ES -0.5 / +0.4 | FI -2.3 / -2.5 | FR -1.6 / -0.5 | GB -1.2 / -1.6 |
| GR -0.8 / -0.3 | HR -1.2 / -0.8 | HU +0.9 / +5.1 | IE -0.6 / -2.5 |
| IT -1.2 / -1.0 | LT -1.3 / -0.2 | LU -6.7 / -9.2 | LV -0.7 / -1.2 |
| MT -0.7 / -1.5 | NL -1.5 / -2.4 | PL -0.1 / +0.6 | PT -0.8 / -0.7 |
| RO -2.3 / -1.6 | SE -1.2 / -1.0 | SI -0.1 / +0.4 | SK -2.6 / -1.5 |

- In many countries the model pays out two to three times as much social assistance as is really paid, because many people do
  not claim it or local offices decide differently. For Romania's minimum income the factor is 4.
- Income tax can miss in both directions: too low where surveys lack high earners, too high where evasion is not modelled.
- Children and old people fit worse than the whole population.

## Limits

- The survey itself misses capital income and top earners (note `eu-silc-income-coverage`), so agreeing with it is not the
  same as being right.
- Survey files need an approved research project, while the rules are offered for download. The program is open
  ([GitHub](https://github.com/ec-jrc/JRC-EUROMOD-software-source-code)). On 25 December 2026 the Commission's EUROMOD pages
  were down, so newer reports, the current rules (release J2.0 of February 2026) and their licence could not be opened.
- Tax and benefit totals per country are in separate country reports, not here.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Average gap in the Gini index, EUROMOD against Eurostat | 1.6 | points | 0.1 | 6.7 | EU | 2015 | size of the gap over 28 countries, our calculation |
| Average gap in the poverty rate, EUROMOD against Eurostat | 1.6 | percentage points | 0.2 | 9.2 | EU | 2015 | size of the gap over 28 countries, our calculation |
| Countries where EUROMOD's Gini index is below Eurostat's | 27 | of 28 |  |  | EU | 2015 | all but Hungary |
| Gap in the Gini index, EUROMOD minus Eurostat | -2.2 | points |  |  | DE | 2015 | 27.3 against 29.5 |
| Gap in the Gini index, EUROMOD minus Eurostat | -1.6 | points |  |  | FR | 2015 | 27.7 against 29.3 |
| Gap in the Gini index, EUROMOD minus Eurostat | -1.5 | points |  |  | NL | 2015 | 25.4 against 26.9 |
| Social assistance simulated with everybody claiming, against real payments | 4 | times |  |  | RO | 2015 | minimum guaranteed income |
