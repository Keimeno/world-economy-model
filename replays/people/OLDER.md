# Too many older people in the German forecast: why, and does a better rule exist?

Part D of [replays/work/RULES.md](../work/RULES.md). Code: `older.ts`. Tables are printed by `node replays/people/older.ts causes`, `open`, `check`, and `older.test.ts` compares them with this page.

## Result

- **Why Germany:** in forecasts from 2005 on, almost half of the miss at 85 and older is the count, not the people. The census of 2011 found 4.6% fewer of them than the old count, among men 11.6% fewer. The rest is that death
  rates fell more slowly than learned. At 65 to 84 the count explains two fifths, death rates three fifths. Migration adds little on average, but not always: 0.9 of the 2.4 points at 65 to 84 for 2015, seen from 2005.
  Without the outcomes after Covid the count explains more than half at 85 and older (4.0 of 7.1 points).
- **A better rule:** the written rule picks "15 years, keeps 0.98, no drift". It is better in the open part (4.08% against 4.11%) and in the check (3.59% against 3.69%), so by the rule it replaces the version in use. **But
  the gain is too small to tell from chance** (0.7% with a standard error of 1.7%, then 2.9% with 2.4%), and in the check all of it comes from outcomes of 2025, after Covid.
  The choice also hangs on the starting years: with every year from 1980 to 2000 instead of every fifth, the version in use wins the open part ([section 8](#8-checked-by-a-second-agent)).
- **It does not solve the German problem.** The German miss in the check goes from 6.0% to 5.3%.
- **The drift of the count failed.** Learned from earlier censuses it makes the forecast worse, in the open part and in the check, in all nine pairs. In the check it helps Germany a little on
  average (from 6.0% to 5.7%), at 85 and older only.
- **Ranges** hold in 66% and 77% of the check instead of 80%, for Germany in 0% and 13%.

## 1. Rules of the test, written on 26 December 2026 before any version was run

**Known when this was written:** the tables of [blocks/people](../../blocks/people/README.md), which already hold the averages of the version in use, also for later starts; that German counts fell by 1.2% at 65 to 84
and by 4% at 85 and older at the census of 2011; and that a fall of death rates that slows down by 1 to 5% a year came out worse on early starts, measured in another way. No version with a drift had been run.

**Cases.** Every place and start with ten years of deaths before it, as in `replay.ts`. France counts once.

| Part | Starts | Outcomes | Used for |
| --- | --- | --- | --- |
| Open | 1980, 1985, 1990, 1995, 2000 | up to 2014 | choosing |
| Check | 2005, 2010, 2015, 2020 | from 2015 on | scored after the choice is written below |

**The 18 versions** are all combinations of three things. Everything else stays as in `SETTINGS` of `blocks/people/learn.ts`.

1. **Years:** the fall of death rates is learned from the last 10, 15 or 20 years (`fallYears`).
2. **Fading:** the yearly fall is 1, 0.98 or 0.96 of that of the year before. The last year with known deaths has the learned fall in full, the first year after it already has 0.98 or 0.96 of it. After `h` years the
   rates have fallen by the learned yearly fall times `k + k^2 + ... + k^h`.
3. **Drift of the count:** left out, or taken into account like this:
   - *Which censuses.* A list of the census days of every country: up to the round of 2000 from the
     [United States Census Bureau](https://webarchive.library.unt.edu/eot2008/20081105041250mp_/http:/www.census.gov/ipc/www/cendates/files/cenall.pdf) (PDF pages 2 to 7), from 1990 on also from the
     [United Nations](https://unstats.un.org/unsd/demographic-social/census/censusdates/). Typed by hand into `older.ts`. A census counts from the first 1 January on or after its day. If Eurostat marks a new way of
     counting up to two years before or after that, its year is taken instead: Germany 2011 and not 2012. Marked breaks without a census near them are no census.
   - *What a census corrected.* People counted on the first 1 January after it, against those expected from the count one year before, minus deaths of the year, with everybody one year older. From the logarithm of
     this ratio the usual one is taken off: its average over the last ten ordinary years before (at least five), because people also move. Men and women together, in three groups: 45 to 64, 65 to 84, 85 and older.
   - *Drift per year.* All corrections of the same country known at the start, added up, divided by all the years between those censuses and the ones before them. Plus and minus count the same.
     A country without one that can be worked out has no drift. A census is known if its first 1 January is not after the start, as everywhere in this block.
   - *Comparing with counts.* The forecast moves the counted people forward, as now, so up to the next census nothing changes. At the first 1 January after a census later than the start, every age is corrected by the
     drift per year times the years since the census before (between the middles of the groups, 55, 75 and 90, the drift goes in a straight line), and death rates rise by the same share, because the same deaths then
     fall on fewer people. Then the count drifts anew. **The day of the next census is given to the forecast, its result is not.** Censuses are planned years ahead, but a forecast of 1990 could not know it.

"In use" is: 20 years, kept whole, no drift.

**Score.** For each case the distance from the count that came, in percent of it, at 65 to 84 and at 85 and older. Averaged so that every starting year counts once, over all cases 5 to 20 years ahead; then the average
of the two groups. The lowest number on the open part wins. If two are equal to a thousandth of a point, the one nearer to the version in use is taken: first without drift, then more years, then less fading.

**Replaced** is the version in use only if the winner also has the lower score in the check. No nineteenth version. Germany is one country among the others in both parts, and is shown on its own as well.

**Ranges.** 80% ranges of the winner, made as in `blocks/people/ranges.ts`. The drift adds nothing to them.

**The causes in Germany** are worked out by putting what really happened into the forecast in use, one thing after the other. Death rates: those of each year instead of the forecast ones. Migration at all ages: what each
year showed instead of the learned average; in the year before a census the registered moves. What is then still missing against the count is what censuses corrected. Death rates and migration are put in in both orders and
averaged, because the order matters a little. In the year before a census the death rates are worked out on the old count.

*Added after the causes were first printed and before the open part was run:* after a census the same deaths fall on fewer people, so measured death rates jump although nobody dies more often. The first table counted that as
"death rates". It is now a part of its own, found by letting the old count run on after the census with all deaths and moves. The rules of the 18 versions did not change.

## 2. The choice, 26 December 2026, after the open part and before the check

326 cases, 26 places. The simple rule of `replay.ts` misses 4.38% and 10.78%, on average 7.582%.

| Version | 65 to 84 | 85 and older | Average | Germany, 65 to 84 | Germany, 85 and older | Germany, average |
| --- | --- | --- | --- | --- | --- | --- |
| 20 years, kept whole, no drift | 1.99% | 6.23% | 4.113% | 1.29% | 3.71% | 2.50% |
| 20 years, keeps 0.98, no drift | 2.05% | 6.15% | 4.099% | 1.49% | 4.81% | 3.15% |
| 20 years, keeps 0.96, no drift | 2.13% | 6.30% | 4.216% | 1.76% | 5.89% | 3.83% |
| 15 years, kept whole, no drift | 2.03% | 6.28% | 4.154% | 0.98% | 2.54% | 1.76% |
| 15 years, keeps 0.98, no drift | 2.07% | 6.10% | 4.083% | 1.17% | 3.77% | 2.47% |
| 15 years, keeps 0.96, no drift | 2.13% | 6.20% | 4.168% | 1.42% | 4.91% | 3.17% |
| 10 years, kept whole, no drift | 2.12% | 6.53% | 4.326% | 0.71% | 1.67% | 1.19% |
| 10 years, keeps 0.98, no drift | 2.13% | 6.20% | 4.163% | 0.84% | 2.85% | 1.85% |
| 10 years, keeps 0.96, no drift | 2.18% | 6.17% | 4.173% | 1.08% | 3.94% | 2.51% |
| 20 years, kept whole, with drift | 2.02% | 7.06% | 4.542% | 1.29% | 3.71% | 2.50% |
| 20 years, keeps 0.98, with drift | 2.09% | 7.07% | 4.579% | 1.49% | 4.81% | 3.15% |
| 20 years, keeps 0.96, with drift | 2.18% | 7.24% | 4.712% | 1.76% | 5.89% | 3.83% |
| 15 years, kept whole, with drift | 2.05% | 6.98% | 4.514% | 0.98% | 2.54% | 1.76% |
| 15 years, keeps 0.98, with drift | 2.10% | 6.96% | 4.533% | 1.17% | 3.77% | 2.47% |
| 15 years, keeps 0.96, with drift | 2.17% | 7.13% | 4.651% | 1.42% | 4.91% | 3.17% |
| 10 years, kept whole, with drift | 2.17% | 7.17% | 4.672% | 0.71% | 1.67% | 1.19% |
| 10 years, keeps 0.98, with drift | 2.17% | 6.97% | 4.568% | 0.84% | 2.85% | 1.85% |
| 10 years, keeps 0.96, with drift | 2.22% | 7.05% | 4.634% | 1.08% | 3.94% | 2.51% |

**Chosen on the open part: 15 years, keeps 0.98, no drift.** Its average miss is 4.083% against 4.113% of the version in use: 0.7% better, with a standard error of 1.7%. That is no more than chance. The rule says
"lowest", so it is the choice.

- The drift makes the forecast worse in all nine pairs, by 0.3 to 0.5 points on average, nearly all of it at 85 and older.
- The drift says nothing about Germany here: after 1988 the next census on a day in the open part would be 2011, and no outcome of the open part lies between 2011 and 2014.

By the year of the outcome (added after the check):

| Outcome | Cases | 20 years, kept whole, no drift: 65 to 84 | 20 years, kept whole, no drift: 85 and older | 15 years, keeps 0.98, no drift: 65 to 84 | 15 years, keeps 0.98, no drift: 85 and older |
| --- | --- | --- | --- | --- | --- |
| 1985 | 15 | 0.91% | 4.66% | 0.95% | 4.61% |
| 1990 | 33 | 1.31% | 5.31% | 1.32% | 5.09% |
| 1995 | 52 | 1.88% | 4.95% | 1.91% | 4.62% |
| 2000 | 74 | 2.27% | 7.59% | 2.30% | 7.24% |
| 2005 | 85 | 2.29% | 7.25% | 2.40% | 6.95% |
| 2010 | 67 | 2.62% | 6.63% | 2.83% | 6.91% |

## 3. The check, 26 December 2026, after the choice

282 cases, 39 places. The simple rule misses 3.13% and 9.45%, on average 6.286%.

| Version | 65 to 84 | 85 and older | Average | Germany, 65 to 84 | Germany, 85 and older | Germany, average |
| --- | --- | --- | --- | --- | --- | --- |
| 20 years, kept whole, no drift | 1.62% | 5.76% | 3.691% | 3.12% | 8.87% | 5.99% |
| 20 years, keeps 0.98, no drift | 1.60% | 5.60% | 3.599% | 2.84% | 7.77% | 5.30% |
| 20 years, keeps 0.96, no drift | 1.59% | 5.55% | 3.572% | 2.59% | 6.81% | 4.70% |
| 15 years, kept whole, no drift | 1.61% | 5.85% | 3.728% | 3.11% | 8.82% | 5.96% |
| 15 years, keeps 0.98, no drift | 1.57% | 5.60% | 3.586% | 2.83% | 7.70% | 5.26% |
| 15 years, keeps 0.96, no drift | 1.56% | 5.47% | 3.516% | 2.57% | 6.72% | 4.65% |
| 10 years, kept whole, no drift | 1.64% | 6.00% | 3.817% | 3.04% | 8.47% | 5.75% |
| 10 years, keeps 0.98, no drift | 1.58% | 5.58% | 3.577% | 2.76% | 7.35% | 5.05% |
| 10 years, keeps 0.96, no drift | 1.55% | 5.41% | 3.480% | 2.50% | 6.38% | 4.44% |
| 20 years, kept whole, with drift | 1.79% | 6.29% | 4.039% | 3.39% | 7.91% | 5.65% |
| 20 years, keeps 0.98, with drift | 1.77% | 6.16% | 3.966% | 3.11% | 6.81% | 4.96% |
| 20 years, keeps 0.96, with drift | 1.77% | 6.14% | 3.952% | 2.86% | 5.85% | 4.36% |
| 15 years, kept whole, with drift | 1.77% | 6.37% | 4.068% | 3.39% | 7.86% | 5.62% |
| 15 years, keeps 0.98, with drift | 1.73% | 6.16% | 3.946% | 3.10% | 6.74% | 4.92% |
| 15 years, keeps 0.96, with drift | 1.73% | 6.07% | 3.896% | 2.85% | 5.77% | 4.31% |
| 10 years, kept whole, with drift | 1.77% | 6.37% | 4.070% | 3.32% | 7.51% | 5.41% |
| 10 years, keeps 0.98, with drift | 1.72% | 6.01% | 3.866% | 3.03% | 6.39% | 4.71% |
| 10 years, keeps 0.96, with drift | 1.70% | 5.87% | 3.785% | 2.78% | 5.43% | 4.10% |

**The choice is better than the version in use:** 3.586% against 3.691%, 2.9% better with a standard error of 2.4%, from four starting years. By the written rule it replaces it. What speaks against reading much into it:

- **All of the gain comes from outcomes of 2025.** For those of 2015 and 2020 it is a little worse at 85 and older, and about even at 65 to 84. They are the only ones after Covid, and a rule with a slower
  fall gains from years with more deaths.
- It is better in 25 of 39 places in the check, but only in 12 of 26 in the open part.
- At 65 to 84 it was worse than the version in use in the open part (2.07% against 1.99%). It won at 85 and older.
- Measured as in `settings.test.ts` (every age from 20 on, every number of years ahead counting the same, against the simple rule, outcomes up to 2020) it is 0.9% worse than the version in use on starts up to 2000:
  0.651 against 0.645.
- The lowest in the check would have been "10 years, keeps 0.96, no drift". It is not the choice, because it was not the lowest before.

| Outcome | Cases | 20 years, kept whole, no drift: 65 to 84 | 20 years, kept whole, no drift: 85 and older | 15 years, keeps 0.98, no drift: 65 to 84 | 15 years, keeps 0.98, no drift: 85 and older |
| --- | --- | --- | --- | --- | --- |
| 2015 | 60 | 1.09% | 4.16% | 1.12% | 4.20% |
| 2020 | 92 | 1.57% | 4.25% | 1.55% | 4.32% |
| 2025 | 130 | 2.26% | 7.53% | 2.17% | 7.22% |

## 4. Ranges

80% ranges, every starting year counting once.

| Part | Version | Places | Cases | 65 to 84: held | width | 85 and older: held | width |
| --- | --- | --- | --- | --- | --- | --- | --- |
| open | 20 years, kept whole, no drift | all | 326 | 78% | 7.4% | 85% | 22.0% |
| open | 20 years, kept whole, no drift | Germany | 17 | 75% | 4.0% | 100% | 16.1% |
| open | 15 years, keeps 0.98, no drift | all | 326 | 77% | 7.4% | 84% | 22.0% |
| open | 15 years, keeps 0.98, no drift | Germany | 17 | 80% | 4.0% | 100% | 16.1% |

| Part | Version | Places | Cases | 65 to 84: held | width | 85 and older: held | width |
| --- | --- | --- | --- | --- | --- | --- | --- |
| check | 20 years, kept whole, no drift | all | 282 | 64% | 4.7% | 72% | 16.0% |
| check | 20 years, kept whole, no drift | Germany | 9 | 0% | 2.5% | 13% | 12.1% |
| check | 15 years, keeps 0.98, no drift | all | 282 | 66% | 4.7% | 77% | 16.0% |
| check | 15 years, keeps 0.98, no drift | Germany | 9 | 0% | 2.6% | 13% | 12.1% |

The choice hardly changes the ranges. In the check they are too narrow for all countries together as well: the target is 70 to 90%, and at 65 to 84 they miss it with both versions. The higher shares in the README of the
block are for starts of 2005 and 2010 only and count outcomes before 2015 too. For Germany not a single outcome from 2015 on lay in the range at 65 to 84.

## 5. The causes in Germany

Forecast in use against the count, in percent of the count. The four causes add up to the whole.

- **Census, people:** those whom the censuses of 2011 and 2022 took out, as far as they would still be alive.
- **Census, death rates:** after a census the same deaths fall on fewer people, so death rates are higher although nobody dies more often.
- **Death rates fell slower:** the rest of the surprise in death rates, Covid included.
- **Migration:** moves, and errors in the figures of ordinary years.

| Age | Outcomes | Whole miss | Census, people | Census, death rates | Death rates fell slower | Migration |
| --- | --- | --- | --- | --- | --- | --- |
| 65 to 84 | 2015 to 2025 | +3.1% | +1.1% | +0.2% | +1.8% | +0.0% |
| 65 to 84 | 2015 and 2020 | +2.2% | +0.8% | +0.1% | +0.9% | +0.4% |
| 85 and older | 2015 to 2025 | +8.9% | +1.5% | +2.6% | +4.4% | +0.4% |
| 85 and older | 2015 and 2020 | +7.1% | +1.1% | +2.9% | +2.7% | +0.4% |

| From | For | Age | Forecast, thousands | Counted | Whole miss | Census, people | Census, death rates | Death rates fell slower | Migration |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | 2010 | 65 to 84 | 15092 | 15033 | +0.4% | +0.0% | +0.0% | -0.1% | +0.5% |
| 2005 | 2010 | 85 and older | 1894 | 1869 | +1.3% | +0.0% | +0.0% | +1.2% | +0.2% |
| 2005 | 2015 | 65 to 84 | 15296 | 14941 | +2.4% | +1.2% | +0.1% | +0.1% | +0.9% |
| 2005 | 2015 | 85 and older | 2323 | 2148 | +8.1% | +2.0% | +3.4% | +2.3% | +0.4% |
| 2005 | 2020 | 65 to 84 | 16346 | 15704 | +4.1% | +1.3% | +0.3% | +1.3% | +1.2% |
| 2005 | 2020 | 85 and older | 2694 | 2387 | +12.9% | +1.4% | +5.1% | +5.3% | +1.0% |
| 2005 | 2025 | 65 to 84 | 17200 | 15979 | +7.6% | +2.3% | +0.4% | +4.1% | +0.8% |
| 2005 | 2025 | 85 and older | 3610 | 3026 | +19.3% | +2.4% | +6.1% | +9.5% | +1.3% |
| 2010 | 2015 | 65 to 84 | 15198 | 14941 | +1.7% | +1.2% | +0.1% | +0.3% | +0.0% |
| 2010 | 2015 | 85 and older | 2275 | 2148 | +5.9% | +2.0% | +3.4% | +0.5% | +0.0% |
| 2010 | 2020 | 65 to 84 | 16193 | 15704 | +3.1% | +1.3% | +0.3% | +1.6% | -0.0% |
| 2010 | 2020 | 85 and older | 2641 | 2387 | +10.6% | +1.4% | +5.1% | +3.7% | +0.4% |
| 2010 | 2025 | 65 to 84 | 16975 | 15979 | +6.2% | +2.3% | +0.4% | +4.3% | -0.7% |
| 2010 | 2025 | 85 and older | 3566 | 3026 | +17.9% | +2.4% | +6.1% | +8.9% | +0.4% |
| 2015 | 2020 | 65 to 84 | 15858 | 15704 | +1.0% | +0.0% | +0.0% | +0.9% | +0.1% |
| 2015 | 2020 | 85 and older | 2448 | 2387 | +2.6% | +0.0% | +0.0% | +2.3% | +0.3% |
| 2015 | 2025 | 65 to 84 | 16594 | 15979 | +3.8% | +0.8% | +0.1% | +3.3% | -0.3% |
| 2015 | 2025 | 85 and older | 3308 | 3026 | +9.3% | +1.4% | +0.5% | +7.2% | +0.2% |
| 2020 | 2025 | 65 to 84 | 16245 | 15979 | +1.7% | +0.8% | +0.1% | +1.2% | -0.4% |
| 2020 | 2025 | 85 and older | 3165 | 3026 | +4.6% | +1.4% | +0.5% | +2.7% | +0.1% |

Yearly fall of death rates, learned at the start and what came up to 2019, before Covid, both on the old count:

| Start | 65 to 84: learned | came | 85 to 94: learned | came |
| --- | --- | --- | --- | --- |
| 1995 | 2.2% | 2.0% | 1.3% | 1.1% |
| 2005 | 2.5% | 1.6% | 1.5% | 1.0% |
| 2010 | 2.7% | 1.1% | 1.6% | 1.0% |
| 2015 | 2.7% | 0.6% | 1.6% | 0.6% |

What our reckoning says the censuses corrected (first 1 January after the census, beyond the usual change of a year):

| Country | First 1 January after the census | Years since the one before | 45 to 64 | 65 to 84 | 85 and older |
| --- | --- | --- | --- | --- | --- |
| DE | 1988 | 17 | +0.8% | +0.2% | -0.6% |
| DE | 2011 | 23 | -1.6% | -1.2% | -4.6% |
| DE | 2023 | 12 | -0.1% | -0.5% | -1.1% |

### What the statistics office says

**Census of 2011.** Its own two counts of 31 December 2010 can be compared age by age. Thousands of people, read from the text with a script, sums checked against the printed ones (they fit to 0.2):

| Age | Old count | Counted back from the census | Difference | Men | Women |
| --- | --- | --- | --- | --- | --- |
| 65 to 84 | 14,892.6 | 14,714.9 | -1.2% | -1.6% | -0.9% |
| 85 and older | 1,951.8 | 1,861.5 | -4.6% | -11.6% | -2.0% |

Old: [population 2010](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEHeft_derivate_00003960/2010130107004.pdf), PDF page 19. New:
[counted back, 1991 to 2011](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEHeft_derivate_00027293/5124105119004_akt07102016.pdf), PDF page 38, the same figures as Eurostat's for 1 January 2011.

- [General life table 2010/12](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00001524/5126205129004.pdf), PDF pages 20 to 23: the old count was too high in most years of birth,
  more for men than for women. Death rates on the new count are higher at every age; above 90 by up to 5% for women and up to 8% for men, and that against values already smoothed. Life expectancy at 60 is
  0.19 years lower for men and 0.07 for women.
- [Article of 2015](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00001182/ErmittlungEinwohnerzahlen_042015.pdf), PDF pages 12 and 13: after more than 20 years the count was off by 1.9% in
  all, and in number of people there is hardly any difference among older years of birth. True in heads, but at 85 and older it is a large share.
- [Counted back](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEHeft_derivate_00027293/5124105119004_akt07102016.pdf), PDF page 3: when the tax number came in, in 2008 to 2010, many people who only existed on
  paper were found and booked as having left the country. So a part of the correction sits in our column "migration".

**Census of 2022.** [Article of December 2025](https://www.destatis.de/DE/Methoden/WISTA-Wirtschaft-und-Statistik/2025/06/fortschreibung-rueckrechnung-bevoelkerungszahlen-zensus-062025.pdf?__blob=publicationFile&v=3),
31 December 2022, table on PDF page 8: 0.8% fewer people at 60 to 84 and 1.2% fewer at 85 and older (men 3.2%, women 0.2%; foreigners 16.2%). PDF page 6 gives a guess at the reason: more of them have moved abroad without
telling the office, or have died there.

## 6. If the choice is accepted

Nothing in `blocks/` was changed. These lines would have to:

- `blocks/people/learn.ts`: line 13, `fallYears: 15`; a new setting `fallKept: 0.98` below it; line 68, `kept: settings.fallKept` in `longevity`.
- `blocks/people/project.ts`: a field `kept` in `Path.longevity` (lines 7 to 17); in `deathRates` (lines 50 to 53) `fall * ahead` becomes `fall * (kept + kept^2 + ... + kept^ahead)`.
- Everything that writes a `Path` itself says `kept: 1`: the path of the statistics office in `cases/de/people.ts` and `project.test.ts`. `longevityOf` in `views/long-run.ts` works out its fall for a constant one, so it needs 1 too.
- `settings.test.ts` would need a step for `fallKept`, and by its own measure "kept whole" is better by more than a thousandth. So that test would fail, and its measure has to be settled first.
- All tables in the README of the block and results built on it change.

Germany from 2026 on, millions of people:

| 1 January | 20 years, kept whole, no drift: 65 to 84 | 20 years, kept whole, no drift: 85 and older | 15 years, keeps 0.98, no drift: 65 to 84 | 15 years, keeps 0.98, no drift: 85 and older |
| --- | --- | --- | --- | --- |
| 2031 | 18.00 (17.90 to 18.09) | 3.10 (3.01 to 3.19) | 17.99 (17.89 to 18.09) | 3.10 (3.01 to 3.19) |
| 2036 | 19.30 (19.06 to 19.54) | 3.09 (2.90 to 3.28) | 19.28 (19.04 to 19.51) | 3.08 (2.89 to 3.27) |
| 2041 | 18.82 (18.43 to 19.19) | 3.46 (3.17 to 3.76) | 18.76 (18.37 to 19.14) | 3.43 (3.14 to 3.72) |
| 2046 | 18.07 (17.52 to 18.59) | 4.03 (3.61 to 4.46) | 17.96 (17.41 to 18.49) | 3.95 (3.54 to 4.38) |

## 7. What weakens this

- The check is not untouched: averages of the version in use for later starts stood in the README, and that the forecasts were too high in Germany was the reason for the test.
- Starts of 2015 and 2020 are used here because Part D asks for them. The README of the block kept them locked until the final test of the pension forecast, which has been run
  ([result](../de-pensions/results/locked.md)).
- Figures are today's, "revised since". Many countries corrected their old counts after a census, so their drift no longer shows. Our versions with drift could learn from it only where the jump was left in.
- Censuses before 1965 were left out of the list (but for Iceland), so what a census around 1970 corrected was not worked out. Noticed after the check. With them the best version with drift reaches 4.322% in the open part, still
  behind 4.083%, so the choice stays the same. In the check all nine stay worse than the same version without drift.
- The drift of Germany is learned from 1987 for starts of 2005 and 2010, when only the West was counted. That census found hardly any error, so nothing warned of 2011.
- The averages that decide are ruled by 85 and older, where misses are three times as large.
- A split into causes depends a little on the order. "Census, death rates" assumes that people who only exist on paper never die in the old count.

## 8. Checked by a second agent

26 December 2026. A second program (Python, written from the rules above, using none of the project's code) read the same files and the same list of census years. It is not in the repository.

**Calculated again, and the same:**

- All 18 versions in both parts: 326 and 282 cases, every average in both tables of sections 2 and 3, Germany's too. Also the simple rule, the ranges (held and width) of the choice and the version in use, Germany's middle for
  2031 to 2046, the 0.651 against 0.645 of the block's own measure, and the 4.322% with censuses before 1965.
- The office's two counts of 31 December 2010, read again from both papers: -1.2% (men -1.6%, women -0.9%) and -4.6% (men -11.6%, women -2.0%). The table for 2022 was compared with the paper.
- **Order of work.** Part D of the rules is in git since 02:51 and was not changed. The log of the first agent shows: section 1 written at 02:58, the 18 versions and all starting years in the code at 03:00, then the open part, then
  the choice, then the check. No version was added, dropped or changed. The one later addition to section 1 is the one marked there.
- **Averages.** Every starting year counts once, as the rule says.

**Later knowledge.** Every forecast was made again from files cut off at its start. All versions without drift stay the same to the last digit, and in the open part those with drift too. In the check some versions
with drift change by up to 1% (Czechia, Germany, Greece, Italy; hardly France and Poland), because a mark set later moves the year of a census. The choice is not touched by this.

**The causes, by another way.** Followed were the people themselves: those aged 65 to 84 in 2015 were 55 to 74 on 1 January 2005. No death rates of what came are needed, only counts,
registered deaths and moves. Thousands of people:

| Step | Forecast | What came | Adds to the miss |
| --- | --- | --- | --- |
| Aged 55 to 74 on 1 January 2005 | 18,499 | 18,499 | 0 |
| Deaths in ten years | -3,249 | -3,244 | -5 |
| Moves in ten years | +45 | -111 | +156 |
| Taken out by the census of 2011 | 0 | -204 | +204 |
| Aged 65 to 84 on 1 January 2015 | 15,296 | 14,941 | +355 |

- In percent of the count: census 1.4, deaths 0.0, moves 1.0, together 2.4. The table of section 5 has census 1.2 + 0.1, death rates 0.1, migration 0.9. The split is right. The small differences are people who left or were
  taken out and would have died by 2015: here they count in full.
- At 85 and older the census is 5.4 of 8.1 points this way too (2.0 + 3.4 in section 5), and 6.5 of 12.9 for 2020 (1.4 + 5.1).
- **Corrected:** the page said that migration explains next to nothing. That is true of the average over all starts, where plus and minus cancel, and not of the forecast from 2005. Net moves of these people were -13,000 to -24,000 a
  year in 2006 to 2009 and -4,500 to -7,500 in 2011 to 2014. That fits the clean-up of the registers in 2008 to 2010, but the figures cannot show how much of it was clean-up.

**What stays doubtful: the choice.** It follows the written rule, but it is fragile. For other starting years only the nine versions without drift were run.

| Open part, changed in one way | Lowest | The choice | In use |
| --- | --- | --- | --- |
| as written: 1980, 1985 ... 2000 | 15 years, keeps 0.98 | 4.083% | 4.113% |
| every starting year from 1980 to 2000 (1,533 cases) | 20 years, kept whole (in use) | 4.181% | 4.145% |
| 1981, 1986 ... 1996 | in use | 4.161% | 4.154% |
| 1982, 1987 ... 1997 | in use | 4.088% | 4.034% |
| 1983, 1988 ... 1998 | in use | 4.238% | 4.181% |
| 1984, 1989 ... 1999 | in use | 4.360% | 4.251% |
| without the starts of 1980 | in use | 3.901% | 3.879% |
| every country once instead of every starting year | in use | 3.948% | 3.920% |
| only countries with a million people or more | 15 years, keeps 0.98 | 3.847% | 3.875% |

- RULES.md says "starts of 1980 to 2000" and does not say every fifth year. Section 1 fixed that before the run, as in the block. So the choice stands by the letter, and four other sets of years with the same right give the other answer.
- **Small countries do not decide.** Without any single country the choice still beats the version in use, in both parts. But without Czechia, Germany, Hungary or Portugal, "20 years, keeps 0.98" is lowest in the open part. With countries
  drawn at random 300 times, the choice beats the version in use in 220 of them and is the lowest of the nine without drift in 96.
- Gains and losses follow the starting year: better from 1980, 1985 and 1990, worse from 1995, 2000 and 2005, better from 2010 on.
- In the check a fall that slows down holds up better: with every starting year from 2005 to 2021 (922 cases) the choice has 3.095% against 3.249%, and outcomes up to 2020 alone give 2.189% against 2.212%. But the check may not choose.
- **Advice:** on the years meant for choosing, the choice has not been shown to be better. Whoever takes it follows the letter of the rule, not evidence from these years.

Not checked again: the census days against their lists, and whether figures "revised since" hide earlier errors of the count.
