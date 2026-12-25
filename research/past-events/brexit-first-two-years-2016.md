---
id: brexit-first-two-years-2016
title: After the 2016 vote to leave the EU the pound fell as the UK Treasury forecast, but the recession and the job losses did not come
topic: past-events
questions: [accuracy, parties]
level: [country]
places: [GB]
kind: backtest
result: The Treasury predicted GDP 3.6% lower and 520,000 more unemployed within two years; a later comparison with similar countries puts the GDP loss at 1.7% to 2.4% by the end of 2018, while unemployment fell by about 216,000.
meaning: Keep exchange rate, prices, output and jobs as separate channels with their own error, and never let an assumed jump in uncertainty decide the jobs forecast on its own.
trust: B
trust_why: Forecast read in the original; outcome from a comparison-country study, an audit office report and official statistics that point the same way.
read: part
source: HM Treasury, HM Treasury analysis - the immediate economic impact of leaving the EU, Cm 9292
year: 2016
url: https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/524924/hm_treasury_analysis_the_immediate_economic_impact_of_leaving_the_eu_print.pdf
checked: 2026-12-25
tags: [brexit, recession, unemployment, exchange-rate, uncertainty]
---

## What they did

A month before the vote the Treasury added up three effects of a Leave result: firms acting early on worse long-run
trade, a jump in uncertainty (size taken from past recessions with a statistical model), and falling asset prices. It
fed them into the NiGEM world model with interest rates held fixed and compared the result with a Remain vote. It
published a "shock" and a "severe shock" case.

For the outcome we used Born, Müller, Schularick and Sedláček (2019, [online appendix](https://ora.ox.ac.uk/objects/uuid:c4d1f01a-c917-44c0-976a-f742a98ec6fe/files/mca182d960d5e0432ed3083a88e649743)),
who build a stand-in UK from other OECD countries; the [National Audit Office review of 2017](https://www.nao.org.uk/wp-content/uploads/2022/08/HM-Treasurys-economic-analysis-in-the-lead-up-to-the-referendum-on-European-Union.pdf);
[Breinlich and others on prices](https://cep.lse.ac.uk/pubs/download/brexit11.pdf); and Full Fact on
[jobs](https://fullfact.org/economy/whats-happened-employment-vote-leave-eu/) and [growth](https://fullfact.org/economy/how-accurate-have-brexit-forecasts-been-referendum/).

## What they found

- The pound did what was forecast: 12% weaker predicted, 13% weaker a year later (audit office).
- Prices came close: 2.3 percentage points more inflation predicted, 1.7 measured for the first year.
- Output fell behind similar countries, but slowly and by roughly half to two thirds of the forecast. There was no
  recession ([ten-year review by AJ Bell](https://www.ajbell.co.uk/group/news/10-years-how-accurate-were-treasurys-worst-case-scenarios-brexit)).
- Jobs went the other way. Unemployment was about 5% at the vote and about 4% in early 2018.
- Ordinary forecasts made after the vote did better: the budget office expected 5.3% growth over 2015-2018 in November
  2016, and 4.9% came. Before the vote it had expected 6.4%.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| UK Leave vote, first two years | UK Treasury, shock case | 2016-05 | -3.6 | -2.4 to -1.7 | % GDP against remaining, two years after the vote (outcome: end of 2018) | right sign, 1.5 to 2 times too large |
| UK Leave vote, first two years | UK Treasury, severe case | 2016-05 | -6.0 | -2.4 to -1.7 | % GDP against remaining, two years after the vote (outcome: end of 2018) | far too large |
| UK Leave vote, first two years | UK Treasury, shock case | 2016-05 | 520000 | -216000 | change in unemployed people (outcome: April-June 2016 to January-March 2018, not against a comparison group) | wrong direction |
| UK Leave vote, first two years | UK Treasury, shock case | 2016-05 | 1.6 | -1 | percentage points, unemployment rate (outcome: April-June 2016 to January-March 2018, raw and rounded change) | wrong direction |
| UK Leave vote, first two years | UK Treasury, shock case | 2016-05 | 2.3 | 1.7 | percentage points of extra consumer price inflation after one year | close, slightly high |
| UK Leave vote, first two years | UK Treasury, shock case | 2016-05 | -12 | -13 | % change in the pound after one year | right |
| UK Leave vote, first two years | Office for Budget Responsibility | 2016-11 | 5.3 | 4.9 | % total GDP growth 2015-2018 | close; made after the vote |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GDP loss from the Leave vote by the end of 2018 | -2.4 | % of GDP | -2.4 | -1.7 | GB | 2016-2018 | stand-in UK from OECD countries; -1.7 with a narrower set of countries |
| other short-term forecasts of the loss, free-trade deal case | -3.1 | % of GDP by 2020 | -3.3 | -2.1 | GB | 2016-2020 | PwC -3.1, OECD -3.3, NIESR -2.1 as listed by the audit office |

## Limits

The Treasury said this was a scenario and not a forecast. Two of its assumptions failed at once: the exit notice was
sent nine months later, not the next day, and the Bank of England cut its rate from 0.5% to 0.25%, added 60 billion pounds
of bond buying and up to 100 billion pounds of cheap bank funding, while the model held policy still.

**As an exam question:** good for the pound, prices and output, because the date is sharp and several institutes
published numbers. Unemployment is only a raw change. **To replay it:** quarterly national accounts, exchange rates and
unemployment as published in spring 2016, all public.
