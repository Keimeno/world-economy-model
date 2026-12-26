# How far the second version would have been off

Calculated on 26 December 2026 by [second.ts](second.ts); `node replays/de-pensions/second.ts` prints all tables.
**This explains the past and proves nothing.** All outcomes were known when the second version was built. Which people it takes was chosen by how well the office and we had forecast these same years
([rules](../work/RULES.md), part C), and the correction made of parts was worked out after seeing how the old one had done. So a better result here was to be expected, and the version is **untested**. Only the
[predictions](../../predictions/de-pensions/README.md) can test it. The result of the first version ([locked part](results/locked.md)) stays as it is.

**Words.** "Report": the government's yearly pension report. "First": our tested method. "Office": the Federal Statistical Office. "Edition": one of its population projections. "Covering rate": the contribution rate that
would have paid for a year's costs. "Pension value": euros a month per year at average pay.

## Answer

- **Slightly closer than the first version.** After ten years the pension value would have been off by 3.7 instead of 3.8%, the covering rate by 0.81 instead of 0.90 points. Over all years ahead that is 7 and 10% less.
- **Closer than the report,** by 21 and 29%; the first version by 15 and 21%. For the covering rate "no change" was closer after 2, 5 and 10 years; over all years ahead it and the second version are level.
- **The big miss stays.** Rates were still said too high (0.57 points after ten years) and pension values too low (2.3%). Neither version saw coming how many more people would work ([why](WHY.md)).
- **The people help most after ten years** (0.77 points alone). With the office's death rates there are fewer old people: 1 to 3% fewer pension points after ten years in the reports up to 2018. The correction alone helps a little up
  to five years and does harm after ten (0.97), as [GAP.md](../work/GAP.md) had found for the contributors.
- **Today it points the other way.** In the reports since 2024 the second version says *higher* rates than the first, mostly because it counts on fewer migrants. Its better past does not speak for that: there
  it was closer because its rates were lower.

## What is different from the first version

| | First | Second |
| --- | --- | --- |
| Births and death rates | learned by our block from the past | the office's newest edition on the day of the report |
| Net migration | our average of the past, recent years counting most | halfway between ours and the office's, for each year and age |
| Correction of contributors | one learned number | made of parts ([GAP.md](../work/GAP.md)) |
| Share of people at work, pay, law, points per person | | the same as in the first |

All people come from one calculation: the count of 1 January of the report's year, moved on year by year with these births, deaths and moves. So they add up. RULES.md, part C, also picked the average of both forecasts for people
of 20 to 64 and the office's for those of 65 and older. We do not take those numbers directly, because they come from two calculations. But they come out nearly the same: after 10 and 15 years, in all reports from 2005
to 2026, people of 20 to 64 are within 0.2% of the average of both calculations and those of 65 and older within 0.6% of the office's.

## How far off

Average distance from what came, in the reports of 2005 to 2025:

|  | Years ahead | Reports | second | first | report | no change |
| --- | --- | --- | --- | --- | --- | --- |
| Pension value, % | 1 | 21 | 0.4 | 0.4 | 0.3 | 1.2 |
| Pension value, % | 2 | 20 | 1.0 | 1.0 | 1.0 | 2.0 |
| Pension value, % | 5 | 17 | 2.0 | 2.2 | 2.4 | 5.2 |
| Pension value, % | 10 | 12 | 3.7 | 3.8 | 4.6 | 12.6 |
| Covering rate, points | 1 | 20 | 0.31 | 0.32 | 0.33 | 0.34 |
| Covering rate, points | 2 | 19 | 0.44 | 0.49 | 0.44 | 0.36 |
| Covering rate, points | 5 | 16 | 0.54 | 0.61 | 0.61 | 0.47 |
| Covering rate, points | 10 | 11 | 0.81 | 0.90 | 1.38 | 0.72 |

With sign, above 0 = the forecast was too high:

|  | Years ahead | Reports | second | first | report | no change |
| --- | --- | --- | --- | --- | --- | --- |
| Pension value, % | 1 | 21 | -0.1 | -0.1 | -0.1 | -0.7 |
| Pension value, % | 2 | 20 | -0.1 | -0.1 | -0.2 | -1.6 |
| Pension value, % | 5 | 17 | -1.4 | -1.7 | -2.0 | -5.1 |
| Pension value, % | 10 | 12 | -2.3 | -3.0 | -4.5 | -12.6 |
| Covering rate, points | 1 | 20 | 0.20 | 0.23 | 0.26 | 0.11 |
| Covering rate, points | 2 | 19 | 0.26 | 0.33 | 0.34 | 0.11 |
| Covering rate, points | 5 | 16 | 0.23 | 0.37 | 0.57 | 0.35 |
| Covering rate, points | 10 | 11 | 0.57 | 0.85 | 1.38 | 0.71 |

How much smaller the misses were, over all years ahead. Every two target years count the same; ± is one standard error over these blocks. It knows nothing of the fact that the method was chosen on the same years, so it is too
small:

| Second version closer by, % | first | report | no change |
| --- | --- | --- | --- |
| Pension value, % | 7 ± 2 | 21 ± 2 | 64 ± 6 |
| Covering rate, points | 10 ± 6 | 29 ± 7 | 11 ± 16 |

What each change does alone, average distance:

|  | Years ahead | Reports | first | only the people | only the correction | second |
| --- | --- | --- | --- | --- | --- | --- |
| Pension value, % | 1 | 21 | 0.4 | 0.4 | 0.4 | 0.4 |
| Pension value, % | 2 | 20 | 1.0 | 1.0 | 1.0 | 1.0 |
| Pension value, % | 5 | 17 | 2.2 | 2.1 | 2.1 | 2.0 |
| Pension value, % | 10 | 12 | 3.8 | 3.8 | 3.7 | 3.7 |
| Covering rate, points | 1 | 20 | 0.32 | 0.32 | 0.31 | 0.31 |
| Covering rate, points | 2 | 19 | 0.49 | 0.48 | 0.46 | 0.44 |
| Covering rate, points | 5 | 16 | 0.61 | 0.59 | 0.56 | 0.54 |
| Covering rate, points | 10 | 11 | 0.90 | 0.77 | 0.97 | 0.81 |

## By report

Miss with sign, first → second version, by years ahead. "Value" in percent, "rate" is the covering rate in points:

| Report | value 1 | value 2 | value 5 | value 10 | rate 1 | rate 2 | rate 5 | rate 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | 0.0 → 0.0 | -0.2 → -0.1 | -2.9 → -2.4 | 0.5 → 1.9 | 0.29 → 0.22 | 0.42 → 0.30 | -0.64 → -0.87 | -0.15 → -0.67 |
| 2006 | -0.5 → -0.5 | -1.6 → -1.6 | -3.8 → -3.7 | -2.7 → -1.8 | 0.60 → 0.57 | 0.60 → 0.52 | -0.62 → -0.81 | -0.12 → -0.51 |
| 2007 | -0.8 → -0.8 | -1.4 → -1.4 | -0.6 → -0.5 | 1.5 → 2.2 | -0.06 → -0.08 | -0.70 → -0.75 | -0.64 → -0.74 | 0.09 → -0.12 |
| 2008 | 0.5 → 0.5 | 2.5 → 2.5 | 3.3 → 3.6 | 2.4 → 2.7 | -0.39 → -0.40 | -0.32 → -0.35 | 0.00 → -0.07 | 1.24 → 0.95 |
| 2009 | 0.0 → 0.0 | -0.9 → -0.9 | -1.6 → -1.7 | -3.8 → -3.9 | 0.18 → 0.20 | 0.12 → 0.15 | 0.24 → 0.23 | 1.17 → 1.01 |
| 2010 | -0.1 → -0.1 | -1.0 → -1.0 | -0.7 → -0.5 | -4.1 → -3.7 | 0.39 → 0.39 | 0.32 → 0.31 | 0.14 → 0.09 | 0.80 → 0.59 |
| 2011 | -0.2 → -0.2 | 0.1 → 0.1 | 0.0 → 0.1 | 0.5 → 1.2 | 0.14 → 0.13 | 0.19 → 0.17 | 0.20 → 0.06 | 0.87 → 0.68 |
| 2012 | 0.4 → 0.4 | 1.6 → 1.6 | 0.9 → 1.1 | -2.1 → -1.6 | 0.27 → 0.26 | 0.28 → 0.27 | 0.69 → 0.63 | 1.38 → 1.17 |
| 2013 | 0.2 → 0.2 | 2.1 → 2.1 | -0.4 → 0.0 | -4.7 → -4.1 | -0.01 → -0.03 | -0.05 → -0.10 | 0.97 → 0.86 | 1.28 → 1.00 |
| 2014 | 0.7 → 0.7 | 0.2 → 0.2 | -0.7 → -0.5 | -6.1 → -5.3 | 0.27 → 0.26 | 0.48 → 0.45 | 1.08 → 1.01 | 1.46 → 1.22 |
| 2015 | 0.3 → 0.3 | 0.5 → 0.6 | -2.1 → -1.4 | -7.7 → -6.8 | 0.32 → 0.26 | 0.73 → 0.63 | 0.71 → 0.57 | 1.35 → 1.01 |
| 2016 | 0.5 → 0.5 | -0.3 → -0.3 | 0.2 → 0.6 | -9.5 → -8.8 | 0.50 → 0.47 | 1.14 → 1.09 | 1.02 → 0.94 |  |
| 2017 | -0.2 → -0.2 | -0.6 → -0.5 | -1.4 → -1.1 |  | 0.60 → 0.52 | 0.61 → 0.46 | 1.00 → 0.70 |  |
| 2018 | 0.5 → 0.5 | -0.3 → -0.3 | -1.1 → -1.0 |  | 0.51 → 0.47 | 0.21 → 0.12 | 0.84 → 0.70 |  |
| 2019 | -0.4 → -0.4 | 2.0 → 2.0 | -3.4 → -3.2 |  | -0.26 → -0.33 | 0.21 → 0.08 | 0.39 → 0.07 |  |
| 2020 | 0.0 → 0.0 | -0.6 → -0.4 | -7.2 → -6.8 |  | 0.63 → 0.55 | 1.15 → 0.99 | 0.54 → 0.25 |  |
| 2021 | 0.0 → 0.0 | 0.6 → 0.6 | -6.6 → -6.3 |  | 0.68 → 0.62 | 1.28 → 1.16 |  |  |
| 2022 | -0.8 → -0.8 | -2.0 → -2.0 |  |  | 0.18 → 0.16 | 0.03 → 0.01 |  |  |
| 2023 | -1.0 → -1.0 | -1.5 → -1.4 |  |  | -0.18 → -0.24 | -0.43 → -0.52 |  |  |
| 2024 | -0.2 → -0.2 | -1.0 → -1.0 |  |  | 0.01 → 0.04 |  |  |  |
| 2025 | -0.5 → -0.5 |  |  |  |  |  |  |  |

## What went in

Net migration in thousand people a year, as an average of the ten years from the report on. Correction in points a year: above 0 our index of contributors is slowed down. The last two columns: first → second version.

| Report | Published | Edition | Migration: ours | office | taken | Correction: first | second | Contributors after 10 years, % | Pensions in points, % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | 2006-03-09 | 10 | 216 | 236 | 226 | -0.49 | -0.57 | 10.6 → 11.4 | 7.5 → 3.9 |
| 2006 | 2006-12-05 | 11 | 196 | 125 | 160 | -0.48 | -0.55 | 9.9 → 10.0 | 6.0 → 3.4 |
| 2007 | 2007-11-22 | 11 | 171 | 135 | 153 | -0.44 | -0.32 | 8.1 → 6.4 | 5.6 → 2.4 |
| 2008 | 2008-11-21 | 11 | 151 | 143 | 147 | -0.14 | 0.07 | 4.3 → 1.9 | 6.0 → 2.7 |
| 2009 | 2009-11-20 | 12 | 121 | 82 | 101 | 0.02 | 0.18 | 2.1 → 0.1 | 5.9 → 3.5 |
| 2010 | 2010-11-29 | 12 | 101 | 99 | 100 | -0.08 | 0.00 | 3.3 → 2.3 | 6.7 → 4.4 |
| 2011 | 2011-11-16 | 12 | 107 | 113 | 110 | 0.02 | 0.08 | 1.5 → 0.8 | 5.3 → 2.7 |
| 2012 | 2012-11-29 | 12 | 136 | 124 | 130 | 0.23 | 0.28 | -0.3 → -1.2 | 7.1 → 4.7 |
| 2013 | 2013-11-20 | 12 | 174 | 132 | 153 | 0.27 | 0.21 | -0.5 → -0.6 | 9.4 → 7.1 |
| 2014 | 2014-11-20 | 12 | 216 | 138 | 177 | 0.36 | 0.27 | -0.4 → -0.5 | 11.7 → 9.7 |
| 2015 | 2015-11-30 | 13 | 271 | 260 | 265 | 0.54 | 0.47 | -1.1 → -0.7 | 9.7 → 7.3 |
| 2016 | 2016-12-02 | 13 | 404 | 225 | 314 | 0.68 | 0.58 | -0.5 → -1.0 | 11.1 → 9.1 |
| 2017 | 2017-11-30 | 13-2017 | 414 | 265 | 339 | 0.76 | 0.51 | -1.3 → 0.0 | 9.1 → 7.0 |
| 2018 | 2018-12-03 | 13-2017 | 415 | 235 | 325 | 0.67 | 0.45 | -0.9 → -0.1 | 10.7 → 9.2 |
| 2019 | 2019-12-03 | 14 | 412 | 269 | 341 | 0.56 | 0.29 | -0.7 → 1.1 | 8.7 → 7.2 |
| 2020 | 2020-12-01 | 14 | 398 | 253 | 326 | 0.62 | 0.21 | -2.8 → 0.4 | 9.1 → 8.2 |
| 2021 | 2021-12-01 | 14 | 369 | 240 | 304 | 0.44 | 0.10 | -2.4 → 0.4 | 8.2 → 8.2 |
| 2022 | 2022-12-01 | 14 | 361 | 229 | 295 | 0.29 | 0.06 | -1.9 → -0.3 | 13.1 → 14.3 |
| 2023 | 2023-11-30 | 15 | 535 | 358 | 446 | 0.20 | -0.03 | 0.3 → 1.6 | 14.2 → 13.6 |
| 2024 | 2024-12-02 | 15 | 556 | 335 | 446 | 0.20 | 0.19 | 0.1 → -1.1 | 12.4 → 13.0 |
| 2025 | 2025-11-28 | 15 | 541 | 323 | 432 | 0.12 | 0.26 | 0.6 → -2.1 | 12.8 → 13.8 |

The report of 2022 came out one day before the 15th edition and that of 2025 thirteen days before the 16th. So they take the edition before.

## What the old editions do not print, and what stands in

From the office's own first day our reading of each old edition gives the people of 20 to 64 and of 65 and older that it printed, within 0.6% for up to 20 years, the 15th within 0.9% (`second.test.ts`). So the gaps matter
little.

| Edition | Not in our figures | What stands in |
| --- | --- | --- |
| all | death rates by age | rates of the years of its life table in our figures. They fall by one share a year below 65 and another from 65 on, so that its life expectancy at birth and at 65 comes out in its last year |
| 11th | life expectancy at 65 | that at 60, so the two shares meet at 60 |
| update of 2017 | life expectancy at 65; the years of its life table | that of the 13th, which has nearly the same at birth; 2013 to 2015, the three years before its start |
| update of 2017 | births per woman before 2060 | the level of 2015 goes on. The edition calls them nearly constant |
| 10th to 13th | ages of the migrants | all registered moves from 1995 to the start of the edition. The reports say only that they follow past moves, whose ages were very stable ([13th, PDF page 42](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00001975/5124204159004.pdf)) |
| 14th | their numbers | moves of 2011 to 2013, the years it names ([PDF page 45](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00002963/5124204199004.pdf)) |
| 15th | their numbers | moves of 2018, 2019 and 2021, which it names for 2025 on ([web page, chapter on migration](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsvorausberechnung/begleitheft.html)). For 2023 and 2024 it had more women and children from Ukraine |

- Where an edition names no single middle, two variants or the only one stand for it ([OFFICE.md](../people/OFFICE.md), section 1). Between the years it prints we draw straight lines.
- Births per woman of the 11th to 13th edition come from the office's review of 2016, so they were printed after some of the reports. They change nobody above 15 within 15 years.

## The ranges for the new predictions

Made in the same way as for the first version ([past-misses.ts](past-misses.ts)): points of all past misses, taken to grow with the root of the years ahead, then widened until 80% of the cases left out are inside. The last three
columns are the misses to expect 2, 4 and 9 years ahead, that is in 2028, 2030 and 2035:

| Version |  | Way | Up to years ahead | Widened | Held with misses known then, % | 2 years | 4 years | 9 years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| first | Pension value, % | all years by root | 13 | 1.10 | 74 | -3.2 to 1.0 | -4.5 to 1.5 | -6.8 to 2.2 |
| first | Covering rate, points | all years by root | 12 | 1.50 | 80 | -0.40 to 0.86 | -0.57 to 1.22 | -0.86 to 1.83 |
| first | Level, points | all years by root | 12 | 1.25 | 90 | -1.13 to 0.65 | -1.59 to 0.92 | -2.39 to 1.38 |
| second | Pension value, % | all years by root | 13 | 1.05 | 75 | -2.8 to 1.1 | -4.0 to 1.5 | -6.0 to 2.3 |
| second | Covering rate, points | all years by root | 12 | 1.55 | 88 | -0.52 to 0.85 | -0.73 to 1.20 | -1.10 to 1.80 |
| second | Level, points | all years by root | 12 | 1.25 | 90 | -1.00 to 0.64 | -1.41 to 0.90 | -2.11 to 1.35 |

The way was chosen with all outcomes known, and so was the method. Expect them to be too narrow: for the first version ranges chosen beforehand held in 53 and 31% of the cases instead of 80%.

## What weakens this

- Figures on people and employees are today's, not those of the time. The office's editions are as printed then.
- Neighbouring reports share the same surprises. The eleven or twelve stretches of ten years count as about two cases.
- Points per person still come from a profile that uses one year of our own population forecast, as in the first version. That is one year only.
