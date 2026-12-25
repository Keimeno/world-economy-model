---
id: ltgm
title: A six-number growth model got Korea right for 17 years and very wrong over 34 and 44 years
topic: macro-models
questions: [ai, accuracy, build]
level: [country]
places: [KR]
kind: model
result: Started in 1990 the World Bank's long-term growth model tracked Korea's income per person closely until 2007, then ended about 22% too high in 2014; started in 1980 and 1970 it ended about 43% and 65% too low.
meaning: Use a model this simple for 10 to 30 year questions such as AI and growth, but always show how far a constant-trend path has missed before, and let users move the few inputs that drive it.
trust: B
trust_why: One country, but an honest replay from three start dates with the errors shown and explained.
read: part
source: Jeong, Korea's Growth Experience and Long-Term Growth Model, World Bank Policy Research Working Paper 8240
year: 2017
url: https://documents1.worldbank.org/curated/en/721471510252769303/pdf/WPS8240.pdf
checked: 2026-12-25
tags: [long-run-growth, productivity, world-bank, spreadsheet, korea]
scope: any one country at a time
detail: yearly; one good; capital, workers, schooling and productivity; six inputs (investment rate, share of working age, share working, population growth, growth of schooling, growth of productivity)
open: yes (spreadsheet tool with published equations)
language: Excel
licence: the World Bank's book on it is CC BY 3.0 IGO; terms of the spreadsheet itself not checked
tested: replayed for Korea from 1970, 1980 and 1990 with only earlier data; good in calm periods, poor when investment and the share of people working are moving
---

## What they did

The author acted as if he stood in 1970, 1980 and 1990. He set growth rates to the average of the ten years before and
the investment rate and work shares to the average of the five years before, kept all six numbers fixed, and compared
income per person with what happened up to 2014. He then let some inputs move as they did in reality.

## What they found

- With the true path of just the investment rate and the number of people working, and growth of schooling and
  productivity fixed at their true averages, the model follows Korea closely for the whole period.
- So the arithmetic is fine and the inputs are the problem. That is good news for scenarios ("what if productivity grows
  1 point faster because of AI") and bad news for forecasts.
- Growth of productivity added 1.9% a year, schooling 1.5%, capital 1.3% and more people working about 1% a year in
  1960-2014.

## Limits

One unusual country. No prices, jobs, trade or budget: it cannot answer a party-programme question. The end values are
read off a chart.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Korea, income per person in 2014, started 1990 | LTGM, replayed later | data to 1990 | 42000 | 34300 | 2011 US dollars | about 22% too high after 24 years, close until 2007 |
| Korea, income per person in 2014, started 1980 | LTGM, replayed later | data to 1980 | 19700 | 34300 | 2011 US dollars | about 43% too low after 34 years |
| Korea, income per person in 2014, started 1970 | LTGM, replayed later | data to 1970 | 12000 | 34300 | 2011 US dollars | about 65% too low after 44 years |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| growth from productivity | 1.9 | % a year |  |  | KR | 1960-2014 | part of the growth of income per person |
| growth from schooling | 1.5 | % a year |  |  | KR | 1960-2014 |  |
| growth from more capital per worker | 1.3 | % a year |  |  | KR | 1960-2014 |  |
