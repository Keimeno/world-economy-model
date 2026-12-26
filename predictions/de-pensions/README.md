# German pensions: what we predict on 26 December 2026

This is about the public pension in Germany, which most employees pay into. We say today what four of its figures will be, with a range, and check later. The rows are in
[predictions.csv](predictions.csv). They are never changed, only the column `outcome` is filled in.

**Our middle values are not better than the government's.** The government publishes its own forecast every year. We put our method back to all reports of 2005 to 2025. On the years kept for the final
test our average miss was 0.96 of the government's, or 1.05 if every pair of years counts the same. That is within chance. The ranges we had then were far too narrow. What we add now is a range made from
real past misses, and a record that can be checked.

## The prediction

Four figures. **Pension value:** euros a month for one point; a person with average pay earns one point a year. **Contribution rate:** share of gross pay, half from the employee, half from the
employer. **Pension level:** a pension after 45 years at average pay, compared with average pay, both after social contributions. **Reserve:** how many months of spending are saved.

| Year | Pension value on 1 July, euros | Contribution rate, % | Pension level, % |
| --- | --- | --- | --- |
| 2026 (known) | 42.52 | 18.6 | 48.0 |
| 2027 | 44.33 (43.95 to 44.71) | 18.6, already set | 48, guaranteed by law |
| 2028 | 45.50 (45.03 to 47.01) | 19.5 (18.6 to 20.0) | 48, guaranteed by law |
| 2029 | not predicted | 19.7 (18.6 to 20.2) | 48, guaranteed by law |
| 2030 | 48.22 (47.52 to 50.51) | 19.8 (18.6 to 20.4) | 48, guaranteed by law |
| 2035 | 54.69 (53.50 to 58.68) | 20.5 (18.6 to 21.4) | 47.2 (45.8 to 49.6) |
| 2040 | 63.01 (no range) | 20.6 (no range) | 46.9 (no range) |

Reserve at the end of 2027: 0.37 (0.22 to 0.82) months of spending. The government says 0.31, and its forecast for the next year was too low in 17 of 20 years. We use its misses, as ours were not stored.

All amounts are in money of the year itself. Prices rise too, so 63 euros in 2040 will buy less than 63 euros today.

The file also holds the government's forecast and "no change" (rates stay, the pension value grows as in the ten years before) for every open figure.

## How good such forecasts were

Average distance from what came, reports of 2005 to 2025. For the contribution rate we compare the rate that would have covered the costs of a year, because a law held the real one at 18.6% or above from 2018 to 2025:

| Years ahead | Pension value, %: ours | Government | No change | Rate that covers costs, points: ours | Government | No change |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.4 | 0.3 | 1.2 | 0.32 | 0.33 | 0.34 |
| 2 | 1.0 | 1.0 | 2.0 | 0.49 | 0.44 | 0.36 |
| 5 | 2.2 | 2.4 | 5.2 | 0.61 | 0.61 | 0.47 |
| 10 | 3.8 | 4.6 | 12.6 | 0.90 | 1.38 | 0.72 |

All methods mostly missed in one direction: they said too high a rate and too low a pension value. "No change" was best for the costs since 2015, because jobs and pay grew faster than anybody expected.

## What the ranges mean

They are meant to hold in 8 of 10 cases. They come from the signed misses of 21 reports, so they reach further to the side where forecasts were wrong before.

- **How we made them.** We tested each report with ranges from the other reports, without its neighbours of two years, and widened the ranges until they held in 80% of these cases: 1.1 times for the pension value, 1.5
  times for the costs. With only the misses known at the time they would have held in 74% and 80%.
- **The contribution rate follows from the costs.** We let the costs miss as they did before, and the law then sets the rate from the reserve. 18.6% at the lower end means: the reserve lasts, and the rate does not rise
  at all.
- **They are not proven.** The way was chosen with all outcomes known. In the test that counted, the ranges we had chosen before held in only 53% of cases for the pension value and 31% for the costs. Neighbouring
  reports share the same surprises, so 21 reports are far fewer than 21 independent tests.
- There is no range for 2040, because fewer than nine reports reach that far back.
- In the past the rate often stayed low because jobs grew. The number of workers is no longer expected to grow like that, so misses may now go the other way.

**A second middle value.** Taking off the average past miss would have cut the miss of the pension value from 2.40% to 2.01%. It helped from the third year on and hurt before. So the file has a corrected value for
2030 (48.85) and 2035 (55.78). It did not help for the contribution rate. This rule was learned from the same years it was tested on: it is untested too.

## The next rise, July 2027

We expect 44.33 euros, a rise of 4.3%. The government says 44.26, or 4.1%. The law ties the value to the guaranteed level of 48%, and all contribution rates of 2027 are set. So only pay is open:

| Part | What we know | Usual error (standard deviation), points |
| --- | --- | --- |
| Pay per employee in 2026 | 4.2% in three quarters; the government expects 4.0% for the year | 0.15 for the last quarter |
| State of the data | the statistics office will revise until spring | 0.23 |
| Correction | pay that counts for pensions grew 4.6% in 2025, by the government's estimate, against 4.5% for all pay | 0.48 |

We put the rule to the years 2021 to 2026. It missed the growth that counts by 0.45% with three quarters and 0.61% with the government's growth of pay. That is too few years to call it better, and three things
could not be tested: the first figures for three quarters were not kept, so the test uses today's; before 2021 the reports do not print the estimate for the correction; and only the values of 2025 and 2026 were set
by exactly the rule that sets 2027.

## What is assumed

- **The law of today stays**, with the bills that the government's report of 3 December 2026 counts. One is a cut of federal money by 3 billion euros in 2027. The Bundestag has passed it; we did not find it
  in the law gazette by 25 December 2026.
- The guaranteed level of 48% ends after 2031. A new law can change every figure here. We do not correct for that later, but we will name it.
- Growth of pay is the government's: 4.0% in 2026, 3.4% in 2027, 3.1% in 2028, then 3.0% a year. The numbers of contributors and pensioners are ours, from the population of 1 January 2026.

## When we will know

- **First: the pension value of July 2027, by May 2027.** Then the contribution rate of 2028, in December 2027, and the reserve, in December 2028.
- We compare our value, the government's and "no change" by their distance from the outcome. A range is scored by its width plus ten times the distance if the outcome lies outside. Smaller is better.
- The source for each outcome stands in its row. A single year proves little: neighbouring years share the same surprises.

Made by `node predictions/de-pensions/make.ts`; the tests of the ranges are printed by `node replays/de-pensions/past-misses.ts`.
