---
id: boe-open-evaluation-toolkit
title: The Bank of England now publishes an open toolkit that judges forecasts against the data as it was known at the time
topic: forecast-record
questions: [accuracy, build]
level: [country]
places: [GB]
kind: tool
result: The free Python package (MIT licence) tests accuracy, lean, use of information and ranges, and with it the Bank finds that two and three years ahead its own growth and inflation forecasts are no better than a simple statistical rule (error ratio 1.0).
meaning: Build our backtests on this package or copy its design - every forecast stored with its date, rivals rebuilt with the data of that day, outcomes read at a fixed delay, and a simple rule always in the race.
trust: B
trust_why: Method and code are open and use standard tests, but the Bank is judging its own forecasts.
read: part
source: Abiry and others, Learning from forecast errors, Bank of England Macro Technical Paper No. 6, with the Forecast Evaluation Report of January 2026
year: 2026
url: https://www.bankofengland.co.uk/-/media/boe/files/macro-technical-paper/2026/learning-from-forecast-errors-the-banks-enhanced-approach-to-forecast-evaluation.pdf
checked: 2026-12-25
tags: [toolkit, python, open source, data vintages, scoring, crps, calibration, benchmark, bank of england, inflation, growth, wages, unemployment]
---

## What they did

After the Bernanke review the Bank rebuilt how it checks its forecasts and released the code
(https://github.com/bank-of-england/forecast_evaluation). The database holds about two million records of forecasts and
outcomes by publication date. Four rivals are rebuilt for every date with only the data of that date: a simple rule
based on the series' own past, a no-change rule, a statistical model of 20 series, and the Bank's own theory-based model
without human adjustment.

## What they found

How they score, which we can copy:

- One table for forecasts (target date, publication date, variable, source, horizon, value) and one for outcomes with
  their own publication dates.
- Outcomes are read 13 quarters after the period, when the big yearly revisions are in. They also show what changes if
  the first published figure is used: growth and job forecasts then look better.
- Four questions: how far off (RMSE, the typical miss with big ones counting more, and its ratio to each rival), does it lean one way, could the miss have
  been foreseen from the forecast itself or from its last revision, and does one forecast (say growth) predict misses in
  another (say inflation), which points to a wrong link in the model.
- For ranges the package offers a check that outcomes fall inside as often as promised (calibration) and the CRPS (one
  score for a whole range, lower is better; it rewards ranges that are both narrow and right).
- They split a miss into wrong outside assumptions and wrong modelling by running the model again with the true energy
  prices and interest rates. About half of the inflation miss in the late 2021 forecasts came from energy prices after
  the invasion of Ukraine.

What it shows for 2015 to 2025 (Forecast Evaluation Report,
https://www.bankofengland.co.uk/paper/2026/forecast-evaluation-report-january-2026): for growth and inflation up to the
current quarter the models' errors are about three times the Bank's or more. A year ahead the simple rule's error is 20
to 30% larger, and after two and three years there is no difference left. For unemployment the simple rule is better up
to a year ahead. Wages and prices were forecast far too low after 2022.

## Limits

Only about 40 quarters, with the pandemic in the middle. The more telling checks (rerunning the model with true inputs)
are described but not in the package. The rule behind range scores - make ranges as narrow as possible while keeping
them honest - comes from Gneiting, Balabdaoui and Raftery (2007,
https://sites.stat.washington.edu/people/raftery/Research/PDF/Gneiting2007jrssb.pdf). They show four made-up forecasters
whose 90% ranges all hold about 90% of the time, although only one makes full use of the information available. The CRPS
tells them apart (0.56 for the best, 0.61 to 0.78 for the others). So checking how often a range holds is not enough.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| inflation forecast error (RMSE), one year ahead | 2.4 | points |  |  | GB | 2015-2025 | Bank of England; 0.6 in 2015-2019, 3.7 in 2022-2025 |
| inflation forecast error (RMSE), two years ahead | 3.3 | points |  |  | GB | 2015-2025 | Bank of England; 0.6 in 2015-2019, 4.9 in 2022-2025 |
| inflation forecast error (RMSE), three years ahead | 3.4 | points |  |  | GB | 2015-2025 | Bank of England; 0.5 in 2015-2019, 4.8 in 2022-2025 |
| growth forecast error (RMSE), one year ahead | 0.5 | points |  |  | GB | 2015-2019 | Bank of England; 1.5 in 2022-2025 |
| growth forecast error (RMSE), three years ahead | 0.8 | points |  |  | GB | 2015-2019 | Bank of England; 2.7 in 2022-2025 |
| wage growth forecast error (RMSE), one year ahead | 2.3 | points |  |  | GB | 2015-2025 | Bank of England; 0.9 in 2015-2019, 3.1 in 2022-2025 |
| unemployment forecast error (RMSE), one year ahead | 0.9 | points |  |  | GB | 2015-2025 | Bank of England |
| unemployment forecast error (RMSE), three years ahead | 0.8 | points |  |  | GB | 2015-2025 | Bank of England; 1.1 in 2015-2019 |
| error of a simple rule relative to the Bank, inflation, one year ahead | 1.2 | ratio |  |  | GB | 2015-2025 | above 1 means the Bank was better |
| error of a simple rule relative to the Bank, inflation, two years ahead | 1.0 | ratio |  |  | GB | 2015-2025 | same three years ahead |
| error of a simple rule relative to the Bank, growth, current quarter | 3.2 | ratio |  |  | GB | 2015-2025 | knowing the present is where the skill is |
| error of a simple rule relative to the Bank, growth, one year ahead | 1.3 | ratio |  |  | GB | 2015-2025 |  |
| error of a simple rule relative to the Bank, growth, two years ahead | 1.0 | ratio |  |  | GB | 2015-2025 | same three years ahead |
| error of a simple rule relative to the Bank, unemployment, one year ahead | 0.8 | ratio |  |  | GB | 2015-2025 | 1.2 two years ahead |
