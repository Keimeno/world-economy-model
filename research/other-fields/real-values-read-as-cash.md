---
id: real-values-read-as-cash
title: A British rail award had to be cancelled after a chain of errors, one of them reading inflation-adjusted results as cash
topic: other-fields
questions: [build]
level: [sector, country]
places: [GB]
kind: review
result: The guarantee asked of bidders was too small by nearly 50% because results in 2010 prices were taken for cash; a second mix-up, 1.4 instead of 1.8 for how strongly income follows GDP, would in some cases have raised it to two or three times the amount.
meaning: Give every number in the engine a unit, a price year and a currency that the code checks, and have somebody outside the team test it before anyone relies on it.
trust: A
trust_why: Inquiry ordered by the ministry about its own failure, with access to staff and files and an outside check of the model by accountants.
read: part
source: Laidlaw, Report of the Laidlaw inquiry - inquiry into the lessons learned for the Department for Transport from the InterCity West Coast competition, HC 809
year: 2012
url: https://assets.publishing.service.gov.uk/media/5a797b32ed915d0422068ce9/report-of-the-laidlaw-inquiry.pdf
checked: 2026-12-25
tags: [failure, units, inflation, quality-control, government-models, railways]
---

## What they did

In October 2012 the government cancelled the award of the West Coast rail line. The inquiry asked how the ministry had
worked out the money each bidder had to put aside in case the economy did badly.

## What they found

- The sum came from a model with 500 paths for GDP. Inputs were cash, results came out in 2010 prices, and nobody turned
  them back. Officials read them as cash.
- Bidders were told one figure for the link between GDP and passengers (1.8), the model used another (1.4). With 1.8 the
  risk of failure was about 30% and not the 4.4% aimed for.
- The model had been built for another purpose, and it was not shown to the bidders. The ministry knew that this was
  risky.
- There was no record of any proper outside check.

## Limits

Models were one cause among several; hurried and undocumented decisions did as much harm.

Ten years later the National Audit Office looked again
([2022](https://nao.org.uk/wp-content/uploads/2022/01/Financial-modelling-in-government-Summary.pdf)): 962 important models,
no public information on 45 of 75 sampled, errors of 800 and 45 million pounds found in two models of one ministry, and
results mostly given as one best estimate without a range.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| guarantee too small because of prices read as cash | -50 | % |  |  | GB | 2012 | nearly |
| risk of failure aimed for | 4.4 | % |  |  | GB | 2012 |  |
| risk of failure with the link told to bidders | 30 | % |  |  | GB | 2012 | about, outside check |
