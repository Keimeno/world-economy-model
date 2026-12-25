---
id: euromod-quest-tax-feedback
title: Passing tax cuts through the whole economy pays back 6% to 13% of their cost for workers and about half for employers
topic: agent-and-household-models
questions: [parties, build]
level: [country, household]
places: [BE, IT, PL, EU]
kind: method
result: Linking the household model EUROMOD to the Commission's economy model QUEST, a cut in workers' contributions in Belgium pays back 6.4% of its cost after three years and 12.9% after five, a cut in employers' contributions 48.7% and 50.3%.
meaning: Join our two layers the same way, with work responses per skill group going into the country model once and wages, prices and jobs coming back to households, and show the cost before and after this loop.
trust: B
trust_why: Method paper by the European Commission's research centre and others, in line with US studies; the size rests on one economy model and is not checked against real reforms.
read: part
source: Barrios, Dolls, Maftei, Peichl, Riscado, Varga and Wittneben, Dynamic scoring of tax reforms in the European Union, EUROMOD Working Paper EM 14/17
year: 2017
url: https://www.iser.essex.ac.uk/research/publications/working-papers/euromod/em14-17.pdf
checked: 2026-12-25
tags: [tax, social-contributions, microsimulation, dsge, feedback, budget]
---

## What they did

Three steps. The household model works out who pays less tax and how much more people would like to work. Those changes, by low,
middle and high skill, go into QUEST, the Commission's DSGE model (the standard type with planning households and firms). The
resulting paths of jobs, wages and prices go back into the household model for three years.

## What they found

Share of the tax cut that comes back through a bigger tax base, in %:

| Reform | After 3 years | After 5 years | from jobs (5 years) | from wages (5 years) |
| --- | --- | --- | --- | --- |
| Belgium, workers' contributions -30% | 6.4 | 12.9 | 23.0 | -10.1 |
| Belgium, employers' contributions -30% | 48.7 | 50.3 | 12.5 | 37.8 |
| Italy, credit for low earners | 6.9 | 9.1 | 13.3 | -4.2 |
| Poland, higher tax credit | 5.6 | 7.8 | 12.8 | -5.0 |

- When workers pay less, more of them look for jobs, which presses gross wages down. When employers pay less, wages and jobs
  both rise, so more comes back.
- In Belgium employment is 0.7% to 0.9% higher after three years when workers' contributions fall by 30%.
- The Belgian cut helps higher incomes more; the Italian and Polish ones help the lower half.

## Limits

- Results of a model, not measurements. If wages react less in reality, the employers' figure falls sharply.
- Company taxes, wealth and the way the cut is paid for are left out.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| labour tax, workers' social contributions | -30% | share of the cost that pays back | 6.4 | % of cost |  |  | BE | 3 years | model result |
| labour tax, workers' social contributions | -30% | share of the cost that pays back | 12.9 | % of cost |  |  | BE | 5 years | model result |
| labour tax, employers' social contributions | -30% | share of the cost that pays back | 48.7 | % of cost |  |  | BE | 3 years | model result |
| labour tax, employers' social contributions | -30% | share of the cost that pays back | 50.3 | % of cost |  |  | BE | 5 years | model result |
| income tax credit for people in work | new credit of 2014 | share of the cost that pays back | 9.1 | % of cost |  |  | IT | 5 years | model result |
| income tax credit for everybody | higher credit | share of the cost that pays back | 7.8 | % of cost |  |  | PL | 5 years | model result |
| labour tax, workers' social contributions | -30% | employment of low-skilled people | 0.7 | % |  |  | BE | 3 years | model result |
| labour tax, employers' social contributions | -30% | employment of low-skilled people | 1.4 | % |  |  | BE | 3 years | model result |
