---
id: bolhuis-2018-programmes-predict-agreements
title: Scored Dutch programmes predict the coalition agreement well, except on business and household taxes
topic: party-platforms
questions: [parties, accuracy, build]
level: [country, household]
places: [NL]
kind: backtest
result: Over nine government formations (1986-2017) the seat-weighted average of the partners' scored programmes correlates above 0.8 with the agreement on total spending, taxes, balance, growth and jobs, but agreements leave household taxes 0.52% of GDP higher than promised.
meaning: For coalition countries, feed in the seat-weighted average of the partners' programmes, add these average shifts as a correction, and use wide ranges for business tax, wealth tax, education and benefits.
trust: B
trust_why: One careful doctoral thesis on complete official data, but only nine formations in one country.
read: part
source: Bolhuis, Van woord tot akkoord (From words to agreement), PhD thesis, Leiden University; English summary and chapter 10 read
year: 2018
url: https://hdl.handle.net/1887/66127
checked: 2026-12-25
tags: [coalition, manifesto-scoring, taxes, promises, fiscal]
---

## What they did

CPB scores programmes before a Dutch election and the coalition agreement after it, with the same method. The thesis
compares the two for 32 budget, tax, economy and purchasing-power variables over nine formations. The forecast it tests is
simple: the average of the coalition partners' programmes, weighted by seats.

## What they found

- **The direction is predictable.** Most correlations are far above 0.6: total spending 0.95, purchasing power of all
  households 0.93, total taxes 0.87. Budget balance and unemployment are above 0.9, growth above 0.8.
- **Weak spots.** Education 0.42, purchasing power of low incomes 0.48, taxes on wealth and profits 0.30, purchasing power
  of people on benefits 0.02, business taxes -0.43 (the wrong sign).
- **Steady shifts, whichever parties governed.** Agreements spend more, tax households more, tax business less and leave
  people on benefits better off than the partners' own programmes.
- **News beats promises.** If the budget outlook changes during the talks, parties change their plans with it
  (correlation 0.89). News about growth or unemployment has no such effect.
- Scoring did not make parties more alike, and there is no sign that it wins votes or shortens the talks.

CPB's own count for the 2017 agreement fits: 87 of its measures had been in a scored programme and 29 had not (25 more
came from summer budget decisions). Of 86 measures that could be compared, 49 were smaller in the agreement than in the
programme, 22 the same and 15 larger ([CPB annex, 2018](https://www.cpb.nl/sites/default/files/omnidownload/Aantal-maatregelen-Kik-in-regeerakkoord.pdf)).

## Limits

Nine cases. It stops at the agreement and does not follow what was later carried out. Only parties that took part in the
scoring can be compared. A big change in the forecast between election and agreement breaks the rule, as the author says.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| correlation programme average and agreement: total public spending | 0.95 | correlation |  |  | NL | 1986-2017 |  |
| correlation programme average and agreement: total taxes | 0.87 | correlation |  |  | NL | 1986-2017 |  |
| correlation programme average and agreement: purchasing power of all households | 0.93 | correlation |  |  | NL | 1998-2017 |  |
| correlation programme average and agreement: education spending | 0.42 | correlation |  |  | NL | 1986-2017 |  |
| correlation programme average and agreement: taxes on wealth and profits | 0.3 | correlation |  |  | NL | 1986-2017 |  |
| correlation programme average and agreement: taxes on business | -0.43 | correlation |  |  | NL | 2002-2017 |  |
| agreement minus programme average: total public spending | 0.39 | % of GDP |  |  | NL | 1986-2017 | average |
| agreement minus programme average: social security | 0.19 | % of GDP |  |  | NL | 1986-2017 | average |
| agreement minus programme average: education | -0.08 | % of GDP |  |  | NL | 1986-2017 | average |
| agreement minus programme average: total taxes | 0.38 | % of GDP |  |  | NL | 1986-2017 | average |
| agreement minus programme average: taxes on households | 0.52 | % of GDP |  |  | NL | 2002-2017 | average |
| agreement minus programme average: taxes on business | -0.22 | % of GDP |  |  | NL | 2006-2017 | average |
| agreement minus programme average: budget balance | -0.07 | % of GDP |  |  | NL | 1986-2017 | average |
| agreement minus programme average: purchasing power, people on benefits | 0.37 | % of net income |  |  | NL | 1998-2017 | average |
| agreement minus programme average: purchasing power, high incomes | -0.17 | % of net income |  |  | NL | 1998-2017 | average |
| agreement measures already in a scored programme | 87 | measures |  |  | NL | 2017 | CPB annex 2018; 29 were new and 25 came from summer budget decisions |
| agreement measures smaller than in the programme | 49 | of 86 measures |  |  | NL | 2017 | CPB annex 2018 |
