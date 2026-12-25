---
id: simpaths-life-course
title: An open life-course model follows UK households for eight years with incomes about 10% too high
topic: agent-and-household-models
questions: [accuracy, build, parties, scale]
level: [country, household, person]
places: [GB, IT, GR, HU, PL]
kind: model
result: Started in 2011 and compared with survey data up to 2019, SimPaths puts disposable income about 10% too high, poverty about 2.5 points too low and capital income at 1,200 instead of 1,700 pounds a year.
meaning: Use yearly life steps (ageing, study, work, children, health) only for questions that reach beyond about five years, and never tie the run to known outcomes inside a backtest.
trust: B
trust_why: Peer-reviewed, open code, and the gaps to real data are printed; but total employment was set to the observed rate during the test.
read: part
source: Bronka, van de Ven, Kopasker, Katikireddi and Richiardi, SimPaths - An open-source microsimulation model for life course analysis, International Journal of Microsimulation 18(1), 95-133
year: 2025
url: https://microsimulation.pub/articles/00318
checked: 2026-12-25
tags: [microsimulation, life-course, ageing, income, poverty, open-source]
scope: Lives of people in the UK (most complete), Italy, Greece, Hungary and Poland, from school to pension, with taxes from UKMOD or EUROMOD
detail: Single persons, benefit units and households, by year
open: yes
language: Java
licence: EUPL 1.2
tested: UK 2011 to 2019 against survey data, disposable income +10%, poverty -2.5 points; Italy 2011 to 2023, poverty 28% to 30% against 22% to 25% observed
---

## What they did

SimPaths moves a population of survey households forward year by year. Eleven blocks decide on study, health, partners, children,
care, work, income, tax and saving, with chances estimated from the UK household panel. Population, births and couples are
tied to official projections. The test run starts in 2011 and is compared with data up to 2019.

## What they found

- Gross income and its spread follow the data well. Income after tax is about 10% too high, capital income a third too low.
- Poverty is about 2.5 points too low, the trend is right.
- Employment fits for most groups, with too many young men and too few women in their fifties in work. But the total was
  set to the observed rate, so this is not a forecast.
- The Italian version ([working paper](https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/cempa/cempa8-25.pdf))
  errs the other way: poverty 28% to 30% against 22% to 25%, and gross income 2,000 euros a year too high per household.

## Limits

- No firms and no demand for work: whoever wants a job has one.
- Immigrants are copies of existing households. Wealth is one number per household.
- The parts of the paper we read give no population size and no running time.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Disposable income in the model against survey | 10 | % |  |  | GB | 2011-2019 | life-course model, total employment set to data |
| Poverty rate in the model minus survey | -2.5 | percentage points |  |  | GB | 2011-2019 | life-course model |
| Average capital income in the model | 1200 | pounds a year |  |  | GB | 2011-2019 | survey 1,700, prices of 2015 |
| Poverty rate in the model | 29 | % | 28 | 30 | IT | 2011-2023 | EU-SILC survey 22% to 25% |
