# Open part: reports of 2005 to 2014

Written by `node replays/de-pensions/run.ts open`. Rules: [README](../README.md).
Misses: pension value in percent of what came, the others in points. "Better" gives every block of two target years the same weight, so it differs from the plain averages next to it. ± is one standard error over
these blocks (packages/runner, `skill`). There are only a few blocks, so it is rough itself.

## The five best choices, outcomes up to 2015

This table decides. "Together" is the average of the two misses, each divided by that of the report.

| Forecast | Together, report = 1 | Pension value, %: all years | 1 | 2 | 5 | 10 | better than the report by % | Covering rate, points: all years | 1 | 2 | 5 | 10 | better than the report by % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points ours | 0.805 | 1.53 | 0.34 | 1.26 | 2.17 | 0.48 | 10 ± 4 | 0.29 | 0.26 | 0.33 | 0.38 | 0.15 | 13 ± 22 |
| pay report, contributors ours, points average | 0.823 | 1.49 | 0.34 | 1.25 | 2.14 | 0.68 | 14 ± 3 | 0.32 | 0.27 | 0.34 | 0.43 | 0.16 | 12 ± 23 |
| pay report, contributors ours, points report | 0.836 | 1.43 | 0.34 | 1.25 | 2.13 | 0.82 | 18 ± 3 | 0.34 | 0.28 | 0.34 | 0.47 | 0.22 | 11 ± 26 |
| pay halfway, contributors ours, points ours | 0.842 | 1.61 | 0.34 | 1.06 | 2.60 | 1.92 | 5 ± 7 | 0.30 | 0.28 | 0.35 | 0.42 | 0.10 | 14 ± 19 |
| pay report, contributors average, points ours | 0.855 | 1.69 | 0.34 | 1.29 | 2.54 | 0.68 | -1 ± 6 | 0.29 | 0.29 | 0.38 | 0.32 | 0.36 | 10 ± 18 |
| report | 1.000 | 1.73 | 0.28 | 1.20 | 2.56 | 1.95 |  | 0.40 | 0.35 | 0.41 | 0.34 | 0.60 |  |
| no change | 1.122 | 1.27 | 0.82 | 1.08 | 1.38 | 1.11 | 25 ± 15 | 0.61 | 0.45 | 0.40 | 0.75 | 1.12 | -55 ± 7 |

## The same five with all outcomes

They reach into the years on which the locked reports are scored, so they decide nothing.

| Forecast | Together, report = 1 | Pension value, %: all years | 1 | 2 | 5 | 10 | better than the report by % | Covering rate, points: all years | 1 | 2 | 5 | 10 | better than the report by % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points ours | 0.735 | 2.34 | 0.34 | 1.15 | 1.50 | 2.84 | 18 ± 3 | 0.64 | 0.26 | 0.35 | 0.52 | 0.85 | 27 ± 5 |
| pay report, contributors ours, points average | 0.757 | 2.34 | 0.34 | 1.13 | 1.48 | 2.89 | 17 ± 4 | 0.68 | 0.27 | 0.35 | 0.55 | 0.95 | 23 ± 5 |
| pay report, contributors ours, points report | 0.784 | 2.39 | 0.34 | 1.13 | 1.49 | 2.95 | 15 ± 4 | 0.72 | 0.28 | 0.35 | 0.57 | 1.03 | 20 ± 6 |
| pay halfway, contributors ours, points ours | 1.237 | 5.11 | 0.34 | 1.06 | 2.61 | 6.99 | -66 ± 11 | 0.71 | 0.28 | 0.37 | 0.59 | 0.95 | 21 ± 4 |
| pay report, contributors average, points ours | 0.828 | 2.56 | 0.34 | 1.18 | 1.76 | 2.94 | 12 ± 2 | 0.74 | 0.29 | 0.39 | 0.48 | 1.04 | 17 ± 4 |
| report | 1.000 | 2.98 | 0.28 | 1.11 | 1.79 | 3.59 |  | 0.93 | 0.35 | 0.40 | 0.48 | 1.35 |  |
| no change | 1.710 | 8.00 | 0.82 | 1.40 | 3.83 | 11.52 | -157 ± 27 | 0.69 | 0.45 | 0.38 | 0.63 | 0.78 | 26 ± 17 |

## Ranges

80% ranges on the cases for which both kinds exist. Score: width plus ten times the distance outside, smaller is better.

Outcomes up to 2015. Pension value: earlier misses better for 14 of 27 choices; Covering rate: earlier misses better for 10 of 27 choices.

| Forecast | Target | Cases | Draws: score | held % | width | Earlier misses: score | held % | width | All cases | Draws: score | held % | width |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points report | Pension value, % | 21 | 4.28 | 48 | 2.42 | 4.28 | 95 | 4.17 | 55 | 7.30 | 53 | 3.23 |
| pay report, contributors ours, points report | Covering rate, points | 15 | 0.93 | 73 | 0.78 | 1.28 | 93 | 1.27 | 55 | 1.50 | 67 | 0.83 |
| pay report, contributors ours, points ours | Pension value, % | 21 | 4.42 | 48 | 2.51 | 4.80 | 100 | 4.80 | 55 | 8.00 | 49 | 3.21 |
| pay report, contributors ours, points ours | Covering rate, points | 15 | 0.80 | 93 | 0.75 | 1.30 | 100 | 1.30 | 55 | 1.33 | 73 | 0.82 |
| pay report, contributors ours, points average | Pension value, % | 21 | 4.34 | 48 | 2.45 | 4.55 | 95 | 4.48 | 55 | 7.64 | 49 | 3.21 |
| pay report, contributors ours, points average | Covering rate, points | 15 | 0.84 | 93 | 0.76 | 1.31 | 100 | 1.31 | 55 | 1.38 | 76 | 0.82 |
| pay report, contributors average, points ours | Pension value, % | 21 | 4.52 | 48 | 2.43 | 5.29 | 100 | 5.29 | 55 | 8.03 | 49 | 3.08 |
| pay report, contributors average, points ours | Covering rate, points | 15 | 0.84 | 87 | 0.77 | 1.36 | 100 | 1.36 | 55 | 1.30 | 78 | 0.85 |
| pay halfway, contributors ours, points ours | Pension value, % | 21 | 4.03 | 43 | 2.15 | 4.84 | 100 | 4.84 | 55 | 6.85 | 49 | 2.96 |
| pay halfway, contributors ours, points ours | Covering rate, points | 15 | 0.93 | 87 | 0.80 | 1.27 | 87 | 1.21 | 55 | 1.21 | 78 | 0.85 |

All outcomes. Pension value: earlier misses better for 0 of 27 choices; Covering rate: earlier misses better for 27 of 27 choices.

| Forecast | Target | Cases | Draws: score | held % | width | Earlier misses: score | held % | width | All cases | Draws: score | held % | width |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points report | Pension value, % | 81 | 9.07 | 80 | 8.15 | 13.90 | 69 | 6.58 | 137 | 8.97 | 77 | 7.02 |
| pay report, contributors ours, points report | Covering rate, points | 64 | 5.05 | 27 | 1.06 | 3.04 | 55 | 2.09 | 134 | 3.58 | 48 | 1.06 |
| pay report, contributors ours, points ours | Pension value, % | 81 | 8.89 | 83 | 8.17 | 11.78 | 78 | 7.50 | 137 | 9.16 | 76 | 7.01 |
| pay report, contributors ours, points ours | Covering rate, points | 64 | 3.91 | 34 | 1.06 | 2.63 | 75 | 2.11 | 134 | 2.94 | 49 | 1.06 |
| pay report, contributors ours, points average | Pension value, % | 81 | 8.98 | 81 | 8.16 | 12.72 | 75 | 7.03 | 137 | 9.05 | 75 | 7.01 |
| pay report, contributors ours, points average | Covering rate, points | 64 | 4.47 | 33 | 1.06 | 2.73 | 69 | 2.13 | 134 | 3.22 | 51 | 1.06 |
| pay report, contributors average, points ours | Pension value, % | 81 | 9.37 | 79 | 8.15 | 12.45 | 79 | 8.16 | 137 | 9.46 | 73 | 6.93 |
| pay report, contributors average, points ours | Covering rate, points | 64 | 4.51 | 30 | 1.06 | 2.79 | 72 | 2.19 | 134 | 3.58 | 43 | 1.07 |
| pay halfway, contributors ours, points ours | Pension value, % | 81 | 26.77 | 38 | 7.53 | 38.18 | 40 | 7.19 | 137 | 21.63 | 41 | 6.49 |
| pay halfway, contributors ours, points ours | Covering rate, points | 64 | 4.90 | 28 | 1.10 | 3.03 | 53 | 1.99 | 134 | 3.49 | 47 | 1.09 |

## Shown, not counted

Outcomes up to 2015.

| Forecast | Rise next year, points | Contribution rate, points: all years | 1 | 2 | 5 | 10 | Level, points: all years | 1 | 2 | 5 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points ours | 0.35 | 0.24 | 0.09 | 0.13 | 0.28 | 0.10 | 0.85 | 0.57 | 0.84 | 1.22 | 0.26 |
| pay report, contributors ours, points average | 0.35 | 0.28 | 0.09 | 0.14 | 0.35 | 0.20 | 0.83 | 0.57 | 0.84 | 1.19 | 0.34 |
| pay report, contributors ours, points report | 0.35 | 0.31 | 0.08 | 0.14 | 0.47 | 0.20 | 0.80 | 0.57 | 0.83 | 1.13 | 0.42 |
| pay halfway, contributors ours, points ours | 0.35 | 0.23 | 0.09 | 0.12 | 0.27 | 0.00 | 0.92 | 0.49 | 0.96 | 1.22 | 0.57 |
| pay report, contributors average, points ours | 0.35 | 0.21 | 0.08 | 0.14 | 0.28 | 0.30 | 0.90 | 0.57 | 0.84 | 1.33 | 0.19 |
| report | 0.29 | 0.27 | 0.06 | 0.11 | 0.38 | 0.70 | 0.84 | 0.58 | 0.88 | 1.18 | 0.60 |
| no change | 0.83 | 0.52 | 0.16 | 0.33 | 0.72 | 0.80 | 2.08 | 0.80 | 1.49 | 2.42 | 5.00 |

All outcomes.

| Forecast | Rise next year, points | Contribution rate, points: all years | 1 | 2 | 5 | 10 | Level, points: all years | 1 | 2 | 5 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points ours | 0.35 | 0.48 | 0.09 | 0.12 | 0.34 | 0.62 | 0.79 | 0.57 | 0.81 | 0.90 | 0.71 |
| pay report, contributors ours, points average | 0.35 | 0.53 | 0.09 | 0.14 | 0.34 | 0.68 | 0.80 | 0.57 | 0.82 | 0.87 | 0.76 |
| pay report, contributors ours, points report | 0.35 | 0.58 | 0.08 | 0.14 | 0.41 | 0.74 | 0.81 | 0.57 | 0.81 | 0.82 | 0.83 |
| pay halfway, contributors ours, points ours | 0.35 | 0.52 | 0.09 | 0.13 | 0.32 | 0.66 | 0.71 | 0.49 | 0.88 | 0.98 | 0.55 |
| pay report, contributors average, points ours | 0.35 | 0.55 | 0.08 | 0.13 | 0.33 | 0.73 | 0.92 | 0.57 | 0.81 | 0.94 | 0.87 |
| report | 0.29 | 0.73 | 0.06 | 0.10 | 0.35 | 1.05 | 1.06 | 0.58 | 0.89 | 0.88 | 1.20 |
| no change | 0.83 | 0.76 | 0.16 | 0.32 | 0.70 | 0.96 | 2.13 | 0.80 | 1.35 | 1.87 | 2.45 |

## All choices

"By blocks" gives every block of two target years the same weight. "Printed by the end of 2015" leaves out the covering rate of 2015, which was
printed a year later.

| Forecast | Together, up to 2015 | by blocks | printed by the end of 2015 | Together, all outcomes | by blocks |
| --- | --- | --- | --- | --- | --- |
| pay report, contributors ours, points ours | 0.805 | 0.882 | 0.850 | 0.735 | 0.774 |
| pay report, contributors ours, points average | 0.823 | 0.873 | 0.868 | 0.757 | 0.800 |
| pay report, contributors ours, points report | 0.836 | 0.855 | 0.879 | 0.784 | 0.826 |
| pay halfway, contributors ours, points ours | 0.842 | 0.908 | 0.886 | 1.237 | 1.227 |
| pay report, contributors average, points ours | 0.855 | 0.952 | 0.889 | 0.828 | 0.855 |
| pay report, contributors average, points average | 0.862 | 0.929 | 0.894 | 0.851 | 0.879 |
| pay halfway, contributors ours, points average | 0.867 | 0.903 | 0.909 | 1.269 | 1.259 |
| pay report, contributors average, points report | 0.875 | 0.912 | 0.908 | 0.877 | 0.906 |
| pay halfway, contributors ours, points report | 0.890 | 0.895 | 0.927 | 1.302 | 1.289 |
| pay report then past, contributors ours, points ours | 0.926 | 0.963 | 0.955 | 1.612 | 1.554 |
| pay report then past, contributors ours, points average | 0.960 | 0.966 | 0.990 | 1.645 | 1.585 |
| pay halfway, contributors average, points ours | 0.967 | 1.022 | 0.985 | 1.372 | 1.333 |
| pay report then past, contributors ours, points report | 0.993 | 0.961 | 1.017 | 1.677 | 1.615 |
| pay halfway, contributors average, points average | 0.993 | 1.015 | 1.012 | 1.404 | 1.363 |
| report | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 |
| pay report, contributors report, points average | 1.006 | 1.069 | 1.015 | 0.982 | 0.989 |
| pay report, contributors report, points ours | 1.018 | 1.108 | 1.030 | 0.960 | 0.967 |
| pay report, contributors report, points report | 1.025 | 1.053 | 1.032 | 1.014 | 1.018 |
| pay halfway, contributors average, points report | 1.031 | 1.020 | 1.050 | 1.438 | 1.396 |
| pay report then past, contributors average, points ours | 1.093 | 1.115 | 1.094 | 1.752 | 1.665 |
| pay report then past, contributors average, points average | 1.115 | 1.100 | 1.115 | 1.782 | 1.693 |
| no change | 1.122 | 1.151 | 1.140 | 1.710 | 1.654 |
| pay report then past, contributors average, points report | 1.150 | 1.102 | 1.153 | 1.815 | 1.724 |
| pay halfway, contributors report, points ours | 1.209 | 1.247 | 1.215 | 1.530 | 1.465 |
| pay halfway, contributors report, points average | 1.214 | 1.213 | 1.213 | 1.560 | 1.488 |
| pay halfway, contributors report, points report | 1.239 | 1.198 | 1.233 | 1.591 | 1.516 |
| pay report then past, contributors report, points ours | 1.359 | 1.354 | 1.352 | 1.909 | 1.798 |
| pay report then past, contributors report, points average | 1.366 | 1.325 | 1.352 | 1.939 | 1.822 |
| pay report then past, contributors report, points report | 1.390 | 1.309 | 1.371 | 1.970 | 1.849 |

## What came

| Year | Pension value | Covering rate | Contribution rate | Level |
| --- | --- | --- | --- | --- |
| 2005 | 26.13 (rwb-2005, page 6) | 19.96 (rvb-2006, page 72) | 19.50 (rvb-2006, page 15) | 52.60 (btd-21-8020, page 6) |
| 2006 | 26.13 (rwb-2006, page 6) | 18.68 (rvb-2007, page 72) | 19.50 (rvb-2007, page 16) | 52.20 (btd-21-8020, page 6) |
| 2007 | 26.27 (rwb-2007, page 8) | 19.76 (rvb-2008, page 72) | 19.90 (rvb-2008, page 16) | 51.30 (btd-21-8020, page 6) |
| 2008 | 26.56 (rwb-2008, page 6) | 19.48 (rvb-2009, page 68) | 19.90 (rvb-2009, page 23) | 50.50 (rvb-2009, page 23) |
| 2009 | 27.20 (rwb-2009, page 7) | 19.88 (rvb-2010, page 70) | 19.90 (rvb-2010, page 24) | 52.00 (rvb-2010, page 24) |
| 2010 | 27.20 (rwb-2010, page 5) | 19.68 (rvb-2011, page 70) | 19.90 (rvb-2011, page 24) | 51.60 (rvb-2011, page 24) |
| 2011 | 27.47 (rwb-2011, page 7) | 19.40 (rvb-2012, page 70) | 19.90 (rvb-2012, page 24) | 50.10 (rvb-2012, page 24) |
| 2012 | 28.07 (rwb-2012, page 7) | 19.08 (rvb-2013, page 79) | 19.60 (rvb-2013, page 27) | 49.40 (rvb-2013, page 27) |
| 2013 | 28.14 (rwb-2013, page 7) | 18.71 (rvb-2014, page 81) | 18.90 (rvb-2014, page 31) | 48.90 (rvb-2014, page 31) |
| 2014 | 28.61 (rwb-2014, page 7) | 18.60 (rvb-2015, page 81) | 18.90 (rvb-2015, page 29) | 48.10 (rvb-2015, page 29) |
| 2015 | 29.21 (rwb-2015, page 7) | 18.84 (rvb-2016, page 85) | 18.70 (rvb-2016, page 31) | 47.70 (rvb-2016, page 31) |
| 2016 | 30.45 (rwb-2016, page 7) | 18.90 (rvb-2017, page 79) | 18.70 (rvb-2017, page 30) | 48.10 (rvb-2017, page 30) |
| 2017 | 31.03 (rwb-2017, page 7) | 18.66 (rvb-2018, page 79) | 18.70 (rvb-2018, page 29) | 48.30 (rvb-2018, page 29) |
| 2018 | 32.03 (rwb-2018, page 7) | 18.25 (rvb-2019, page 91) | 18.60 (rvb-2019, page 30) | 48.10 (rvb-2019, page 30) |
| 2019 | 33.05 (rwb-2019, page 8) | 18.46 (rvb-2020, page 96) | 18.60 (rvb-2020, page 30) | 48.20 (rvb-2020, page 30) |
| 2020 | 34.19 (rwb-2020, page 8) | 18.89 (rvb-2021, page 92) | 18.60 (rvb-2021, page 30) | 48.20 (rvb-2021, page 30) |
| 2021 | 34.19 (rwb-2021, page 8) | 18.52 (rvb-2022, page 99) | 18.60 (rvb-2022, page 34) | 49.40 (rvb-2022, page 34) |
| 2022 | 36.02 (rwb-2022, page 14) | 18.37 (rvb-2023, page 98) | 18.60 (rvb-2023, page 32) | 48.10 (rvb-2023, page 32) |
| 2023 | 37.60 (rwb-2023, page 8) | 18.51 (rvb-2024, page 98) | 18.60 (rvb-2024, page 37) | 48.20 (rvb-2024, page 37) |
| 2024 | 39.32 (rwb-2024, page 7) | 18.65 (rvb-2025, page 91) | 18.60 (rvb-2025, page 34) | 48.00 (rvb-2025, page 34) |
| 2025 | 40.79 (rwb-2025, page 7) | 18.83 (rvb-2026, page 94) | 18.60 (rvb-2026, page 36) | 48.00 (rvb-2026, page 36) |
| 2026 | 42.52 (rwb-2026, page 7) |  |  |  |

## Details

- **Past pay:** plain average of the ten closed years before the report. Up to 2004 as the Council of Economic Experts printed it in
  November 2005, later as each report saw its own year.
- **Contributors from our blocks:** our index has not grown like the official number. The average yearly difference over the closed years
  since 2001, at most ten, is taken out of the forecast. The official number is worked out as contributions divided by rate and insured pay,
  in the figures of the time. For the reports of 2005 to 2008 there are only 4 to 7 such years, and in them our index grew more slowly, not
  faster.
- **Ranges from draws:** surprises in yearly growth of pay, contributors and points from the year after the report on, each drawn on its
  own. Their size is how much growth swung in the same closed years. The report's estimate of its own year is taken as right, so the range
  of the next pension value is often a single number.
- **Ranges from earlier misses:** all misses known on the day, divided by the root of the years ahead, their 80% point to both sides. Fewer
  than nine: no range.
- **Later knowledge that stays, besides what the README names:** how much of two past trends of the pensioners block goes on was chosen on
  Germany itself, on starts of 2005 to 2014 with outcomes up to 2024 (blocks/pensioners/README.md). It touches points "ours" and "average".
- **Law:** bills that a report counted with count for our forecast as well, although some of them came into the gazette later or never.
- **No change:** the covering rate that the report estimates for its own year stays.

## Laws passed after the first report

They hit all forecasts alike and are not corrected.

| In the gazette | Parts of the law |
| --- | --- |
| 2006-06-22 | fixedRise (Article 1 of the law) |
| 2006-06-30 | cut of the general subsidy, 2006 (§ 213 (2a) SGB VI); unemploymentRate (§ 341 (2) SGB III) |
| 2006-12-11 | averagePay (Anlage 1 SGB VI) |
| 2006-12-27 | rateFixed (Article 1); unemploymentRate (§ 341 (2) SGB III) |
| 2007-04-30 | catchUp (§ 255g (2) SGB VI); catchUp (§ 68a (3) SGB VI); catchUpBefore (§ 255d (1) SGB VI); retirementAge (§ 235 (2) SGB VI); retirementAge (§ 35 SGB VI); longInsuredAge (§ 38 SGB VI) |
| 2007-12-07 | averagePay (Anlage 1 SGB VI) |
| 2008-05-30 | careRate (§ 55 SGB XI) |
| 2008-06-30 | saving (§ 255e (3) SGB VI) |
| 2008-12-08 | averagePay (Anlage 1 SGB VI) |
| 2009-07-21 | guarantee (§ 68a (1) SGB VI) |
| 2009-12-10 | averagePay (Anlage 1 SGB VI) |
| 2010-12-08 | averagePay (Anlage 1 SGB VI) |
| 2011-12-06 | averagePay (Anlage 1 SGB VI) |
| 2012-10-29 | careRate (§ 55 SGB XI) |
| 2012-11-30 | averagePay (Anlage 1 SGB VI) |
| 2012-12-11 | rateFixed (§ 1) |
| 2012-12-27 | cut of the general subsidy, 2006 (§ 213 (2a) SGB VI) |
| 2013-12-10 | averagePay (Anlage 1 SGB VI) |
| 2014-03-31 | rateFixed (§ 1) |
| 2014-06-26 | steps of the general subsidy (§ 213 (2) SGB VI); longInsuredAge (§ 236b (2) SGB VI); mothers, 2014 (§ 249 SGB VI); disability, 2014 (§ 59 SGB VI); rehabFactor (§ 287b (3) SGB VI) |
| 2014-12-08 | averagePay (Anlage 1 SGB VI) |
| 2015-12-07 | averagePay (Anlage 1 SGB VI) |
| 2015-12-28 | careRate (§ 55 SGB XI) |
| 2016-12-02 | averagePay (Anlage 1 SGB VI) |
| 2017-07-21 | disability, 2018 (§ 253a SGB VI) |
| 2017-07-24 | valueEastShare (§ 255a (1) SGB VI); valueEastShare (§ 255c SGB VI); steps of the general subsidy (§ 213 (2) SGB VI); eastSubsidyFollowsPensions (§ 287e SGB VI) |
| 2017-11-24 | averagePay (Anlage 1 SGB VI) |
| 2018-12-04 | catchUp (§ 255g SGB VI); netPayBefore (§ 154 (3a) SGB VI); floorLevel (§ 255e SGB VI); rateLowest (§ 287 (1) SGB VI); rateHighest (§ 287 (1) SGB VI); rateFixed (§ 287 (1) SGB VI); special payments, 2018 (§ 287a SGB VI); mothers, 2019 (§ 249 SGB VI); disability, 2019 (§ 253a SGB VI); reserveNotCounted (§ 287 (3) SGB VI); levelByFormula (§ 154 (3a) SGB VI); averagePay (Anlage 1 SGB VI) |
| 2018-12-14 | healthExtraShared (§ 249a SGB V) |
| 2018-12-20 | careRate (§ 55 SGB XI) |
| 2018-12-21 | unemploymentRate (§ 341 (2) SGB III) |
| 2019-12-20 | averagePay (Anlage 1 SGB VI) |
| 2020-08-18 | steps of the general subsidy (§ 213 (2) SGB VI); basic pension, 2021 (§ 76g SGB VI) |
| 2020-12-03 | averagePay (Anlage 1 SGB VI) |
| 2021-12-06 | averagePay (Anlage 1 SGB VI) |
| 2022-06-30 | catchUp (§ 255h (3) SGB VI); catchUpBefore (§ 255g SGB VI); netPayBefore (§ 154 (3a) SGB VI); special payments, 2018 (§ 287a SGB VI); disability, 2024 (§ 307i SGB VI); preliminaryPay (§ 68 (4) SGB VI); reserveNotCounted (§ 287 (3) SGB VI) |
| 2023-12-28 | cut of the raised amount, 2024 to 2027 (§ 287g SGB VI) |
| 2024-03-27 | cut of the raised amount, 2024 to 2027 (§ 287g SGB VI) |
| 2025-12-23 | catchUp (§ 255h (3) SGB VI); floorLevel (§ 255e (1) SGB VI); reserveLowest (§ 158 (1) SGB VI); cut of the raised amount, 2001 (§ 213 (4) SGB VI); cut of the general subsidy, 2006 (§ 213 (2) SGB VI); lower starting amount, 2025 (§ 213 (2) SGB VI); federalRefundsFloor (§ 291b SGB VI); mothers, 2027 (§ 249 SGB VI); mothers, 2027, paid late (§ 307d SGB VI); firstRiseAbove (§ 287h SGB VI); firstRiseLowest (§ 287h SGB VI); notionalRate (§ 213 (2) SGB VI) |
