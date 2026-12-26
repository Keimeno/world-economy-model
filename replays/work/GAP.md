# Why our index of contributors grows faster than the official number

Calculated on 26 December 2026 by [gap.ts](gap.ts) and [cases/de/parts.ts](../../cases/de/parts.ts); `node replays/work/gap.ts` prints all tables. Rules: part B of [RULES.md](RULES.md).
**This explains the past and proves nothing.** All outcomes were known when it was written. Nothing here was chosen by its result, and nothing here is in use yet.

**Words.** "Index": employees with insurance, weighted by what people of their age and sex earned in 2003. "Official number": the equivalent contributors of the law, at final average pay. "The loop": the
yearly calculation of the pension accounts. "Correction": how much a year the index is slowed down before the loop gets it (`tooFast` in `cases/de/forecast.ts`).

## Answer

1. **From 2006 to 2023 the index grew by 1.55% a year, the official number by 1.05%.** The gap is 0.50 points a year. The number of employees is not the reason: it is in both.
2. **Three parts make most of it.** Small jobs became rarer (17% of all workers in 2005, 11% in 2025), and that lifted the average pay by which the official number is divided: -0.32 points a year. Contributions
   for the unemployed shrank against those from work, mostly from 2006 to 2011: -0.17. And -0.24 a year stay unexplained.
3. **One part works the other way:** average pay as the law fixed it grew more slowly than in today's national accounts: +0.27 a year.
4. **Hours, part time, age and sex explain next to nothing** (-0.02 and 0.01). More part time lowers insured pay, but it lowers the average pay it is compared with just as much.
5. **For the forecasts it hardly matters.** After ten years contributors were 10.5% too few with the old correction, 10.7% with the parts and 10.8% without any. The rise in work was the miss, not the correction.

## Year by year

Growth in percent, as logs, so that parts which multiply add up. Our index = heads + structure. Official = heads + the seven parts on the right. Gap = our index - official.
An empty cell is not known; it is then inside "unexplained". `*`: the law's volume is not in our figures, so all contributions without those for children stand in.

| Year | Our index | Heads | Structure | Official | Gap | Hours | Small jobs | Insured pay | Average pay | Benefits | Others | Unexplained |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2000 | 1.56 | 1.53 | 0.03 |  |  |  |  |  | -0.14 |  |  |  |
| 2001 * | -0.05 | -0.16 | 0.11 | 0.17 | -0.22 |  |  |  | 0.51 |  |  | -0.18 |
| 2002 * | -0.25 | -0.50 | 0.25 | -0.89 | 0.64 |  |  |  | 0.09 | 0.54 | -0.18 | -0.84 |
| 2003 * | -2.31 | -2.60 | 0.29 | -0.76 | -1.55 |  |  |  | 0.54 | 0.45 | 0.02 | 0.83 |
| 2004 | -1.28 | -1.50 | 0.22 | -0.28 | -1.00 |  | 1.42 |  | 0.31 | 0.09 | -0.01 | -0.60 |
| 2005 | -0.97 | -0.94 | -0.03 | -1.11 | 0.14 | -0.11 | 0.59 | -0.15 | -0.14 | 0.32 | -0.11 | -0.56 |
| 2006 | 0.97 | 0.89 | 0.08 | 0.42 | 0.55 | -0.09 | 0.23 | -0.42 | 0.03 | -0.66 | 0.04 | 0.40 |
| 2007 | 1.97 | 1.93 | 0.04 | 0.59 | 1.38 | -0.20 | 0.18 | 0.27 | -0.08 | -1.44 | -0.12 | 0.06 |
| 2008 | 2.27 | 2.36 | -0.09 | 1.16 | 1.11 | 0.61 | -0.37 | -0.77 | 0.28 | -0.59 | 0.14 | -0.49 |
| 2009 | -0.33 | -0.33 | 0.00 | 1.22 | -1.55 | 0.17 | 0.03 | 0.00 | 0.51 | 0.62 | -0.03 | 0.25 |
| 2010 | 1.42 | 1.31 | 0.12 | -0.02 | 1.44 | -0.03 | -0.35 | -0.49 | 0.48 | -0.28 | 0.01 | -0.67 |
| 2011 | 2.57 | 2.39 | 0.17 | 0.78 | 1.79 | -0.91 | -0.68 | 0.29 | 0.35 | -0.37 | 0.09 | -0.39 |
| 2012 | 2.18 | 2.20 | -0.02 | 1.09 | 1.08 | -0.05 | -0.54 | 0.10 | 0.08 | -0.12 | 0.20 | -0.78 |
| 2013 | 1.25 | 1.14 | 0.11 | 2.02 | -0.77 | 0.22 | -0.07 | 0.25 | 0.35 | 0.14 | -0.02 | 0.03 |
| 2014 | 1.89 | 1.87 | 0.02 | 1.32 | 0.57 | -0.15 | -0.34 | 0.18 | 0.52 | -0.08 | 0.07 | -0.75 |
| 2015 | 1.88 | 1.96 | -0.08 | 1.42 | 0.45 | 0.08 | -0.72 | 0.53 | 0.53 | -0.13 | -0.03 | -0.80 |
| 2016 | 2.11 | 2.16 | -0.05 | 1.57 | 0.54 | -0.01 | -0.47 | 0.30 | 0.25 | -0.12 | -0.02 | -0.54 |
| 2017 | 2.26 | 2.27 | -0.01 | 1.74 | 0.52 | -0.02 | -0.41 | -0.03 | 0.29 | -0.11 | 0.03 | -0.29 |
| 2018 | 2.15 | 2.17 | -0.02 | 1.93 | 0.22 | 0.02 | -0.49 | 0.32 | 0.26 | -0.07 | 0.05 | -0.32 |
| 2019 | 1.57 | 1.62 | -0.05 | 1.60 | -0.02 | 0.00 | -0.37 | -1.78 | 0.27 | 0.03 | -0.01 | 1.84 |
| 2020 | -0.20 | -0.25 | 0.05 | 1.70 | -1.90 | 0.08 | -0.82 | 2.86 | 0.12 | 0.55 | -0.04 | -0.79 |
| 2021 | 1.40 | 1.43 | -0.03 | 0.35 | 1.05 | -0.02 | -0.47 | 0.67 | 0.01 | -0.16 | -0.11 | -1.00 |
| 2022 | 1.81 | 1.88 | -0.07 | 1.11 | 0.71 | -0.02 | -0.14 | -0.76 | 0.44 | -0.34 | -0.01 | 0.06 |
| 2023 | 0.77 | 0.76 | 0.00 | -1.04 | 1.81 | -0.02 | 0.08 | -1.87 | 0.14 | 0.12 | -0.05 | -0.20 |
| 2024 * | 0.32 | 0.37 | -0.05 | 0.39 | -0.07 | -0.06 | -0.15 | 0.06 | -0.07 | 0.10 | 0.33 | -0.18 |
| 2025 * | 0.07 | 0.14 | -0.07 | 0.65 | -0.58 | -0.03 | -0.17 | 0.38 | -0.01 | 0.20 | -0.08 | 0.21 |
| 2006 to 2023, a year | 1.55 | 1.54 | 0.01 | 1.05 | 0.50 | -0.02 | -0.32 | -0.02 | 0.27 | -0.17 | 0.01 | -0.24 |
| 2006 to 2023, together | 27.92 | 27.74 | 0.18 | 18.95 | 8.97 | -0.34 | -5.73 | -0.36 | 4.84 | -3.01 | 0.19 | -4.39 |

| Part | What it is | Weak point |
| --- | --- | --- |
| Heads | employees on 30 June | the insurance counts over the whole year |
| Structure | more or fewer people of well-paid ages and sexes | pay by age is that of 2003 and 2006, sex and age are partly estimated |
| Hours | the mix of full and part time among the insured against all workers without small jobs | part-time hours include small jobs; the count of part time jumped in 2011 (-0.91), which looks like a new way of reporting. The total is -0.34; with one fixed weight for part time it is -0.1 to -0.2 |
| Small jobs | how much they pull average pay down, and the employers' flat rate they bring in | the flat rate (12%, since July 2006 15%) times their pay is our estimate |
| Insured pay | insured pay per head against pay per worker without small jobs: income limit, civil servants | 2019 and 2020 jump against each other and against "unexplained": read them together |
| Average pay | today's national accounts against the average pay the law fixed | the gap also holds later corrections of the accounts |
| Benefits | what the employment agency pays in for the unemployed | until 2010 with people on basic support; what laws took off them in 2007 and 2011 is taken out |
| Others | what the law counts against work and unemployment together | at most 0.2 from 2004 to 2023, so the two sources agree; in years with `*` it holds carers, sick pay and so on |

## Where the loop had it wrong

The loop moves one item, compulsory contributions, with index x insured pay x rate. **What moves insured pay must not be in the correction.** So hours, small jobs' pull on pay, the income limit and average pay do not
belong there. The old correction divides by insured pay from 2005 on, so it mostly keeps them out. For 2001 to 2004 it has average pay only, and so do the parts. What was wrong:

- **Wrong estimates of pay, the largest.** The old correction takes insured pay from each report's estimate for its own year and never the final figure. These estimates were too high, so contributors seemed to
  grow too slowly: 0.38 of the 0.62 points in the report of 2020, 0.25 of 0.76 in 2017 ("of it from estimates" below). The parts use the final figure as soon as a regulation has printed it.
- **People on benefits, since the report of 2024.** Until 2023 the reports do not print contributions for the unemployed apart. They are inside the item, so nothing is counted twice, but their fall was carried on
  as if it went on forever: 0.1 to 0.3 points a year in the reports of 2008 to 2018. Since 2024 the unemployed are an item of their own. There the old correction has them twice, today with little effect (0.03 or less).
- **Other contributions, missing until the report of 2023.** Those for carers, on sick pay, voluntary and paid in later are inside the item, but the old correction is measured on the law's volume, which leaves
  them out. They rose from 3.9 to 10.6 billion euros between 2015 and 2024, so the old correction was too high by up to 0.15 points. Since 2024 they are an item of their own that the loop lets grow like work.
  Leaving them out is right there, but our figures hold no such volume for 2024 and 2025, so a little of them comes in through the accounts (0.03 points in the report of 2026).
- **The East, since the report of 2025.** Until 2024 the loop runs on western pay, so what the East catches up has to be in the index. Since 2025 the report has one pay for all of Germany, and the old correction
  has the catching up of the past in it a second time: about 0.1 points. This is the main reason why old and parts differ today.

**Structure is counted twice in principle, but it is tiny.** Insured pay per head already rises when more well-paid people work, and the index counts them again. Taking the past change out is right: 0.25 points a year in
the report of 2005, 0.03 or less since 2016.

## The yearly correction, by report

Points a year; above 0 the index is slowed down. "Parts" is the sum of the six on the right, except those in brackets, which are outside the item in that report. "Work only" leaves out benefits and others in all
reports, as the loop has had it since 2024.

| Report | Old | of it from estimates | Parts | Work only | Structure | East | Small jobs | Benefits | Others | Unexplained |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | -0.49 | 0.00 | -0.57 | -0.31 | 0.25 | 0.00 | -0.09 | -0.36 | 0.10 | -0.48 |
| 2006 | -0.48 | 0.00 | -0.55 | -0.19 | 0.18 | -0.01 | -0.08 | -0.35 | -0.01 | -0.29 |
| 2007 | -0.44 | -0.04 | -0.32 | -0.27 | 0.16 | -0.01 | -0.09 | -0.15 | 0.10 | -0.33 |
| 2008 | -0.14 | -0.11 | 0.07 | -0.13 | 0.14 | 0.01 | -0.13 | 0.12 | 0.08 | -0.15 |
| 2009 | 0.02 | -0.04 | 0.18 | -0.08 | 0.11 | 0.01 | -0.10 | 0.19 | 0.07 | -0.09 |
| 2010 | -0.08 | -0.01 | 0.00 | -0.14 | 0.10 | 0.00 | -0.09 | 0.08 | 0.05 | -0.14 |
| 2011 | 0.02 | 0.01 | 0.08 | -0.07 | 0.10 | -0.02 | -0.08 | 0.11 | 0.04 | -0.06 |
| 2012 | 0.23 | 0.01 | 0.28 | 0.10 | 0.11 | -0.03 | -0.07 | 0.13 | 0.04 | 0.10 |
| 2013 | 0.27 | 0.13 | 0.21 | 0.00 | 0.08 | -0.05 | -0.07 | 0.20 | 0.02 | 0.03 |
| 2014 | 0.36 | 0.16 | 0.27 | 0.02 | 0.06 | -0.05 | -0.08 | 0.23 | 0.02 | 0.10 |
| 2015 | 0.54 | 0.13 | 0.47 | 0.22 | 0.04 | -0.06 | -0.05 | 0.25 | 0.00 | 0.29 |
| 2016 | 0.68 | 0.16 | 0.58 | 0.25 | 0.03 | -0.06 | -0.05 | 0.29 | 0.04 | 0.32 |
| 2017 | 0.76 | 0.25 | 0.51 | 0.30 | 0.02 | -0.10 | -0.03 | 0.24 | -0.02 | 0.40 |
| 2018 | 0.67 | 0.20 | 0.45 | 0.40 | 0.02 | -0.10 | 0.01 | 0.10 | -0.05 | 0.47 |
| 2019 | 0.56 | 0.20 | 0.29 | 0.33 | 0.02 | -0.10 | 0.01 | 0.05 | -0.09 | 0.39 |
| 2020 | 0.62 | 0.38 | 0.21 | 0.20 | 0.02 | -0.10 | 0.02 | 0.11 | -0.10 | 0.26 |
| 2021 | 0.44 | 0.34 | 0.10 | 0.19 | 0.01 | -0.12 | 0.04 | 0.03 | -0.12 | 0.26 |
| 2022 | 0.29 | 0.22 | 0.06 | 0.19 | -0.01 | -0.10 | 0.04 | 0.01 | -0.14 | 0.26 |
| 2023 | 0.20 | 0.17 | -0.03 | 0.09 | -0.01 | -0.12 | 0.03 | 0.03 | -0.15 | 0.20 |
| 2024 | 0.20 | 0.05 | 0.19 | 0.19 | -0.02 | -0.11 | 0.03 | (0.03) | (-0.15) | 0.30 |
| 2025 | 0.12 | 0.04 | 0.26 | 0.26 | -0.03 | (0.00) | 0.03 | (0.01) | (-0.17) | 0.27 |

**The parts of one report are averages of the same years, so together they are the old correction,** except for final instead of estimated pay, the accounts instead of the law's volume, and 2001, which cannot be
split. A real difference only comes from leaving a part out because the loop has it elsewhere. That follows from the accounts each report prints and not from the results below.

## How far the contributors were off

In percent of what came, averages over 20 / 19 / 16 / 11 reports. Below 0: too few. First against all contributions without those for children, as in [WHY.md](../de-pensions/WHY.md):

| Correction | with sign, 1 | with sign, 2 | with sign, 5 | with sign, 10 | distance, 1 | distance, 2 | distance, 5 | distance, 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| old | -1.0 | -2.0 | -5.1 | -10.5 | 1.2 | 2.1 | 5.4 | 10.5 |
| parts | -0.9 | -1.8 | -4.8 | -10.7 | 1.1 | 2.0 | 5.1 | 10.8 |
| work only | -0.9 | -1.7 | -4.4 | -10.1 | 1.0 | 1.8 | 4.5 | 10.1 |
| none | -0.8 | -1.6 | -4.2 | -10.8 | 1.0 | 1.7 | 4.2 | 10.8 |

Then against contributions from work alone, by rate and insured pay. This is the item the loop has had since 2024:

| Correction | with sign, 1 | with sign, 2 | with sign, 5 | with sign, 10 | distance, 1 | distance, 2 | distance, 5 | distance, 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| old | -0.9 | -1.9 | -4.9 | -10.2 | 1.1 | 2.1 | 4.9 | 10.2 |
| parts | -0.8 | -1.7 | -4.6 | -10.4 | 1.1 | 1.9 | 4.6 | 10.4 |
| work only | -0.8 | -1.6 | -4.2 | -9.7 | 1.0 | 1.8 | 4.2 | 9.7 |
| none | -0.7 | -1.5 | -4.0 | -10.4 | 1.0 | 1.8 | 4.1 | 10.4 |

- **All four are close together** and all are too low. The eleven stretches of ten years overlap and count as about two cases.
- "None" is closest after 1 to 5 years. That is no reason to drop the correction: the index was too low because more people worked than expected, and any correction that slows it down looks bad then.

| Report | old 1 | parts 1 | work only 1 | none 1 | old 2 | parts 2 | work only 2 | none 2 | old 5 | parts 5 | work only 5 | none 5 | old 10 | parts 10 | work only 10 | none 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | 1.1 | 1.1 | 0.9 | 0.6 | 1.2 | 1.4 | 0.9 | 0.3 | 2.1 | 2.5 | 1.2 | -0.4 | -0.5 | 0.3 | -2.3 | -5.3 |
| 2006 | -0.8 | -0.7 | -1.1 | -1.2 | -0.9 | -0.7 | -1.5 | -1.8 | -0.6 | -0.3 | -2.1 | -3.0 | -3.5 | -2.8 | -6.3 | -8.1 |
| 2007 | -0.2 | -0.3 | -0.4 | -0.6 | 0.0 | -0.2 | -0.3 | -0.8 | -0.8 | -1.4 | -1.7 | -3.0 | -5.3 | -6.4 | -6.9 | -9.4 |
| 2008 | -0.1 | -0.3 | -0.1 | -0.2 | 0.0 | -0.4 | -0.1 | -0.3 | -2.9 | -3.9 | -3.0 | -3.6 | -9.5 | -11.4 | -9.6 | -10.7 |
| 2009 | -0.3 | -0.5 | -0.2 | -0.3 | -1.5 | -1.8 | -1.3 | -1.5 | -4.6 | -5.3 | -4.1 | -4.5 | -14.2 | -15.5 | -13.3 | -14.0 |
| 2010 | -1.4 | -1.4 | -1.3 | -1.4 | -2.1 | -2.3 | -2.0 | -2.3 | -4.8 | -5.1 | -4.5 | -5.1 | -12.6 | -13.3 | -12.0 | -13.2 |
| 2011 | -1.1 | -1.1 | -1.0 | -1.1 | -2.2 | -2.3 | -2.1 | -2.2 | -5.5 | -5.8 | -5.1 | -5.4 | -12.9 | -13.3 | -12.1 | -12.7 |
| 2012 | -1.2 | -1.3 | -1.1 | -1.0 | -2.3 | -2.3 | -2.0 | -1.8 | -7.0 | -7.2 | -6.4 | -5.9 | -14.8 | -15.2 | -13.7 | -12.8 |
| 2013 | -1.3 | -1.3 | -1.1 | -1.1 | -2.5 | -2.4 | -2.0 | -2.0 | -8.1 | -7.8 | -6.8 | -6.8 | -14.7 | -14.2 | -12.3 | -12.3 |
| 2014 | -1.3 | -1.2 | -1.0 | -0.9 | -2.8 | -2.6 | -2.1 | -2.1 | -10.2 | -9.8 | -8.7 | -8.6 | -14.0 | -13.2 | -11.0 | -10.8 |
| 2015 | -1.6 | -1.5 | -1.3 | -1.1 | -3.7 | -3.6 | -3.1 | -2.7 | -9.1 | -8.8 | -7.6 | -6.6 | -13.8 | -13.2 | -11.0 | -9.1 |
| 2016 | -2.1 | -2.0 | -1.7 | -1.4 | -4.0 | -3.8 | -3.2 | -2.7 | -7.6 | -7.2 | -5.6 | -4.5 |  |  |  |  |
| 2017 | -2.2 | -1.9 | -1.7 | -1.4 | -5.8 | -5.3 | -4.9 | -4.4 | -8.0 | -6.8 | -5.8 | -4.4 |  |  |  |  |
| 2018 | -3.7 | -3.5 | -3.4 | -3.0 | -3.4 | -2.9 | -2.8 | -2.1 | -6.4 | -5.3 | -5.1 | -3.2 |  |  |  |  |
| 2019 | 0.5 | 0.8 | 0.7 | 1.1 | 0.2 | 0.7 | 0.7 | 1.3 | -3.0 | -1.7 | -1.9 | -0.3 |  |  |  |  |
| 2020 | -0.7 | -0.3 | -0.3 | -0.1 | -2.8 | -2.0 | -2.0 | -1.6 | -5.0 | -3.0 | -2.9 | -2.0 |  |  |  |  |
| 2021 | -2.5 | -2.2 | -2.3 | -2.1 | -3.2 | -2.6 | -2.7 | -2.4 |  |  |  |  |  |  |  |  |
| 2022 | -0.9 | -0.6 | -0.8 | -0.6 | -1.4 | -0.9 | -1.2 | -0.8 |  |  |  |  |  |  |  |  |
| 2023 | -0.2 | 0.0 | -0.1 | 0.0 | -0.4 | 0.1 | -0.2 | 0.0 |  |  |  |  |  |  |  |  |
| 2024 | -0.4 | -0.4 | -0.4 | -0.2 |  |  |  |  |  |  |  |  |  |  |  |  |
| 2025 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |

**For the report of 2026** the old correction is 0.03 points a year and the parts give 0.12. Contributors would be 0.89% lower after ten years. That is small against the usual miss.

## Which figures were known then

- **As published by the day of the report:** all contributions, contribution rate, insured pay, the report's estimate of contributions for children (from 2005), the amounts of the laws of 2006, 2007 and 2011.
- **Revised or read today only:** employees by age, wages and workers in small jobs, contributions by kind (monthly papers of the Bundesamt für Soziale Sicherung), children before 2005, hours, average pay of the law.
  The monthly papers came out in the January after each year and our copies agree with those that have a date (2022 to 2025).

## What we do not know

- **What is behind the unexplained part.** It is about as large in 2006 to 2014 (-0.26 a year) as in 2015 to 2023 (-0.23). In the loop's terms it is 0.12 to 0.47 points in the reports since 2015, the largest part.
- Insured pay for 2001 to 2004. The insurance's book of 2019 leaves these years out, and its count of 2000 does not fit that of 2005. So the years before 2005 are split only in part.
- Contributions on sick pay, for carers and from small jobs by year. Only 2024 has a full list.
- For 2000 there is no clean official growth: in 1999 the rate changed in April and contributions for children began in June.
- The law's volume for 2024 and 2025, and the final average pay of 2025.
- The total for the unemployed in 2021 is printed as 4,341.9 million euros, but November so far plus December gives 4,570.9. We use the latter; no second source was found. It moves single years by 0.1 points.
