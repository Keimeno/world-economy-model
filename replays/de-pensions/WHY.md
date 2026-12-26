# Why the forecasts missed
Calculated on 26 December 2026 by [why.ts](why.ts); `node replays/de-pensions/why.ts` prints all numbers. **This is an explanation, not a forecast:** it puts what really came into each forecast of 2005 to 2025.
The score in [results/locked.md](results/locked.md) stays as it is, and any rule drawn from this page is untested.
**Words.** "Report": the government's yearly pension report. "Contributors": people who pay in. "Covering rate": the rate that would have paid for a year's costs. "Pension value": euros a month per year at average pay.

**Answer.** Everybody counted on too few contributors. For the tenth year the reports had 9 to 18% too few, all eleven times. That alone put the covering rate 1.6 points too high (the whole miss was 1.4)
and the pension value 5.0% too low (the whole miss was 4.5%). Pay was missed in both directions. Slightly fewer pensions were paid than expected. Laws passed later cost money and hid 0.7 points of the miss.

## How much each input explains
Four numbers in a cell are for 1 / 2 / 5 / 10 years ahead, as averages over the reports. Above 0 = the forecast was too high. "In order": one input after the other, from left to right, is replaced by what came;
these and the rest add up to the miss. "Alone": only this input is replaced. "Ours" is the forecast chosen in the [README](README.md).

| Forecast | Whose | Reports | Miss | Replaced | Pay | Contributors | Points | Later laws | Federal money | Rest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Covering rate, points | ours | 20 / 19 / 16 / 11 | 0.23 / 0.33 / 0.37 / 0.85 | in order | -0.01 / -0.01 / -0.09 / 0.00 | 0.18 / 0.33 / 0.64 / 1.24 | 0.02 / 0.02 / 0.03 / 0.28 | -0.01 / -0.07 / -0.28 / -0.70 | 0.00 / 0.00 / 0.01 / -0.02 | 0.05 / 0.06 / 0.07 / 0.05 |
|  |  |  |  | alone | -0.01 / -0.01 / -0.09 / 0.00 | 0.19 / 0.33 / 0.65 / 1.24 | 0.02 / 0.03 / 0.04 / 0.27 | -0.01 / -0.09 / -0.33 / -0.36 | 0.00 / 0.00 / 0.00 / -0.07 |  |
| Covering rate, points | report | 20 / 19 / 16 / 11 | 0.26 / 0.34 / 0.57 / 1.38 | in order | -0.01 / -0.01 / -0.08 / 0.05 | 0.19 / 0.34 / 0.73 / 1.60 | 0.05 / 0.04 / 0.13 / 0.43 | -0.01 / -0.07 / -0.28 / -0.70 | 0.00 / 0.00 / 0.01 / -0.02 | 0.05 / 0.04 / 0.06 / 0.02 |
|  |  |  |  | alone | -0.01 / -0.01 / -0.08 / 0.05 | 0.19 / 0.34 / 0.77 / 1.66 | 0.05 / 0.05 / 0.15 / 0.41 | -0.01 / -0.09 / -0.38 / -0.16 | 0.00 / 0.00 / -0.01 / -0.02 |  |
| Pension value, % | ours | 21 / 20 / 17 / 12 | -0.1 / -0.1 / -1.7 / -3.0 | in order | 0.0 / 0.0 / -0.7 / 0.3 | 0.0 / -0.2 / -1.5 / -3.7 | 0.0 / 0.0 / -0.1 / -0.5 | 0.0 / 0.2 / 0.6 / 1.1 | 0.0 / 0.0 / 0.0 / 0.0 | 0.0 / 0.0 / 0.0 / -0.2 |
|  |  |  |  | alone | 0.0 / 0.0 / -0.7 / 0.3 | 0.0 / -0.3 / -1.5 / -3.8 | 0.0 / 0.0 / -0.1 / -0.6 | 0.0 / 0.1 / 0.4 / 0.3 | 0.0 / 0.0 / 0.0 / -0.1 |  |
| Pension value, % | report | 21 / 20 / 17 / 12 | -0.1 / -0.2 / -2.0 / -4.5 | in order | 0.0 / 0.0 / -0.6 / 0.4 | 0.0 / -0.2 / -1.7 / -5.0 | 0.0 / 0.0 / -0.3 / -0.8 | 0.0 / 0.2 / 0.6 / 1.1 | 0.0 / 0.0 / 0.0 / 0.0 | -0.1 / 0.0 / 0.0 / -0.2 |
|  |  |  |  | alone | 0.0 / 0.0 / -0.6 / 0.4 | 0.0 / -0.2 / -1.5 / -4.9 | 0.0 / -0.1 / -0.2 / -0.9 | 0.0 / 0.1 / 0.5 / -0.3 | 0.0 / 0.0 / 0.0 / 0.0 |  |

**Points** are the pension claims paid out. What later laws added to them stands under "later laws", at the cost their bills named. **Federal money** is what came beyond what the rules give for the real pay and jobs.
**Rest:** health rates, rehabilitation, contributions for children, rounding, and for the report the small gap between our calculation and its own.
The next table shows the average distance from what came, if one single input had been known. Later laws alone make the covering rate worse: new pensions and more contributors partly cancelled each other.

| Average distance | Whose | As it was | Pay known | Contributors known | Points known | Later laws known | Federal money known |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Covering rate, points | ours | 0.32 / 0.49 / 0.61 / 0.90 | 0.27 / 0.44 / 0.64 / 0.88 | 0.19 / 0.33 / 0.32 / 0.39 | 0.31 / 0.46 / 0.61 / 0.81 | 0.33 / 0.54 / 0.82 / 1.39 | 0.32 / 0.48 / 0.62 / 0.98 |
| Covering rate, points | report | 0.33 / 0.44 / 0.61 / 1.38 | 0.29 / 0.39 / 0.64 / 1.32 | 0.20 / 0.31 / 0.37 / 0.35 | 0.28 / 0.39 / 0.49 / 0.97 | 0.34 / 0.49 / 0.94 / 1.58 | 0.34 / 0.43 / 0.65 / 1.40 |
| Pension value, % | ours | 0.4 / 1.0 / 2.2 / 3.8 | 0.1 / 0.6 / 1.3 / 3.7 | 0.4 / 1.1 / 2.3 / 2.4 | 0.4 / 1.0 / 2.2 / 3.5 | 0.4 / 1.0 / 2.5 / 3.3 | 0.4 / 1.0 / 2.2 / 3.9 |
| Pension value, % | report | 0.3 / 1.0 / 2.4 / 4.6 | 0.2 / 0.6 / 1.7 / 4.9 | 0.3 / 1.0 / 2.3 / 2.6 | 0.3 / 1.0 / 2.3 / 3.8 | 0.4 / 1.0 / 2.6 / 4.3 | 0.3 / 1.0 / 2.4 / 4.6 |

## What was wrong about the contributors
In percent of what came. "Migration": registered moves against those expected. "Other people": mostly census corrections. "Per employee": hours, pay structure, income limit (we cannot separate them) and people insured without a job.

| Whose | Too few in | Contributors, % | Migration | Other people | Share at work | Per employee |
| --- | --- | --- | --- | --- | --- | --- |
| ours | 18 / 16 / 15 / 11 of 20 / 19 / 16 / 11 | -1.0 / -2.0 / -5.3 / -11.2 | -0.2 / -0.4 / -1.3 / -4.6 | 0.1 / 0.3 / 0.7 / 1.5 | -0.8 / -1.7 / -4.6 / -10.1 | -0.2 / -0.2 / -0.2 / 2.0 |
| report | 19 / 18 / 16 / 11 of 20 / 19 / 16 / 11 | -1.0 / -2.0 / -6.1 / -15.0 | -0.3 / -0.6 / -1.6 / -4.1 | 0.1 / 0.3 / 0.7 / 1.5 | not printed | -0.9 / -1.7 / -5.2 / -12.4 |

- **More people of the same age at work: the main reason,** 10 of 11 points in our forecast after ten years. The reports print no such shares, so for them the last column holds both: 12 of 15 points.
- At unchanged shares, ageing and migration would have cut the number by 2.7% (2005 to 2015) and 1.8% (2015 to 2025). Higher shares added 20.7% and 15.1%.
- The rise was largest from 60 to 64: 20% of men were employed in 2005 and 56% in 2025, of women 11% and 51%. All other ages from 25 on rose too.
- **Migration comes second.** The reports counted on 200,000 to 250,000 people a year in the long run. Registered were 191,000 a year from 2005 to 2014 and 625,000 from 2015 to 2024.

## Luck or pattern?
- **Contributors: a pattern, but one long event.** The reports expected -2.1 to +1.4% in ten years; 11 to 19% came. The eleven stretches overlap, so they count as about two cases.
- After two years the miss was 2.9% on average in the reports of 2009 to 2014 and 1.4% in those of 2020 to 2023. But in 2005 it was 1.5% too, so this does not prove that it is shrinking.
- **Pay: luck.** After ten years between 2.5% too low and 3.0% too high. The largest misses are in the reports just before the crisis of 2009 and before the high pay rises of 2022 to 2024.
- **Points: a small pattern.** After ten years always too many, by 0.9 to 4.6%. We have not looked for the reason.

## Does it still hold for 2027 to 2040?
Only partly. If everybody worked as in 2025 at each age, contributors would fall by 2.3% until 2036 with the 497,000 migrants a year of our people block, and by 6.0% with the 250,000 of the report of 2026.
The reserve is smaller than it was: women employed as often as men would add 4.3%, and people of 60 to 64 employed like those of 55 to 59 another 2.0%. Together that is less than half of what each past decade brought.
So the miss may come again, but probably smaller, or in the other direction. For 2036 our forecast has 0.8% more contributors than in 2026, the report 4.1% fewer. Adding the old miss to it would be an untested rule.

## Which input would help most?
If the report of 2026 were as far off as reports usually were, here with more contributors, higher pay and more points than it says, this would move (rate = covering rate, in points):

| Input | Usual miss after 5 years, % | Rate 2031 | Value 2031, % | Usual miss after 10 years, % | Rate 2036 | Value 2036, % |
| --- | --- | --- | --- | --- | --- | --- |
| contributors | 5.9 | -0.62 | 0.4 | 13.9 | -1.36 | 3.2 |
| pay | 2.1 | -0.07 | 1.8 | 1.6 | -0.01 | 1.6 |
| points | 0.9 | 0.13 | -0.1 | 2.7 | 0.38 | -0.6 |

**The number of contributors,** and in it the share at work and migration. Known alone, it takes three quarters off the report's distance for the covering rate after ten years, and four tenths for the pension value.
One percent more contributors lowers the rate needed in 2036 by about 0.1 points. For the pension value of the next five years **pay** matters more; until 2031 the law also guarantees the pension level.
**Limits.** Contributors are worked out from the accounts, so an error in the report's estimate of its own year counts here too. For the reports, migration is set to the long-run number from the first year on.
