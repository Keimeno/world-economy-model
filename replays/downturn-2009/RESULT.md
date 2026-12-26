# From a downturn to German pensions: result

Of 26 December 2026. Rules, with two additions: [RULES.md](RULES.md). Tables: `node replays/downturn-2009/replay.ts`.

**Not passed** by the letter of the rules. Three of the four comparisons hold, the fourth fails clearly.

- **Pension value:** closer with the downturn on both days. The average miss falls from 1.23% to 0.74% in January and from 1.25% to 0.65% in April.
- **Covering rate:** a little closer with the forecast of January (0.04 instead of 0.06 points), but **far off with those of April: 0.79 instead of 0.10 points**.

## What decides

Average miss over 2009 to 2012.

| Day | Average miss | No downturn | Downturn | Closer |
| --- | --- | --- | --- | --- |
| 2009-01-31 | pension value, % | 1.234 | 0.739 | yes |
| 2009-01-31 | covering rate, points | 0.064 | 0.038 | yes |
| 2009-04-30 | pension value, % | 1.252 | 0.652 | yes |
| 2009-04-30 | covering rate, points | 0.102 | 0.792 | no |

## The four years

What came, then our forecasts; in brackets the miss, in % of the pension value and in points of the covering rate.

**Pension value in the West on 1 July, euros a month per point**

| Day | Path | 2009 | 2010 | 2011 | 2012 |
| --- | --- | --- | --- | --- | --- |
|  | came | 27.20 | 27.20 | 27.47 | 28.07 |
| 2009-01-31 | no downturn | 27.34 (+0.51) | 27.82 (+2.28) | 27.98 (+1.86) | 28.15 (+0.29) |
| 2009-01-31 | downturn as expected then | 27.34 (+0.51) | 27.52 (+1.18) | 27.68 (+0.76) | 27.93 (-0.50) |
| 2009-04-30 | no downturn | 27.34 (+0.51) | 27.82 (+2.28) | 27.98 (+1.86) | 28.17 (+0.36) |
| 2009-04-30 | downturn as expected then | 27.34 (+0.51) | 27.34 (+0.51) | 27.34 (-0.47) | 27.76 (-1.10) |

**Covering rate, % of pay**

| Day | Path | 2009 | 2010 | 2011 | 2012 |
| --- | --- | --- | --- | --- | --- |
|  | came | 19.88 | 19.68 | 19.40 | 19.08 |
| 2009-01-31 | no downturn | 19.67 (-0.20) | 19.66 (-0.02) | 19.39 (-0.01) | 19.10 (+0.02) |
| 2009-01-31 | downturn as expected then | 19.90 (+0.03) | 19.76 (+0.08) | 19.42 (+0.02) | 19.11 (+0.03) |
| 2009-04-30 | no downturn | 19.64 (-0.24) | 19.59 (-0.09) | 19.34 (-0.06) | 19.06 (-0.02) |
| 2009-04-30 | downturn as expected then | 20.24 (+0.37) | 20.63 (+0.95) | 20.30 (+0.89) | 20.04 (+0.96) |

**Contribution rate, %.** Shown, not counted.

| Day | Path | 2009 | 2010 | 2011 | 2012 |
| --- | --- | --- | --- | --- | --- |
|  | came | 19.9 | 19.9 | 19.9 | 19.6 |
| 2009-01-31 | no downturn | 19.9 | 19.9 | 19.9 | 19.2 |
| 2009-01-31 | downturn as expected then | 19.9 | 19.9 | 19.9 | 19.5 |
| 2009-04-30 | no downturn | 19.9 | 19.9 | 19.8 | 19.1 |
| 2009-04-30 | downturn as expected then | 19.9 | 19.9 | 19.9 | 20.0 |

## What went in

Averages of the forecasts published by the day. "Report": none was published for that year, so growth is that of the pension report of 2008.

| Day | Year | Pay per employee | Employees | Unemployed, thousand more |
| --- | --- | --- | --- | --- |
| 2009-01-31 | 2009 | +2.00% | -0.80% | 250 |
| 2009-01-31 | 2010 | report | report | report |
| 2009-04-30 | 2009 | +0.23% | -1.17% | 383 |
| 2009-04-30 | 2010 | +1.00% | -2.86% | 935 |

## Why April fails

The table shows growth since 2008 in percent: as the report expected, with the downturn, and as it came. Contributors include the unemployed. This is an explanation made after the result.

| Day | Year | Pay: report | downturn | came | Contributors: report | downturn | came |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2009-01-31 | 2009 | +2.8 | +2.0 | -0.6 | -0.3 | -0.7 | +0.8 |
| 2009-01-31 | 2010 | +5.2 | +4.3 | +1.6 | -0.3 | -0.7 | +1.4 |
| 2009-01-31 | 2011 | +7.6 | +6.7 | +5.4 | -0.2 | -0.6 | +3.1 |
| 2009-01-31 | 2012 | +10.1 | +9.2 | +8.7 | -0.1 | -0.5 | +4.5 |
| 2009-04-30 | 2009 | +2.8 | +0.2 | -0.6 | -0.3 | -0.9 | +0.8 |
| 2009-04-30 | 2010 | +5.2 | +1.2 | +1.6 | -0.3 | -2.8 | +1.4 |
| 2009-04-30 | 2011 | +7.6 | +3.6 | +5.4 | -0.2 | -2.6 | +3.1 |
| 2009-04-30 | 2012 | +10.1 | +5.9 | +8.7 | -0.1 | -2.5 | +4.5 |

- **Pay and jobs both raise the rate, and only one of them came.** The forecast pay alone, with the jobs of the report, already misses the covering rate by 0.33 points; the forecast jobs alone by 0.31.
  Going on as the report had expected misses it by 0.10. So the forecast of jobs is not the only reason.
- **The jobs did not go.** The forecasts of April expected 4% fewer employees by 2010. Contributors were 2.8% fewer in our path, but 1.4% more in reality. We joined the calculators as planned; this forecast
  was wrong.
- **Pay** by 2010 was forecast well (+1.2%, came +1.6%). It then grew faster than the report of 2008 had expected, and our rule makes up nothing.
- **"No downturn" is good for the wrong reason.** Its covering rate is close although it expected 3.6 points more pay by 2010 than came: less pay was offset by more contributors.
- **A part of the gain in the pension value is luck as well.** In our April path pay grows a little and the old law keeps the other factors from cutting pensions, so the value stays at 27.34 euros for two
  years. In reality pay fell, the old law would have let pensions fall in 2010, and only the law of July 2009 forbade it.

## Shown, not counted

| Day | Path | Miss of the value, % | Miss of the covering rate, points | Value 2009 | Value 2010 | Value 2011 | Value 2012 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2009-01-31 | no downturn | 1.23 | 0.06 | 27.34 | 27.82 | 27.98 | 28.15 |
| 2009-01-31 | downturn as expected then | 0.74 | 0.04 | 27.34 | 27.52 | 27.68 | 27.93 |
| 2009-01-31 | no downturn, law of July 2009 | 1.23 | 0.06 | 27.34 | 27.82 | 27.98 | 28.15 |
| 2009-01-31 | downturn, law of July 2009 | 0.74 | 0.04 | 27.34 | 27.52 | 27.68 | 27.93 |
| 2009-01-31 | downturn, newest forecast of each author only | 0.74 | 0.04 | 27.34 | 27.52 | 27.68 | 27.93 |
| 2009-01-31 | no downturn, points of the report | 1.28 | 0.13 | 27.34 | 27.85 | 27.99 | 28.16 |
| 2009-01-31 | downturn, points of the report | 0.77 | 0.11 | 27.34 | 27.55 | 27.70 | 27.95 |
| 2009-01-31 | pay and jobs as they came | 0.51 | 0.24 | 27.20 | 26.94 | 27.22 | 28.02 |
| 2009-01-31 | pay and jobs as they came, law of July 2009 | 0.07 | 0.13 | 27.20 | 27.20 | 27.49 | 28.13 |
| 2009-04-30 | no downturn | 1.25 | 0.10 | 27.34 | 27.82 | 27.98 | 28.17 |
| 2009-04-30 | downturn as expected then | 0.65 | 0.79 | 27.34 | 27.34 | 27.34 | 27.76 |
| 2009-04-30 | no downturn, law of July 2009 | 1.25 | 0.10 | 27.34 | 27.82 | 27.98 | 28.17 |
| 2009-04-30 | downturn, law of July 2009 | 0.65 | 0.79 | 27.34 | 27.34 | 27.34 | 27.76 |
| 2009-04-30 | downturn, newest forecast of each author only | 0.95 | 0.87 | 27.34 | 27.13 | 27.13 | 27.57 |
| 2009-04-30 | no downturn, points of the report | 1.29 | 0.13 | 27.34 | 27.85 | 27.99 | 28.17 |
| 2009-04-30 | downturn, points of the report | 0.65 | 0.82 | 27.34 | 27.34 | 27.34 | 27.76 |
| 2009-04-30 | pay and jobs as they came | 0.48 | 0.28 | 27.20 | 26.94 | 27.22 | 28.06 |
| 2009-04-30 | pay and jobs as they came, law of July 2009 | 0.09 | 0.17 | 27.20 | 27.20 | 27.49 | 28.15 |

- **Law of July 2009:** changes nothing on the paths that count, because pay per employee does not fall there. It matters only with the pay that came: then the miss of the value shrinks from about 0.5% to
  less than 0.1%.
- **Pay and jobs as they came:** of the miss of the value in April (0.65%) 0.48% are left, with the later law 0.09%. Of the miss of the covering rate (0.79 points) 0.28 are left, with the later law 0.17. So
  the pension value is right once the calculator gets the right pay, jobs and law. The covering rate is not: those 0.17 points are still more than the 0.10 of "no downturn", which gets there because its
  mistakes cancel out.
- **Newest forecasts only,** without the government's old one of January: worse in both outcomes (0.95% and 0.87 points). It would fail as well.
- **Points of the report** instead of ours: the same verdict.

## What it does and does not say

- For the pension value the join works: pay, employees and unemployed go in from outside, and with the real ones and the law of July 2009 the value comes out right. For the covering rate this is not shown.
- It does not make pension forecasts better by itself. Wrong forecasts can cost more than leaving the downturn out. With ranges this would have shown; the rules asked for none.
- One downturn in one country proves little, and it was an odd one for the labour market.

## Gaps

- **The path from our own experiment is empty.** The experiment passed by its letter, so the path was due, but its rule takes no growth of the US and gives no pay or jobs (second addition in RULES.md).
- The spring projection was read in the ministry's reprint, not in the paper of 29 April itself ([sources](../../data/facts/de-downturn-2009/README.md)).
- Contributions for the unemployed move with all registered unemployed. In a downturn the number of those on the insurance benefit, for whom far more is paid, rises faster, so our path misses some income.
- The draft regulation of 22 April 2009, which already named the pension value of July 2009, is not used. It would take 0.51% off the miss of 2009 on both paths.
- People and employees behind our points are today's revised figures, as in [replays/de-pensions](../de-pensions/README.md).

## Checked by a second agent

On 26 December 2026, by an agent that built none of this. **The verdict stands: not passed.** No number of the replay changed.

**What was checked**

- **Forecasts:** all 39 figures were compared by eye with paper and page, signs included; all agree. The spring projection was compared with the first reader's copy (same SHA-256), not downloaded again. Its
  page 16 (18 of the file) gives the date, 29 April 2009. `extract/check.mjs` ignores signs and finds a number anywhere on the page, so alone it proves less than its count says.
- **Nothing later is used:** the latest of the 1,651 figures of the ledger in the start is of 21 November 2008, the forecasts are of the days named, and the only new law is that of 2 March 2009. The one
  exception was known: people and employees behind our points are today's revised figures. With the points of the report the verdict is the same.
- **Pension value by hand:** worked out from sections 68, 68a, 69 and 255g with the inputs of the replay and the contribution rates it found. All 16 values (2009 to 2012, two days, two paths) agree to the cent.
  One surprise is the law: the ageing factor counts contributors with the preliminary average pay, which follows real pay two years later. So it falls in 2010 and 2011 and jumps in 2012 (0.9894, 0.9875,
  1.0149 on the April path). In reality it was 0.9949, 0.9954 and 1.0209.
- **"No downturn" is the report of 2008** in pay, employees and unemployed (its page 28) and in the contribution rate of January. Its values are 4 or 5 cents above the printed ones (27.29, 27.78, 27.94,
  28.10), because our calculator and our points differ. The report itself, as printed, misses the value by 1.07% and the covering rate by 0.10 points: same verdict. It already expected 0.1% fewer employees in
  2009, after 1.5% more in 2008, so the name says a little too much.
- **Order of work:** a copy of RULES.md made before the first run holds the first addition word for word, and the first run printed the same numbers. Both are only in a scratch folder; nothing was committed in
  between, so the history of the project does not prove it.

**Other fair readings,** each with one thing changed (`node replays/downturn-2009/second-look.ts`). Average miss without / with the downturn, value in %, covering rate in points; "no": not closer.

| One thing read differently | January, value | January, rate | April, value | April, rate | Passed |
| --- | --- | --- | --- | --- | --- |
| as the rules have it | 1.23 / 0.74 | 0.06 / 0.04 | 1.25 / 0.65 | 0.10 / 0.79 no | no |
| April: spring projection alone | 1.23 / 0.74 | 0.06 / 0.04 | 1.25 / 0.72 | 0.10 / 0.64 no | no |
| April: institutes alone | 1.23 / 0.74 | 0.06 / 0.04 | 1.25 / 1.98 no | 0.10 / 0.98 no | no |
| April: middle one of the three | 1.23 / 0.74 | 0.06 / 0.04 | 1.25 / 0.72 | 0.10 / 0.62 no | no |
| April: as if nothing new had come since January | 1.23 / 0.74 | 0.06 / 0.04 | 1.25 / 0.74 | 0.10 / 0.02 | yes |
| January: 2010 like 2009 | 1.23 / 0.74 | 0.06 / 0.14 no | 1.25 / 0.65 | 0.10 / 0.79 no | no |
| only pay from the forecasts | 1.23 / 0.77 | 0.06 / 0.03 | 1.25 / 0.65 | 0.10 / 0.33 no | no |
| only employees and unemployed from the forecasts | 1.23 / 1.18 | 0.06 / 0.08 no | 1.25 / 1.05 | 0.10 / 0.31 no | no |
| unemployed left out | 1.23 / 0.72 | 0.06 / 0.08 no | 1.25 / 0.72 | 0.10 / 0.99 no | no |
| unemployed pay 10% of contributions | 1.23 / 0.78 | 0.06 / 0.04 | 1.25 / 0.65 | 0.10 / 0.31 no | no |
| contributors from our own blocks, as in choice.json | 1.58 / 0.79 | 0.31 / 0.20 | 1.62 / 0.63 | 0.35 / 0.44 no | no |
| April without the health rate of March 2009 | 1.23 / 0.74 | 0.06 / 0.04 | 1.23 / 0.68 | 0.06 / 0.83 no | no |
| no downturn: the report's own printed forecast | 1.07 / 0.74 | 0.10 / 0.04 | 1.07 / 0.65 | 0.10 / 0.79 no | no |
| larger misses count more (root of the mean square) | 1.50 / 0.79 | 0.10 / 0.04 | 1.50 / 0.70 | 0.13 / 0.83 no | no |
| 2010 to 2012 only | 1.47 / 0.81 | 0.02 / 0.04 no | 1.50 / 0.70 | 0.06 / 0.93 no | no |

- **Every reading that uses the forecasts of April fails**, always at the covering rate of April. Only somebody who still used the forecast of January on 30 April would have passed, and the rules rule that out.
- **The covering rate of January holds by little.** The whole gain is in 2009 (0.03 instead of 0.20 points); from 2010 to 2012 the downturn makes it worse. It also turns if the unemployed are left out or if 2010 is
  taken to be like 2009.
- **The gain in the pension value of April hangs on the average.** With the institutes alone pay falls, the old law cuts the pension to 26.68 euros, and the miss is 1.98% instead of 1.25%.

**What was changed**

1. "Why April fails" named the jobs alone. Pay alone would have failed as well; now it says so.
2. "The calculator is right once it gets the right pay, jobs and law" and "the join works" were true of the pension value only. With all that, the covering rate is still further off (0.17 points) than "no
   downturn" (0.10).
3. "One wrong forecast of jobs costs more" became "wrong forecasts can cost more", for the same reason.
4. `replay.ts`: `against` takes another reading of the forecasts. The tables are the same to the last digit.
5. New: `second-look.ts` with its test, for the table above and the values by hand.
6. In the facts: who checked which document, and what `extract/check.mjs` does not see.

**Left open:** whether the path from our own experiment was due. By the letter it was, and leaving it empty is a decision for the lead. It cannot turn "not passed" into "passed", because the path of the forecasts
has to hold too. The line in the facts about the finance ministry's report of May 2009 names no address and was not checked.
