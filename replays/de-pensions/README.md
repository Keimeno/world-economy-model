# How the pension forecast is tested

Written on 25 December 2026, before any result existed. Changes to this file are new entries at the end, with date and reason.

## What we do

Put the calculator back to the day a pension report of the government was published, give it only what was known then, let it forecast up to 15 years, and compare with what came. Reports of
2005 to 2025 are used, 21 starting points. The report itself is the rival: it was made on the same day by the ministry with far more data.

| Part | Reports | Used for |
| --- | --- | --- |
| Open | 2005 to 2014 | choosing between the rules listed below |
| Locked | 2015 to 2025 | scored once, at the end, with the rules already chosen |

**Known on that day:** the report with its accounts, its estimate for the running year and its assumptions; the pension regulation of that year; the law published by then; population, deaths, births and
migration up to that year (these only in today's revised figures, old editions were not kept).

## What is forecast

1. **Pension value** (West) on 1 July: next year, and 2, 5 and 10 years ahead.
2. **Covering rate:** the contribution rate at which income would have met spending in a year. Calculated from the accounts in the same way for forecast and outcome.
3. **Contribution rate** as set by law. Shown, but not a proof: a law of 2018 made 18.6% the minimum from 2019 to 2025, so "no change" cannot be beaten in the locked years.
4. **Pension level** before tax.

Laws passed after the starting day hit all forecasts alike. They are listed next to the results, not corrected.

## Rivals

- **Report:** the middle variant. Its range is the lowest and highest of its nine variants.
- **No change:** the covering rate stays; the pension value grows as on average in the ten years before.

## Rules to choose from, on the open reports only

| Question | Candidates |
| --- | --- |
| Pay growth after the running year | as in the report; as in the report for two years, then the average of the past ten years; halfway between report and past average |
| Contributors | as in the report; from our people and work blocks; the average of both |
| Points paid out | as implied by the report; from our people and pensioners blocks; the average of both |

That is 27 combinations and no more. The choice goes to the lowest average miss of pension value and covering rate together, each measured against the report. If the report's own assumptions win, we use them
and say so.

## Scores

- **Miss:** average distance from what came, by horizon.
- **Range:** 80% ranges, scored by width plus ten times the distance outside; share of ranges that held.
- Starting points next to each other share the same shocks, so uncertainty of the comparison is measured over blocks of target years, not over single cases.

## When we call the forecast good

1. **Law:** the official pension value to the cent for every regulation since 2005 with its official inputs.
2. **Money:** fed with a report's own assumptions, the calculator meets the report's own forecast: contribution rate within 0.2 points and level within 0.3 points on average over all reports.
3. **Forecast, locked part:** the average miss is smaller than the report's for the pension value and for the covering rate, and 80% ranges hold in 70 to 90% of the cases.

If 1 and 2 hold but 3 does not, we say that our forecast is no better than the government's, publish it with ranges taken from the real misses, and name what is missing.

## Additions, 25 December 2026, still before any result

Made after the parts were built and before the first replay was run. All of them make the test stricter or fill a gap.

1. **Choosing uses only outcomes up to 2015.** The reports of 2005 to 2014 also have outcomes from 2016 on, the same years the locked reports are scored on. So the choice counts only what a forecaster
   could have known at the end of 2015. The choice with all outcomes of the open reports is shown next to it.
2. **Covering rate** = rate x (spending - income other than contributions) / contributions. Contributions include those for children and for the unemployed; federal subsidies are taken as they are. The same
   formula holds for our forecast, the report and the outcome. The outcome of a year comes from the first report that prints its closed accounts.
3. **Pension value** is compared as a level in percent, and for next year also as the rise in points.
4. **Ranges,** two candidates, chosen on the open reports by the range score: from draws (pay, contributors, points per person, with errors learned from years before the report), or from the misses of the same
   method in earlier reports that were known by then.
5. **Known look-ahead that stays:** population and employees only in today's revised figures; one pay survey published in 2008 used for the reports of 2005 to 2007 (measured: hardly any effect); the settings of
   the population and work blocks were chosen on other countries or on starts up to 2000, partly with later outcomes (measured: hardly any effect). Two builders had seen German results of open years.
6. **The locked part is run once.** The script refuses a second run unless a reason is given, and every run is logged.

## The choice, 25 December 2026, after the open part and before the locked part

By the rule above the lowest score wins: **pay as in the report, contributors and points from our own blocks, ranges from draws** ([open results](results/open.md), [choice.json](choice.json)). On the reports of 2005 to
2014 with outcomes up to 2015 it misses by 0.805 of the report's miss; "no change" by 1.122. An independent reviewer calculated the scores again with a program of their own and got the same.

What we know about its weak spots before the locked run:

- **The lead is fragile.** It rests on a correction for our contributors index, which grows faster than the official one. The correction is learned only from years before each report, and in the early reports it is
  close to zero. With 0.5 points a year the lead over the report is gone. For the reports of 2015 to 2025 the learned correction is 0.1 to 0.8 points.
- **The ranges are probably too narrow.** For the pension value they held in 49% of the 55 open cases up to 2015. The report's estimate for its own year is taken as right, so the range for the next year is often a
  single number. Earlier misses gave wider ranges that nearly always held, but scored worse.

Declared besides point 5 above:

- The two trend settings of the pensioners block were chosen on German starts of 2005 to 2014 with outcomes up to 2024. They reach into the locked years.
- Bills already passed by the cabinet count for us whenever the report counts them, although the text above says "the law published by then".
- The correction for the contributors index was not among the candidates of the first text.

The locked run stores every forecast. From the same run we also work out how often ranges from earlier misses would have held. For the pass mark only the chosen ranges count. If they fail, the published prediction uses
ranges from the real misses of all reports, as written above.
