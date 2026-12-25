# How good forecasts have been

For growth, prices and interest rates, forecasts are useful for this year, weak for next year, and as single numbers
close to worthless beyond two years. That holds for every institution we looked at. It sets the bar for our engine: it
does not have to be exact, it has to beat simple rules and be honest about its ranges.

## What it adds up to

A normal miss (RMSE: the typical size of a miss, with big misses counting more) looks like this:

| What | Next year | Three to five years ahead | From |
| --- | --- | --- | --- |
| Growth | 1.4 to 2.1 points | 2.0 to 2.3 points | [US](fed-error-ranges.md), [EU](eu-commission-errors-by-country.md) |
| Inflation | 0.7 to 1.5 points in normal years, 3 to 5 in 2021 to 2023 | 1.1 to 1.7 points | [US](fed-error-ranges.md), [EU](eu-commission-errors-by-country.md), [central banks](central-banks-missed-inflation-surge.md) |
| Unemployment | 0.9 to 1.3 points | 0.8 (UK) to 2.0 points (US) | [US](fed-error-ranges.md), [UK](boe-open-evaluation-toolkit.md) |
| Short-term interest rates | 1.3 to 2.0 points | 2.3 to 2.8 points | [US](fed-error-ranges.md) |
| Budget balance | 1.3% of GDP | 3.5% of GDP | [EU](eu-commission-errors-by-country.md), [Germany](germany-2021-2024-too-optimistic.md) |
| Public debt | | 10% of GDP too low on average | [174 countries](public-debt-underestimated.md) |
| Oil price | | 45% on average over all horizons | [US](energy-projections-and-oil.md) |

- **Who forecasts hardly matters.** IMF, OECD, Commission, central banks and the private average miss by
  [nearly the same amount](international-forecasters-compared.md), and mostly
  [at the same time](central-banks-missed-inflation-surge.md).
- **The skill is in knowing the present.** The Bank of England is three times as good as its models for the current
  quarter and [no better than a simple rule after two years](boe-open-evaluation-toolkit.md). Even the present is unsure:
  first growth figures [change by 1 to 1.7 points](first-figures-get-revised.md).
- **The big misses are shared.** In normal years growth forecasts are right on average, in recession years
  [4 to 7 points too high](recessions-missed.md).
- **Much of the error comes from outside.** With the right oil price, interest rates and world growth, ECB inflation
  errors two years ahead [would be 40% smaller](ecb-inflation-errors-and-assumptions.md).
- **Some long-run things can be forecast, others cannot.** [Population](population-projections-hold-up.md) holds up.
  [Growth](long-run-growth-too-optimistic.md), [debt](public-debt-underestimated.md) and
  [technology](energy-projections-and-oil.md) lean one way for decades. For
  [exchange rates](exchange-rates-no-better-than-today.md) and [share prices](share-prices-m6-contest.md) nothing reliably
  beats "no change" or equal odds.
- **Jobs by occupation are no easier.** Ten-year US projections were only 7% closer than assuming
  [that the job mix stays the same](job-projections-by-occupation.md), and got the direction right for 86% of groups.
- **Averages help, experts are too sure.** [Plain averages](simple-average-of-forecasts.md) are hard to beat, and ranges
  that experts choose themselves are [far too narrow](us-pension-projections-overconfident.md).
- **New methods change little.** AI models for time series gain [less than 5%](ai-time-series-models-vs-simple-rule.md) on
  a simple rule, [betting markets](prediction-markets-kalshi.md) equal the professionals for the coming months, and star
  forecasters [underrated AI progress](superforecasters-and-experts-near-term.md) even more than the experts did.

## Where sources disagree

- **Do official forecasts beat a simple rule for next year?** Germany 1967 to 2010: yes, by 30 to 50%. Bank of England 2015
  to 2025: yes, the rule is 20 to 30% worse. European Commission 2000 to 2017: not clearly. Germany 2021 to 2024: no, the
  rule won in spring. It depends on the rule (last year's value, long-run average, or a model of the series' own past),
  the years, and how strict the test is. For growth and inflation nobody here shows a gain after two years.
- **IMF or OECD?** The Commission's study puts the OECD slightly ahead for EU countries, the 2026 comparison puts the IMF
  ahead in three quarters of all economies. The gaps are small and depend on who publishes later.
- **Are forecasts too optimistic?** For one year, only through recessions, says the IMF's evaluation office. The 2026
  comparison finds a lean in a minority of economies, almost always optimistic. For five years and more, and for poorer
  countries, the lean is clear.
- **Do forecasters react too much or too little to news?** The big organisations too much, the private average too little,
  the Commission too cautiously over the cycle, and everyone too slowly before a recession.
- **Can weights beat a plain average?** In the ECB's survey yes for inflation, no for growth and unemployment.
- **Does machine learning win?** Clearly with thousands of similar series (22% in the M5 contest), hardly for one country's
  economy.

## What we should do

1. Show ranges, never one line, and take their width from past errors by country and horizon (tables in these notes). A
   narrower range needs proof from our own backtests.
2. Run three rivals in every backtest: last year's value or the long-run average, a simple rule from the series' own past,
   and an official or private forecast from the same month. For jobs, add "the job mix stays the same". Show the plain
   average of all as well.
3. Use the data edition of the day, score against figures from one to three years later, and copy the design of the
   Bank of England's open package (MIT licence).
4. Keep outside assumptions apart and score twice: with the assumptions of the day, and with what really happened. The
   second score tells us how good the engine itself is.
5. Score 2008 to 2009 and 2020 to 2023 on their own. Give the chance of a recession its own path.
6. Judge ranges by two things: how often they hold, and the CRPS (one score for a whole range, lower is better).
7. For long runs pull growth towards the world average, make the debt range lopsided upwards, fix the people already born,
   and vary births, migration and the speed of technology.
8. Report the difference a policy makes, not only the level. The misses above are misses of levels. Two runs that differ
   only in the policy share most of that error. This is our reasoning, not a finding of these notes: how well effects of
   policies were predicted is in the topic [past-events](../past-events/_summary.md).

## What is missing

- **House prices:** we found no open evaluation with error sizes. New Zealand's central bank has one, but its site refuses
  automated reading.
- **Ten-year budget outlooks:** the US Congressional Budget Office publishes its record, but its site refuses automated
  reading. We have US pensions and German four-year plans instead.
- **Read only in part or through others:** the IMF paper on recessions (abstract), the IMF's own check of 2004 to 2017
  (abstract, no note), the OECD's review of its crisis forecasts (not opened, OECD covered through comparisons), and the UK
  budget office's average errors since 2010.
- **Germany:** the Bundesbank's own record only as charts from 2010, and nothing on the Council of Economic Experts after
  2010.
- **Fine detail:** nothing here on regions and districts, and job projections by occupation for the US only.
