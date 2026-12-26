# Audit of the locked result

25 December 2026, by a reviewer who built none of it, with a separate program in another language (Python). The locked command was not run again. Tables: [locked.md](results/locked.md); rules: [README.md](README.md).

**Result: the numbers are right, and the forecast is not better than the government's.** The small lead (0.96) should not be quoted alone: it comes from the last target years and turns around with another weighting.
Ranges from earlier misses, the fallback of the README, would have failed as well.

**Words.** Locked: the reports of 2015 to 2025, kept aside and scored once. Covering rate: the contribution rate that would have paid for all costs of a year. Draws: many calculated futures with chance errors in pay,
contributors and points; the range holds the middle 80% of them. "No change": the covering rate stays, the pension value grows as in the ten years before.

## Checked and right

- **Every score in locked.md** comes out the same from the stored forecasts: misses, "better" with its error, ranges, and the part "shown, not counted".
- **Outcomes against the papers:** 12 pension values (2015 to 2026), and for 2015 to 2025 the contribution rate and the three sums behind each covering rate. All 56 figures stand on the page named. Two rates were read from pictures of the page.
- **The government's forecasts:** pension value and rate of the reports of 2015, 2019 and 2023, 84 figures, all as printed.
- **Our forecasts:** `forecast(startAt(year), choice)` for 2015, 2019 and 2023 gives all 180 stored numbers, and the ranges of 2023. Both rivals match for all 11 reports.
- **Dates:** no figure that a start took from the ledger was printed after its report. Law, code and figures of the replay have not changed between the commit in the log and the one that saved the result. Both were saved within two minutes, so the order rests on the log.

## Why "no change" is so good on the covering rate

It is calculated as the README says: the report's estimate for its own year, held still. It misses by 0.27 points because the true rate hardly moved: 18.25 to 18.90% from 2015 to 2025. Ours rose by 0.68 points within five
years on average, the report's by 0.76; in truth it fell by 0.04.

- **Too little money coming in was expected.** Four years ahead, the reports of 2015 to 2021 had the pay on which contributions are due 1.8 to 9.8% too low, all seven of them. That alone made the covering rate 1.03 points too high on
  average. Spending was also expected too low in five of seven, which took back 0.35 points.
- **Jobs and pay.** The reports of 2018 to 2021 expected 0.5 to 1.7% more employees within four years; 2.3 to 3.2% came. Pay grew faster than expected after the reports of 2019 to 2021, but not after that of 2018.
- **It is no rule for the future.** In the open part, up to 2015, "no change" was worse than the report (0.61 against 0.40 points), because the rate moved then. On the pension value it was the best of the three then (1.27%) and by far the worst in the locked part (6.63%).

## What favours or harms us

| Point | Effect |
| --- | --- |
| Weighting | locked.md shows 0.960 from plain averages. With equal weight for each block of two target years it is **1.052, worse than the report**. That number is in locked.json (`byBlocks`) but not on the page |
| Few years decide | Covering rate, targets up to 2021: ours 0.68, report 0.42. From 2022 on: 0.79 against 1.00. Pension value up to 2023: 1.27 against 1.13%; after that 4.74 against 5.16% |
| Near years | One and two years ahead ours is worse on the covering rate (0.39 and 0.64 against 0.32 and 0.48). Ten years ahead is one case for the covering rate and two for the value |
| Not an independent forecast | Ours takes pay, accounts and first year from the report. The misses of the value move together almost fully (correlation 0.99); the two forecasts are 0.4% apart on average |
| Two errors | Our contributors hardly grow in four years (-0.4 to 0.4% for the reports of 2015 to 2021; the reports have 0 to 3.3%). Our points paid out grow less than in the reports of 2018 to 2021, which brings the rate down again |
| Help from today's data | People and employees are today's revised figures, and two trend settings of the pensioners block saw outcomes up to 2024. Both are declared. If they matter, they should help us; how much was not measured here |
| Laws | Later laws hit both. The table in locked.md leaves out two entries of December 2015 (average pay, care insurance). The report of 2015 already counted them, so no score changes |
| The report's own ranges | They cannot be compared on the two deciding targets: only one pension value is printed in all nine variants. For the contribution rate they held in 36 of 55 cases |

By the letter of rule 3 our average miss is smaller on both targets. The test failed on the ranges alone, and locked.md does not say so. Case by case we were closer in 31 of 66 (value) and 30 of 55 (covering rate).

## Ranges from earlier misses

Worked out as the README announces, from misses of the same method that were printed by the day of each report:

| Target | Cases | Held, draws | Held, earlier misses | Score, draws | Score, earlier misses |
| --- | --- | --- | --- | --- | --- |
| Pension value | 66 | 53% | 56% | 12.21 | 16.04 |
| Covering rate | 55 | 31% | 33% | 3.85 | 3.53 |

- They held in all cases of the open part up to 2015 (21 and 15) and then failed: in the locked years the misses were larger and nearly all in one direction.
- For the value one year ahead they held 11 of 11, the draws 1 of 11, because draws give a single number there. Eight to ten years ahead they held 0 of 9.
- Nearly all failures are on one side: value above the range 27 times, below 2; covering rate below 37 times, above 0.
- Ranges from the misses of all 21 reports, as planned for publication, hold about 80% of these same cases by construction. That is no proof. A quick trial held less often for the value beyond five years, and for the
  covering rate in the first two, so the growth with the root of the years ahead does not fit. **Any wider or one-sided rule learned here is untested.**

## How far the conclusion can be trusted

- **Firm:** no proof of a better forecast, ranges far too narrow, all forecasts too pessimistic about income in these years.
- **Weak:** any order between ours and the report. There are 11 reports, but only five or six blocks of years, and one shock (pay and prices from 2022 on) runs through most of them.
- **Not checked:** the law module, the population and work data, and whether old editions of them would change the result.
