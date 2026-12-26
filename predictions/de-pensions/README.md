# German pensions: what we predict on 26 December 2026

**Our method failed the test we had set for it. Trust it no more than the government's own forecast.** We had kept the years since 2015 for one final test, put our method back to each yearly
report of the government from 2015 to 2025, and compared with what came ([result](../../replays/de-pensions/results/locked.md), [audit](../../replays/de-pensions/AUDIT.md)):

- **The ranges were far too narrow.** They should have held in 70 to 90% of the cases. They held in 53% for the pension value and in 31% for the rate that covers the costs.
- **The middle values were about as far off as the government's:** 0.96 of its average miss, or 1.05 if every pair of years counts the same. That is within chance. A few settings
  of our method had seen later figures, which could only have helped us.

What we add to the government's forecast is a range made from real past misses, itself not proven, and a record that can be checked.

This is about the public pension in Germany, which most employees pay into. We say today what four of its figures will be and check later. The rows are in [predictions.csv](predictions.csv).
They are never changed, only the column `outcome` is filled in.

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

**These numbers count on many migrants, probably too many.** We take 497,000 more people coming than leaving every year, an average of the past in which recent years count most. The government and the
statistics office expect 250,000 a year from 2030 on, and in 2025 it was 235,000. With the office's numbers our calculator gives a rate of 19.7% in 2028, 20.0% in 2030, 20.9% in 2035 and 21.0% in 2040,
and a level of 47.0% in 2035 and 46.5% in 2040 ([until 2070](../../views/LONG-RUN.md)). We predict with our own number because that is the method that was tested. Both stand in the file,
so the outcomes will decide.

Reserve at the end of 2027: 0.37 (0.22 to 0.82) months of spending. The government says 0.31, and its forecast for the next year was too low in 17 of 20 years. We use its
misses, as ours were not stored.

All amounts are in money of the year itself. Prices rise too, so 63 euros in 2040 will buy less than 63 euros today.

The file also holds the government's forecast and "no change" (rates stay, the pension value grows as in the ten years before) for every open figure.

## A second version of our method

**It is untested. The outcomes decide.** It stands next to the first and never replaces it; all rows made before stay as they were. In the file its method is called "ours second version".

**Why there is one.** After the failed test we looked for causes. The rules for that were written down before the new results, but with the German outcomes known ([rules and results](../../replays/work/RULES.md)). Two things
in our method turned out worse than what can be had, and we changed only these:

- **People.** The statistics office was closer than we were on people of 65 and older, and nobody was good at migration. So births and death rates now come from its newest projection, of December 2025. Net
  migration lies halfway between our path and the office's: about 370,000 more people coming than leaving every year from 2030 on, instead of our 497,000 or its 250,000.
- **Contributors.** Our index of contributors grows faster than the official number. One learned number corrected that; now it is made of parts that can be looked up. Today that slows the index by 0.12 instead of 0.03 points a year.

Shares of people at work, pay, law and points per person are the same as before.

| Year | Pension value on 1 July, euros | Contribution rate, % | Pension level, % |
| --- | --- | --- | --- |
| 2028 | 45.44 (44.96 to 46.76) | 19.7 (18.6 to 20.2) | 48, guaranteed by law |
| 2029 | not predicted | 19.8 (18.6 to 20.5) | 48, guaranteed by law |
| 2030 | 48.18 (47.46 to 50.19) | 19.9 (18.7 to 20.6) | 48, guaranteed by law |
| 2035 | 54.29 (53.08 to 57.76) | 20.8 (19.1 to 21.9) | 46.9 (45.6 to 49.0) |
| 2040 | 62.21 (no range) | 21.0 (no range) | 46.4 (no range) |

- **What it says:** a rate 0.1 to 0.4 points higher than the first version and a pension value up to 1.3% lower, mostly because fewer migrants pay in.
- **It says nearly the same as the government:** 0.03 euros or less apart in the pension value and 0.1 points or less in the rate. So the outcomes can show whether the first or the second version is closer, but hardly
  whether the second beats the government. What it adds is again the range.
- **The ranges** are made in the same way as for the first version, from the misses this version would have had in the reports of 2005 to 2025. They are not proven either, and probably too narrow.
- **Looking back it would have been slightly closer** than the first version: 0.81 instead of 0.90 points for the costs after ten years, 3.7 instead of 3.8% for the pension value
  ([all numbers](../../replays/de-pensions/SECOND.md)). That proves nothing, because its parts were chosen on the same years.
- **When we will know:** the two versions also differ by less than either usually misses. The rate of 2028, set in December 2027, is the first sign, but it will not settle it.
- **The next rise, July 2027, is not touched.** Its parts use no forecast of people, and the second version gives the same 44.26 euros as the first.

## How good such forecasts were

Average distance from what came, reports of 2005 to 2025. For the contribution rate we compare the rate that would have covered the costs of a year, because a law held the real one at 18.6% or above from 2019 to 2025:

| Years ahead | Pension value, %: ours | Government | No change | Rate that covers costs, points: ours | Government | No change |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.4 | 0.3 | 1.2 | 0.32 | 0.33 | 0.34 |
| 2 | 1.0 | 1.0 | 2.0 | 0.49 | 0.44 | 0.36 |
| 5 | 2.2 | 2.4 | 5.2 | 0.61 | 0.61 | 0.47 |
| 10 | 3.8 | 4.6 | 12.6 | 0.90 | 1.38 | 0.72 |

All methods mostly missed in one direction: they said too high a rate and too low a pension value. "No change" was best for the
costs since 2015. The main reason: more people worked and paid in than anybody expected ([why the forecasts missed](../../replays/de-pensions/WHY.md)).

## What the ranges mean

They are meant to hold in 8 of 10 cases. They come from the misses of 21 reports, with their direction. The pension value mostly came out higher than forecast, so its range reaches further up. The rate
mostly came out lower, so its range reaches further down. Only the range for July 2027 is made in another way, shown below.

- **How we made them.** We tested each report with ranges from the other reports, without its neighbours of two years, and widened the ranges until they held in 80% of these cases: 1.1 times for the pension value, 1.5
  times for the costs, 1.25 times for the level. With only the misses known at the time they would have held in 74% and 80%, and in 90% for the level. The range of the reserve is not widened and not tested.
- **The contribution rate follows from the costs.** We let the costs miss as they did before, and the law then sets the rate from the reserve. 18.6% at the lower end means: the reserve lasts, and the rate does not rise
  at all.
- **They are not proven.** The way was chosen with all outcomes known. In the test that counted, the ranges we had chosen before held in only 53% of cases for the pension value and 31% for the costs. Neighbouring
  reports share the same surprises, so 21 reports are far fewer than 21 independent tests.
- There is no range for 2040, because fewer than nine of the old reports can be checked 14 years later.
- In the past the rate often stayed low because jobs grew. The number of workers is no longer expected to grow like that, so misses may now go the other way.

**A second middle value.** Taking off the average past miss would have cut the miss of the pension value from 2.40% to 2.01%. It helped from the third year on and hurt before; with only the
misses known at the time it helped from the sixth year on. So the file has a corrected value for 2030 (48.85) and 2035 (55.78). It did not help for the contribution rate. This rule was learned from the same
years it was tested on: it is untested too.

## The next rise, July 2027

We expect 44.33 euros, a rise of 4.3%. The government says 44.26, or 4.1%. (Our values from 2028 on still start from 44.26, because the tested method takes growth of
pay from the report.) The law ties the value to the guaranteed level of 48%, and all contribution rates of 2027 are set. So only pay is open:

| Part | What we know | Usual error (standard deviation), points |
| --- | --- | --- |
| Pay per employee in 2026 | 4.2% in three quarters; the government expects 4.0% for the year | 0.15 for the last quarter |
| State of the data | the statistics office will revise until spring | 0.23 |
| Correction | pay that counts for pensions grew 4.6% in 2025, by the government's estimate, against 4.5% for all pay | 0.48 |

We put the rule to the years 2021 to 2026. It missed the growth that counts by 0.45% with three quarters and 0.61% with the government's growth of pay. That is too few years to call it better, and three things
could not be tested: the first figures for three quarters were not kept, so the test uses today's; before 2021 the reports do not print the estimate for the correction; and only the values of 2025 and 2026 were set
by exactly the rule that sets 2027.

## What is assumed

- **The law of today stays**, with the bills that the government's report of 3 December 2026 counts. One cuts federal money in 2027 by 3 billion euros more than before. The Bundestag has
  passed it; we did not find it in the law gazette by 25 December 2026. The coalition has agreed that this cut shall not raise the rate of 2028. How is still open (report, page 42), so nobody has counted it, and the
  rate of 2028 may come out lower.
- The guaranteed level of 48% ends after 2031. A new law can change every figure here. We do not correct for that later, but we will name it.
- Growth of pay is the government's: 4.0% in 2026, 3.4% in 2027, 3.1% in 2028, then 3.0% a year. The numbers of contributors and pensioners are ours, from the population of 1 January 2026.

## When we will know

- **First: the pension value of July 2027, by May 2027.** Then the contribution rate of 2028, in December 2027, and the reserve, in December 2028.
- We compare our value, the government's and "no change" by their distance from the outcome. A range is scored by its width plus ten times the distance if the outcome lies outside. Smaller is better.
- The source for each outcome stands in its row. A single year proves little: neighbouring years share the same surprises.

Made by `node predictions/de-pensions/make.ts`; the tests of the ranges are printed by `node replays/de-pensions/past-misses.ts`.
