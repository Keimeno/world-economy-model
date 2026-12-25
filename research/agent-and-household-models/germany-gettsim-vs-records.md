---
id: germany-gettsim-vs-records
title: An open German tax-benefit model hits real benefit payments within 2% on average, but turns away 9% of real recipients
topic: agent-and-household-models
questions: [accuracy, parties, build]
level: [household, person]
places: [DE]
kind: model
result: On 731,000 monthly records of 2017 GETTSIM gives an average basic income support of 873 euros against 891 paid, but finds no claim at all in 9.3% of the cases that were paid.
meaning: Rules can be coded from the law almost exactly; put the effort into places where several benefits overlap, and test each country's rules against published average payments.
trust: B
trust_why: Peer-reviewed test by the research institute of the employment agency against real payment records, which removes survey errors; one benefit in one country.
read: part
source: Bruckmeier, Evaluating the results of a social benefit simulation using individual administrative data on benefit receipt, International Journal of Microsimulation 19(1), 60-78
year: 2026
url: https://microsimulation.pub/articles/00335
checked: 2026-12-25
tags: [microsimulation, germany, benefits, gettsim, records]
scope: German income tax, social contributions and benefits
detail: Single persons and households, by month
open: yes
language: Python
licence: unknown
tested: Against payment records of 2017 and 2018, average basic income support 2% too low, median gap about 1 euro in the variants studied, 9.3% of real recipients judged not entitled
---

## What they did

GETTSIM is an open Python model of German taxes and benefits written by several research institutes. The author took a 2%
sample of official records on basic income support (Arbeitslosengeld II) for people aged 25 to 64 and let the model calculate
what each household should have received from the same facts the office had.

## What they found

- Average payment 873 euros in the released version against 891 in the records; the middle value 794 against 796.
- When accepted rent is counted in full, the middle gap is 1 euro, and most gaps are below 20 euros.
- 9.3% of paid cases get nothing in the model. Nearly three quarters of these are sent to housing benefit plus child
  supplement instead, because the two systems exclude each other. A stricter order of claims cuts the share to 2.9%.
- Larger families, people with some earnings and recent refugees fit worst.

## Limits

- The records contain only people who were paid. The test cannot show whether the model also pays people who got nothing.
- Good data are part of the result. On a survey, where rent and earnings are known roughly, the same rules will miss by more.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| German basic income support, average payment 2017 | GETTSIM 0.7.0 on office records | 2026-04, for 2017 | 873 | 891 | euros a month | 2% too low |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Paid cases that the model judges not entitled | 9.34 | % |  |  | DE | 2017 | released version |
| Paid cases that the model judges not entitled, stricter order of claims | 2.88 | % |  |  | DE | 2017 | variant not yet released |
| Middle gap between payment and model | 1 | euros a month |  |  | DE | 2017 | variant with full rent |
