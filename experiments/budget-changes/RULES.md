# Budget changes and growth: rules, fixed on 26 December 2026 before any data was loaded

**Cases.** 324 recorded tax rises and spending cuts in 31 economies, 1978 to 2020, each with its size in % of GDP and its split into taxes and spending (Adler and others, IMF working paper 24/210; see
[note](../../research/data-sources/fiscal-change-records.md)). The IMF's terms need permission for commercial use and are unclear on republishing, so the list itself stays out of git (`data/`, ignored): a script reads it from the paper. Our
own results are in git.

**Outcome.** Growth of real GDP in the year of the measure, and growth over that year and the next together. World Bank, today's figures.

**Split.** By country, rich countries and Latin America each on their own (`experiments/split.ts`, name `budget-changes`).

**What would have been expected without the measure ("no effect").** Learned on the years without any recorded measure in the learning countries, by least squares: growth of the year before, the country's average growth of the ten
years before, and how far the other countries of the same group were above or below their own ten-year average in that year (the country itself left out).

**Versions,** each adds an effect in proportion to the size of the measure, learned on the learning countries:

1. the same effect everywhere;
2. one effect for measures that are mostly taxes, one for those that are mostly spending;
3. one effect after a weak year (growth of the year before below the ten-year average by more than one standard deviation of the country), one otherwise;
4. one effect for rich countries, one for Latin America;
5. two effects as in 3, halfway drawn to the common effect of 1.

**Choice:** the smallest average miss in the choosing countries, both outcomes counting the same, each divided by "no effect". **Rivals in the locked part:** "no effect" and version 1 (if version 1 is chosen, only "no effect").
**Shown as well:** the size of the effect with its standard error; the result without 2010 to 2013 in Europe, which everybody knows; what earlier studies said (`node tools/find.mjs austerity`).

## Additions, 26 December 2026, after the data was collected and before any result

1. **Countries and cases in each part** (`parts.csv`, drawn once with `split.ts`):

   | Part | Rich countries | Cases | Latin America and the Caribbean | Cases |
   | --- | --- | --- | --- | --- |
   | learn | AU DE GB IT JP NL PT SE US | 130 | CL CO DO EC GT JM PY | 44 |
   | choose | AT CA DK ES | 54 | BR CR MX UY | 22 |
   | locked | BE FI FR IE | 57 | AR BO PE | 10 |

2. **Years.** Growth: 1968 to 2023 for all 31 economies, no gaps. Cases: rich countries 1978 to 2019, Latin America 1989 to 2016.
3. **317 cases instead of 324.** The IMF's site refused our script. The rich countries' cases come from an openly licensed copy of the 2024 list that ends in
   2019. Latin America comes from the older list of 2018, from papers of its makers and a table of the Banque de France, and ends in 2016. Missing: one rich
   case and six in Latin America ([SOURCES.md](SOURCES.md)).
4. **Where the list ends, nothing is known.** 2020 in the rich countries and 2017 to 2020 in Latin America count neither as cases nor as years without a
   measure. The same holds for all years before 1978 (rich) and 1989 (Latin America) and after 2020. Growth in these years is used only for the averages of
   earlier years and for the second year of an outcome. Chile's known step of 2017 is left out for the same reason.
5. **Years without a recorded measure** inside these limits: 248 rich and 152 Latin American country-years in the learning countries. "No effect" is learned
   on them.
6. **"The other countries of the same group"** are always the learning and choosing countries of the group, without the country itself, also when a locked
   country is scored. Otherwise the locked outcomes would be needed for learning.
7. **Mostly taxes or mostly spending:** the part with the larger amount decides, signs left aside. If both are equal (6 cases, 3 in each group), the case
   counts as taxes.
8. **Minus signs stay.** 18 cases loosened the budget. They are in the original list and count with their sign.
9. **Few locked cases in Latin America:** 10 cases in 3 countries. A result for that group alone will be weak and has to be shown as such.
10. **If somebody downloads the IMF's file by hand** before the scoring, the seven missing cases may be added and the limits of point 4 moved to 2020. After
    the scoring, nothing is added.
11. **Growth over two years** (decided by the lead on the same day, before any result). A year counts as "without a measure" only if the next one is without a measure too. For a case the size is that of both years together, because
    second steps were mostly announced with the first. A case whose second year lies beyond the end of the list is scored for one year only.
12. **Averages.** Within a year all cases count the same, and every year counts once. The two outcomes count the same.
