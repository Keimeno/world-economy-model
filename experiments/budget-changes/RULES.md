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
