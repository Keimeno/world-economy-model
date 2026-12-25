---
id: middle-of-many-models-beats-each-one
title: The plain middle value of many COVID-19 forecasts was more reliable than any single model
topic: other-fields
questions: [accuracy, build]
level: [region, country]
places: [US]
kind: backtest
result: Over 79 weeks the combined forecast of deaths had 39% less error than the rule "next week as this week", and it was the only one of 28 forecasts that was in the better half more than three quarters of the time.
meaning: Calculate each effect in several different ways side by side, show the middle value and the spread, give weights only to methods with a long record, and always print the "nothing changes" line next to it.
trust: A
trust_why: More than 90 groups sent their forecasts in advance and were scored by fixed rules; the flu and scenario hubs found the same pattern.
read: part
source: Cramer and others, Evaluation of individual and ensemble probabilistic forecasts of COVID-19 mortality in the United States, PNAS 119
year: 2022
url: https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9169655/fullTextXML
checked: 2026-12-25
tags: [epidemics, forecast-hub, median, baseline, calibration]
---

## What they did

Every week from April 2020 to October 2021 teams sent forecasts with ranges for COVID-19 deaths in US states to one public
store, in one format. 28 of them were complete enough to compare, one of which was the combination: for each point of the
range, the middle value (median) of all teams.

## What they found

- The combination had 0.61 of the error of the simple rule. 18 of 28 beat that rule; ten, the rule included, did not.
- It was rarely the very best. Its strength was never being very wrong.
- Its 95% range held the truth 90% of the time. Most single models claimed too much certainty, three of them by far.
- More complicated combinations gave small gains and less stable results, so the plain median stayed.
- Errors four weeks ahead were 76% larger than one week ahead, and 20 weeks ahead three to five times larger.

## Limits

The combination was too low when deaths rose and too high when they fell, so it missed the turns, which matter most.

Cases were harder than deaths. In three waves the 95% ranges held the truth less than half of the time, and the US health
agency stopped publishing case forecasts in December 2021
([Lopez and others, 2024](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11098513/fullTextXML)). Taking a forecast
down when it stops working is worth copying too.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| error of the combined forecast against the simple rule | 0.61 | ratio |  |  | US | 2020-04 to 2021-10 | range score (WIS), below 1 is better |
| miss of the middle value against the simple rule | 0.66 | ratio |  |  | US | 2020-04 to 2021-10 |  |
| truth inside the 95% range, combined forecast | 90 | % |  |  | US | 2020-04 to 2021-10 | 53% inside the 50% range |
| forecasts better than the simple rule | 18 | of 28 |  |  | US | 2020-04 to 2021-10 |  |
| extra error four weeks ahead against one week ahead | 76 | % |  |  | US | 2020-04 to 2021-10 | all 50 states |
