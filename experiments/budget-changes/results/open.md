# Budget changes: learning and choosing countries

Written by `node experiments/budget-changes/run.ts open`. Growth: World Bank, copy of 25 December 2026, today's figures, revised since. No locked outcome was read.

## Expected without a measure

Learned on years without a measure in the learning countries: 400 for the same year, 326 for two years. Standard error in brackets.

| Outcome | Constant | Growth of the year before | Average of the ten years before | Gap of the other countries in that year |
| --- | --- | --- | --- | --- |
| same year | 0.78 (0.33) | 0.28 (0.10) | 0.44 (0.11) | 0.73 (0.13) |
| two years | 2.13 (0.67) | 0.36 (0.16) | 0.88 (0.25) | 1.04 (0.29) |

## Effects, learned on the learning countries

Points of growth for 1% of GDP of tax rises or spending cuts. Errors: every year left out once, and blocks of four years. Last column: learned without 2010 to 2013 in Europe.

| Version and effect | Cases, same year | Effect | Error | in blocks | without 2010-13 | Cases, two years | Effect | Error | in blocks | without 2010-13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1. everywhere the same | 174 | -0.15 | 0.17 | 0.13 | 0.02 (0.15) | 170 | -0.25 | 0.21 | 0.14 | 0.00 (0.19) |
| 2. mostly taxes | 82 | -0.14 | 0.20 | 0.21 | -0.08 (0.24) | 77 | -0.42 | 0.28 | 0.26 | -0.19 (0.33) |
| 2. mostly spending | 92 | -0.15 | 0.19 | 0.13 | 0.09 (0.17) | 93 | -0.18 | 0.21 | 0.14 | 0.08 (0.20) |
| 3. after a weak year | 31 | -0.19 | 0.23 | 0.23 | 0.02 (0.34) | 31 | -0.15 | 0.24 | 0.26 | 0.16 (0.26) |
| 3. otherwise | 143 | -0.12 | 0.18 | 0.11 | 0.01 (0.16) | 139 | -0.32 | 0.26 | 0.13 | -0.07 (0.22) |
| 4. rich countries | 130 | -0.23 | 0.17 | 0.14 | -0.06 (0.14) | 129 | -0.36 | 0.20 | 0.16 | -0.12 (0.19) |
| 4. Latin America | 44 | 0.15 | 0.28 | 0.41 | 0.18 (0.28) | 41 | 0.54 | 0.32 | 0.32 | 0.57 (0.32) |

Version 5 lies halfway between 3 and 1: -0.17 after a weak year and -0.14 otherwise (same year); -0.20 after a weak year and -0.29 otherwise (two years).

## Choice

Miss divided by that of "no effect", both outcomes counting the same. The smallest in the choosing countries is taken.

| Version | Learning countries | Choosing countries |
| --- | --- | --- |
| 1. same effect everywhere | 1.000 | 0.972 |
| 2. taxes and spending apart | 1.002 | 0.970 **(chosen)** |
| 3. after a weak year and otherwise | 1.002 | 0.974 |
| 4. rich countries and Latin America apart | 0.989 | 0.992 |
| 5. as 3, halfway to 1 | 1.001 | 0.973 |

## Misses in the learning countries

| Version | Same year | Two years |
| --- | --- | --- |
| no effect | 1.18 | 2.22 |
| 1. same effect everywhere | 1.18 | 2.21 |
| 2. taxes and spending apart | 1.18 | 2.22 |
| 3. after a weak year and otherwise | 1.18 | 2.23 |
| 4. rich countries and Latin America apart | 1.16 | 2.21 |
| 5. as 3, halfway to 1 | 1.18 | 2.22 |

80% ranges, added to the forecast of the chosen version: -1.83 to 2.01 (same year); -3.32 to 3.55 (two years).

## Rehearsal: the choosing countries scored as if they were locked

**Would not pass:** closer than "no effect"; closer than version 1, but within chance; ranges do not hold.
The choice was made on the same countries, so this looks better than it is.

**What counts.** Chosen: version 2, taxes and spending apart. 76 cases in 31 years (same year), 75 in 30 (two years).

| Against | Miss divided by the rival's | One standard error | With four-year blocks | |
| --- | --- | --- | --- | --- |
| no effect | 0.970 | 0.015 | 0.009 | closer |
| version 1 | 0.998 | 0.005 | 0.005 | closer, but within chance |

80% ranges hold in 75% (same year) and 64% (two years) of the cases; they have to in 70 to 90%.

**All versions.** Average miss in points of growth; the ratio is against "no effect", both outcomes counting the same.

| Version | Miss, same year | Miss, two years | Ratio | One standard error | Ranges hold, same year | two years |
| --- | --- | --- | --- | --- | --- | --- |
| no effect | 1.63 | 3.37 | 1.000 | | | |
| 1. same effect everywhere | 1.60 | 3.26 | 0.972 | 0.013 | 75% | 65% |
| 2. taxes and spending apart **(chosen)** | 1.60 | 3.25 | 0.970 | 0.015 | 75% | 64% |
| 3. after a weak year and otherwise | 1.60 | 3.27 | 0.974 | 0.014 | 75% | 65% |
| 4. rich countries and Latin America apart | 1.62 | 3.34 | 0.992 | 0.023 | 75% | 67% |
| 5. as 3, halfway to 1 | 1.60 | 3.26 | 0.973 | 0.013 | 75% | 65% |

**Shown, not counted: parts of the cases,** chosen version.

| Cases | Number, same year | two years | Miss, same year: no effect | chosen | two years: no effect | chosen | Ratio | Against version 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | 76 | 75 | 1.63 | 1.60 | 3.37 | 3.25 | 0.970 | 0.998 |
| without 2010 to 2013 in Europe | 66 | 65 | 1.58 | 1.56 | 3.21 | 3.15 | 0.984 | 0.998 |
| rich countries | 54 | 54 | 1.07 | 1.04 | 2.25 | 2.10 | 0.954 | 0.996 |
| Latin America | 22 | 21 | 2.62 | 2.57 | 5.06 | 5.03 | 0.989 | 1.001 |
| mostly taxes | 40 | 37 | 1.62 | 1.61 | 3.59 | 3.39 | 0.969 | 0.994 |
| mostly spending | 36 | 38 | 1.66 | 1.62 | 2.94 | 2.88 | 0.978 | 1.003 |
| budget tightened by 1% or more | 29 | 43 | 1.70 | 1.63 | 3.06 | 2.82 | 0.938 | 0.996 |

**Shown, not counted: what these countries say on their own.** Points of growth per 1% of GDP after "no effect" is taken off, standard error in brackets.

| Outcome | Line through zero | Line with a constant | the constant | Through zero, without 2010 to 2013 in Europe |
| --- | --- | --- | --- | --- |
| same year | -0.66 (0.21) | -1.07 (0.32) | 0.74 | -0.61 (0.28) |
| two years | -0.55 (0.23) | -0.96 (0.37) | 1.19 | -0.31 (0.29) |

## Could the program find an effect at all?

Made-up growth, the real sizes. Per true effect 100 worlds, run through learning, choice and locked scoring.

| True effect per 1% of GDP | Found on average, version 1, same year | Closer than "no effect", of 100 | Passed, of 100 | Versions 1 to 5 chosen |
| --- | --- | --- | --- | --- |
| none | 0.00 | 10 | 5 | 20, 16, 25, 33, 6 |
| -0.5 everywhere | -0.38 | 50 | 11 | 19, 21, 22, 34, 4 |
| -1 everywhere | -0.72 | 88 | 28 | 22, 13, 22, 36, 7 |
| -2 everywhere | -1.52 | 99 | 33 | 16, 15, 36, 28, 5 |
| -2 for taxes, 0 for spending | -0.69 | 82 | 60 | 2, 92, 1, 4, 1 |
| -2 after a weak year, -0.5 otherwise | -0.73 | 68 | 29 | 10, 12, 47, 24, 7 |
