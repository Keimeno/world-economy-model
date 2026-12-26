# The statistics office's old population forecasts against ours

Part C of [replays/work/RULES.md](../work/RULES.md). Code: `office.ts`. Its tables are printed by `node replays/people/office.ts`, and `office.test.ts` compares them with this page.

## Result, 26 December 2026

- **People of 20 to 64: the average of both.** It misses by 1.69% on average. The office's own middle is 1.7% better (1.66%), too little for the rule, which asks for 5%. Ours misses by 1.84%.
- **People of 65 and older: the office's.** It misses by 1.52%, the average of both by 2.55%, ours by 3.68%.
- **Net migration: the average of both.** It misses by 195,000 persons a year, the office's by 200,000, ours by 202,000. That is no real difference.

This is a reasoned choice, not a test: the German outcomes were known when the rule was written, and the editions overlap heavily (section 4).

- **Only the choice for older people is firm.** It stays the same without any single edition, on any way of treating the census, and with the cases left out below. We had too many older people in all 16 cases, the office in 13.
- **For 20 to 64 it hangs on single editions:** without the 11th or without the update of 2017 the office's would win.
- **For net migration no single edition changes it, but how the rule is read does:** without the three editions that name no middle ours would win, and with the cases at other distances the office's.
- **All three share the big misses.** No forecast made before them foresaw the arrivals of 2015 and 2022. On net migration both forecasts were wrong in the same direction in 18 of 20 cases, so averaging them helps little.

## 1. How the rule is read, written on 26 December 2026 before any miss was worked out

The rule leaves four things open. They are settled here, by what the papers say and what is printed, not by results.

1. **Three editions name no middle.** The 9th, the 13th and its update of 2017 call no variant "middle" or "moderate".
   - *13th:* the average of variants 1 and 2. Its report calls their migration the lower and the upper bound of the long-run average
     ([PDF page 15](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00001975/5124204159004.pdf)). The office's review of 2016 puts them in one table with the pairs of the 11th
     and 12th, which it does call bounds of the "middle" population, as lower and upper bound if long-run trends go on
     ([PDF pages 10, 13 and 14](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEMonografie_derivate_00001425/Bevoelkerung.pdf)).
   - *9th:* the average of variants 1 and 2. They are its two regular ones and share everything but migration. The article calls them a corridor that covers the long-run average
     ([PDF pages 24 and 26](https://www.statistischebibliothek.de/mir/servlets/MCRFileNodeServlet/DEAusgabe_derivate_00000238/WistaJanuar01.pdf)).
   - *2017 update:* its only variant, 2-A.
   - The choice is also shown without these three.
2. **The 9th prints no people for 5, 10, 15 or 20 years ahead,** only for the ends of 2010 and 2020, which are 13 and 23 years after its base day, and only with the age limit 60. Values in between would be ours, not the
   office's. So it counts for migration only. Its printed years stand next to the result, with 20 to 59 and 60 and older for all three, and the choice is shown with them too.
3. **The 15th has no outcome yet.** Five years after its base day is 1 January 2027. The one year that is printed and counted, four years ahead, stands next to the result in the same way.
4. **A miss** is the distance from what came: for people in percent of what came, for net migration in persons a year, because a percentage of a number near zero says nothing. An edition's miss is the plain average over
   its distances, and the average over editions gives each the same weight.

**What came:** people as counted on 1 January, `data/facts/people/DE.json`. Net migration: registered arrivals minus departures from the same file. They end in 2024. For 2025 the file has only what births and deaths leave
over, 242,324. For 2022 that remainder cannot be used, because it holds the census correction. Averages cover the same years for all three: 1999 is missing for the 9th and 2002 for the 10th, because no value was found.

## 2. The comparison

| Edition | Published | Start | Its middle | People, years ahead | Net migration, years ahead |
| --- | --- | --- | --- | --- | --- |
| 9 | 2000-07 | 1 January 1998 | 1 and 2 | none | 5, 10, 15, 20 |
| 10 | 2003-06-06 | 1 January 2002 | 5 | 5, 10, 15, 20 | 5, 10, 15, 20 |
| 11 | 2006-11-07 | 1 January 2006 | 1-W1 and 1-W2 | 5, 10, 15, 20 | 5, 10, 15, 20 |
| 12 | 2009-11-18 | 1 January 2009 | 1-W1 and 1-W2 | 5, 10, 15 | 5, 10, 15 |
| 13 | 2015-04-28 | 1 January 2014 | 1 and 2 | 5, 10 | 5, 10 |
| 13-2017 | 2017-03-27 | 1 January 2016 | 2-A | 5, 10 | 5, 10 |
| 14 | 2019-06-27 | 1 January 2019 | 2 | 5 | 5 |
| 15 | 2022-12-02 | 1 January 2022 | 2 | none | none |

**The choice.** Average miss, every edition counting once: people in percent of what came, net migration in thousand persons a year.

|  | Against | Editions | ours | the office's | average of both | The rule takes |
| --- | --- | --- | --- | --- | --- | --- |
| 20 to 64 | count as it is (**decides**) | 6 | 1.84% | 1.66% | 1.69% | **average of both** (the office's is only 1.7% better) |
| 20 to 64 | correction spread, outcome only | 6 | 2.02% | 1.78% | 1.83% | **average of both** (the office's is only 2.9% better) |
| 20 to 64 | correction spread, start and outcome | 6 | 1.96% | 2.12% | 2.04% | **average of both** (ours is only 3.9% better) |
| 65 and older | count as it is (**decides**) | 6 | 3.68% | 1.52% | 2.55% | **the office's** |
| 65 and older | correction spread, outcome only | 6 | 4.02% | 1.73% | 2.87% | **the office's** |
| 65 and older | correction spread, start and outcome | 6 | 3.21% | 1.13% | 2.06% | **the office's** |
| net migration | count as it is (**decides**) | 7 | 201.8 | 200.1 | 195.3 | **average of both** |
| net migration | correction spread, outcome only | 7 | 162.7 | 146.8 | 153.2 | **average of both** (the office's is only 4.2% better) |

The censuses of 2011 and 2022 changed the count at one stroke, first seen on 1 January 2011 and 1 January 2023. "Correction spread" lets the count drift evenly between two censuses, as `blocks/work/one-base.ts` does.
"Outcome only" compares the forecasts with that corrected count. But they started from the uncorrected one, so "start and outcome" also lowers both forecasts by what the census later took away from the same
birth years at the start. For net migration the third way has no meaning. There the corrected number is what births and deaths leave over on the corrected count, so everybody the census did not find counts as having left earlier.
None of this changes a choice.

Average miss of each edition, in the same units:

|  | Edition | ours | the office's | average of both |
| --- | --- | --- | --- | --- |
| 20 to 64 | 10 | 2.12% | 2.04% | 2.08% |
| 20 to 64 | 11 | 1.97% | 2.51% | 2.16% |
| 20 to 64 | 12 | 2.75% | 2.82% | 2.78% |
| 20 to 64 | 13 | 3.23% | 1.74% | 2.49% |
| 20 to 64 | 13-2017 | 0.58% | 0.81% | 0.40% |
| 20 to 64 | 14 | 0.42% | 0.02% | 0.20% |
| 65 and older | 10 | 3.64% | 0.44% | 1.76% |
| 65 and older | 11 | 5.41% | 2.12% | 3.76% |
| 65 and older | 12 | 5.15% | 2.42% | 3.78% |
| 65 and older | 13 | 2.68% | 1.17% | 1.92% |
| 65 and older | 13-2017 | 2.90% | 1.30% | 2.10% |
| 65 and older | 14 | 2.32% | 1.66% | 1.99% |
| net migration | 9 | 163.1 | 56.4 | 70.3 |
| net migration | 10 | 102.9 | 110.3 | 106.6 |
| net migration | 11 | 156.1 | 180.0 | 168.0 |
| net migration | 12 | 276.7 | 323.4 | 300.0 |
| net migration | 13 | 416.3 | 279.7 | 348.0 |
| net migration | 13-2017 | 71.7 | 131.7 | 101.7 |
| net migration | 14 | 225.8 | 319.3 | 272.5 |

## 3. Every case

People in millions, net migration in thousand persons a year as an average from the start on. A plus means that the forecast was too high.

| Edition | Years ahead | 1 January |  | Ours | Office | Both | Came | Miss: ours | office | both | Correction spread: ours | office | both |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 2007 | 20 to 64 | 50.26 | 50.29 | 50.27 | 49.81 | +0.9% | +1.0% | +0.9% | +2.9% | +3.0% | +2.9% |
| 10 | 10 | 2012 | 20 to 64 | 51.10 | 51.13 | 51.12 | 48.92 | +4.5% | +4.5% | +4.5% | +4.6% | +4.6% | +4.6% |
| 10 | 15 | 2017 | 20 to 64 | 50.77 | 50.71 | 50.74 | 49.79 | +2.0% | +1.9% | +1.9% | +2.7% | +2.6% | +2.7% |
| 10 | 20 | 2022 | 20 to 64 | 49.94 | 49.78 | 49.86 | 49.37 | +1.2% | +0.8% | +1.0% | +2.6% | +2.2% | +2.4% |
| 11 | 5 | 2011 | 20 to 64 | 50.38 | 50.10 | 50.24 | 48.69 | +3.5% | +2.9% | +3.2% | +3.5% | +2.9% | +3.2% |
| 11 | 10 | 2016 | 20 to 64 | 50.08 | 49.65 | 49.87 | 49.80 | +0.6% | -0.3% | +0.1% | +1.2% | +0.3% | +0.8% |
| 11 | 15 | 2021 | 20 to 64 | 49.11 | 48.48 | 48.80 | 49.55 | -0.9% | -2.2% | -1.5% | +0.4% | -0.9% | -0.3% |
| 11 | 20 | 2026 | 20 to 64 | 47.21 | 46.37 | 46.79 | 48.65 | -3.0% | -4.7% | -3.8% | -3.0% | -4.7% | -3.8% |
| 12 | 5 | 2014 | 20 to 64 | 49.81 | 49.52 | 49.67 | 49.23 | +1.2% | +0.6% | +0.9% | +1.6% | +1.0% | +1.3% |
| 12 | 10 | 2019 | 20 to 64 | 48.64 | 48.39 | 48.51 | 49.84 | -2.4% | -2.9% | -2.7% | -1.4% | -1.9% | -1.7% |
| 12 | 15 | 2024 | 20 to 64 | 46.88 | 46.74 | 46.81 | 49.16 | -4.7% | -4.9% | -4.8% | -4.7% | -4.9% | -4.8% |
| 13 | 5 | 2019 | 20 to 64 | 48.54 | 49.35 | 48.94 | 49.84 | -2.6% | -1.0% | -1.8% | -1.6% | +0.0% | -0.8% |
| 13 | 10 | 2024 | 20 to 64 | 47.28 | 47.93 | 47.61 | 49.16 | -3.8% | -2.5% | -3.2% | -3.8% | -2.5% | -3.2% |
| 13-2017 | 5 | 2021 | 20 to 64 | 49.83 | 50.06 | 49.94 | 49.55 | +0.6% | +1.0% | +0.8% | +1.8% | +2.3% | +2.1% |
| 13-2017 | 10 | 2026 | 20 to 64 | 48.94 | 48.36 | 48.65 | 48.65 | +0.6% | -0.6% | +0.0% | +0.6% | -0.6% | +0.0% |
| 14 | 5 | 2024 | 20 to 64 | 49.37 | 49.16 | 49.26 | 49.16 | +0.4% | -0.0% | +0.2% | +0.4% | -0.0% | +0.2% |

| Edition | Years ahead | 1 January |  | Ours | Office | Both | Came | Miss: ours | office | both | Correction spread: ours | office | both |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 5 | 2007 | 65 and older | 16.35 | 16.16 | 16.26 | 16.30 | +0.3% | -0.8% | -0.3% | +1.5% | +0.4% | +1.0% |
| 10 | 10 | 2012 | 65 and older | 17.07 | 16.58 | 16.83 | 16.60 | +2.8% | -0.2% | +1.3% | +2.9% | -0.1% | +1.4% |
| 10 | 15 | 2017 | 65 and older | 18.25 | 17.39 | 17.82 | 17.51 | +4.3% | -0.7% | +1.8% | +4.8% | -0.2% | +2.3% |
| 10 | 20 | 2022 | 65 and older | 19.76 | 18.46 | 19.11 | 18.44 | +7.2% | +0.1% | +3.6% | +8.1% | +1.0% | +4.6% |
| 11 | 5 | 2011 | 65 and older | 16.95 | 16.83 | 16.89 | 16.58 | +2.3% | +1.5% | +1.9% | +2.3% | +1.5% | +1.9% |
| 11 | 10 | 2016 | 65 and older | 17.90 | 17.52 | 17.71 | 17.30 | +3.5% | +1.3% | +2.4% | +3.9% | +1.7% | +2.8% |
| 11 | 15 | 2021 | 65 and older | 19.34 | 18.58 | 18.96 | 18.27 | +5.9% | +1.7% | +3.8% | +6.7% | +2.5% | +4.6% |
| 11 | 20 | 2026 | 65 and older | 21.26 | 20.09 | 20.67 | 19.32 | +10.0% | +4.0% | +7.0% | +10.0% | +4.0% | +7.0% |
| 12 | 5 | 2014 | 65 and older | 17.30 | 17.09 | 17.19 | 16.85 | +2.6% | +1.4% | +2.0% | +2.9% | +1.6% | +2.2% |
| 12 | 10 | 2019 | 65 and older | 18.66 | 18.19 | 18.43 | 17.88 | +4.4% | +1.7% | +3.0% | +5.0% | +2.4% | +3.7% |
| 12 | 15 | 2024 | 65 and older | 20.29 | 19.48 | 19.89 | 18.71 | +8.5% | +4.1% | +6.3% | +8.5% | +4.1% | +6.3% |
| 13 | 5 | 2019 | 65 and older | 18.06 | 17.91 | 17.98 | 17.88 | +1.0% | +0.1% | +0.6% | +1.6% | +0.8% | +1.2% |
| 13 | 10 | 2024 | 65 and older | 19.53 | 19.12 | 19.33 | 18.71 | +4.4% | +2.2% | +3.3% | +4.4% | +2.2% | +3.3% |
| 13-2017 | 5 | 2021 | 65 and older | 18.50 | 18.32 | 18.41 | 18.27 | +1.2% | +0.3% | +0.8% | +2.0% | +1.1% | +1.6% |
| 13-2017 | 10 | 2026 | 65 and older | 20.20 | 19.77 | 19.99 | 19.32 | +4.6% | +2.3% | +3.5% | +4.6% | +2.3% | +3.5% |
| 14 | 5 | 2024 | 65 and older | 19.14 | 19.02 | 19.08 | 18.71 | +2.3% | +1.7% | +2.0% | +2.3% | +1.7% | +2.0% |

| Edition | Years ahead | 1 January |  | Ours | Office | Both | Came | Miss: ours | office | both | Correction spread: ours | office | both |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | 5 | 2003 | net migration | 336 | 90 | 213 | 177 | +159 | -87 | +36 | +225 | -21 | +102 |
| 9 | 10 | 2008 | net migration | 336 | 132 | 234 | 120 | +216 | +13 | +114 | +280 | +76 | +178 |
| 9 | 15 | 2013 | net migration | 336 | 151 | 243 | 130 | +206 | +20 | +113 | +274 | +88 | +181 |
| 9 | 20 | 2018 | net migration | 336 | 158 | 247 | 265 | +71 | -106 | -18 | +156 | -21 | +68 |
| 10 | 5 | 2007 | net migration | 263 | 260 | 261 | 82 | +181 | +178 | +180 | +243 | +241 | +242 |
| 10 | 10 | 2012 | net migration | 263 | 247 | 255 | 85 | +177 | +161 | +169 | +247 | +231 | +239 |
| 10 | 15 | 2017 | net migration | 263 | 241 | 252 | 281 | -19 | -41 | -30 | +73 | +51 | +62 |
| 10 | 20 | 2022 | net migration | 263 | 236 | 249 | 297 | -35 | -61 | -48 | +65 | +39 | +52 |
| 11 | 5 | 2011 | net migration | 196 | 100 | 148 | 44 | +151 | +56 | +103 | +229 | +133 | +181 |
| 11 | 10 | 2016 | net migration | 196 | 125 | 160 | 311 | -115 | -186 | -150 | -24 | -94 | -59 |
| 11 | 15 | 2021 | net migration | 196 | 133 | 165 | 333 | -138 | -200 | -169 | -33 | -96 | -64 |
| 11 | 20 | 2026 | net migration | 196 | 138 | 167 | 416 | -221 | -279 | -250 | -124 | -182 | -153 |
| 12 | 5 | 2014 | net migration | 121 | 36 | 78 | 247 | -127 | -211 | -169 | -46 | -130 | -88 |
| 12 | 10 | 2019 | net migration | 121 | 82 | 101 | 439 | -318 | -357 | -338 | -210 | -249 | -229 |
| 12 | 15 | 2024 | net migration | 121 | 104 | 112 | 505 | -385 | -401 | -393 | -271 | -287 | -279 |
| 13 | 5 | 2019 | net migration | 216 | 410 | 313 | 630 | -414 | -220 | -317 | -279 | -85 | -182 |
| 13 | 10 | 2024 | net migration | 216 | 295 | 255 | 634 | -418 | -339 | -379 | -288 | -209 | -248 |
| 13-2017 | 5 | 2021 | net migration | 404 | 440 | 422 | 379 | +25 | +61 | +43 | +156 | +192 | +174 |
| 13-2017 | 10 | 2026 | net migration | 404 | 320 | 362 | 522 | -118 | -202 | -160 | -17 | -100 | -59 |
| 14 | 5 | 2024 | net migration | 412 | 319 | 366 | 638 | -226 | -319 | -273 | -101 | -194 | -147 |

**Beside the rule:** printed and counted, but not 5, 10, 15 or 20 years ahead. For the 9th edition all three have its limits, 20 to 59 and 60 and older.

| Edition | Years ahead | 1 January |  | Ours | Office | Both | Came | Miss: ours | office | both | Correction spread: ours | office | both |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | 13 | 2011 | 20 to 59 | 46.95 | 45.14 | 46.05 | 44.11 | +6.4% | +2.3% | +4.4% | +6.4% | +2.3% | +4.4% |
| 9 | 13 | 2011 | 60 and older | 21.63 | 20.87 | 21.25 | 21.16 | +2.2% | -1.4% | +0.4% | +2.2% | -1.4% | +0.4% |
| 9 | 23 | 2021 | 20 to 59 | 45.49 | 42.33 | 43.91 | 43.73 | +4.0% | -3.2% | +0.4% | +5.4% | -1.9% | +1.8% |
| 9 | 23 | 2021 | 60 and older | 25.30 | 23.20 | 24.25 | 24.09 | +5.0% | -3.7% | +0.7% | +5.8% | -3.0% | +1.4% |
| 15 | 4 | 2026 | 20 to 64 | 48.38 | 49.12 | 48.75 | 48.65 | -0.5% | +1.0% | +0.2% | -0.5% | +1.0% | +0.2% |
| 15 | 4 | 2026 | 65 and older | 19.51 | 19.47 | 19.49 | 19.32 | +1.0% | +0.8% | +0.9% | +1.0% | +0.8% | +0.9% |
| 15 | 4 | 2026 | net migration | 361 | 652 | 507 | 746 | -384 | -94 | -239 | -329 | -39 | -184 |

## 4. How strongly the editions overlap

- Net migration: the seven editions with an outcome add up to 100 years, but these are the same 28 calendar years, 1998 to 2025. Only 4 of them lie under a single edition. The year 2015 is in five editions, and so is 2022.
- People: 16 cases fall on 11 days. Five of them are the counts of 1 January 2024 and 2026.
- Each edition is a revision of the one before, made by the same office with the same method, and our forecasts all come from one rule on one country. So there are far fewer than seven independent answers.

| 1 January | Editions with people on this day (years ahead) |
| --- | --- |
| 2007 | 10 (5) |
| 2011 | 11 (5) |
| 2012 | 10 (10) |
| 2014 | 12 (5) |
| 2016 | 11 (10) |
| 2017 | 10 (15) |
| 2019 | 12 (10), 13 (5) |
| 2021 | 11 (15), 13-2017 (5) |
| 2022 | 10 (20) |
| 2024 | 12 (15), 13 (10), 14 (5) |
| 2026 | 11 (20), 13-2017 (10) |

**The choice without each single edition,** and with other readings of the rule:

|  | Editions | ours | the office's | average of both | The rule would take |
| --- | --- | --- | --- | --- | --- |
| 20 to 64 | without 10 | 1.79% | 1.58% | 1.61% | **average of both** (the office's is only 1.7% better) |
| 20 to 64 | without 11 | 1.82% | 1.49% | 1.59% | **the office's** |
| 20 to 64 | without 12 | 1.66% | 1.42% | 1.47% | **average of both** (the office's is only 2.8% better) |
| 20 to 64 | without 13 | 1.57% | 1.64% | 1.53% | **average of both** |
| 20 to 64 | without 13-2017 | 2.10% | 1.82% | 1.94% | **the office's** |
| 20 to 64 | without 14 | 2.13% | 1.98% | 1.98% | **average of both** |
| 20 to 64 | without the three that name no middle | 1.82% | 1.85% | 1.81% | **average of both** |
| 20 to 64 | with the cases at other distances | 2.11% | 1.71% | 1.59% | **average of both** |
| 65 and older | without 10 | 3.69% | 1.73% | 2.71% | **the office's** |
| 65 and older | without 11 | 3.34% | 1.40% | 2.31% | **the office's** |
| 65 and older | without 12 | 3.39% | 1.34% | 2.31% | **the office's** |
| 65 and older | without 13 | 3.89% | 1.59% | 2.68% | **the office's** |
| 65 and older | without 13-2017 | 3.84% | 1.56% | 2.64% | **the office's** |
| 65 and older | without 14 | 3.96% | 1.49% | 2.67% | **the office's** |
| 65 and older | without the three that name no middle | 4.13% | 1.66% | 2.82% | **the office's** |
| 65 and older | with the cases at other distances | 3.34% | 1.55% | 2.09% | **the office's** |
| net migration | without 9 | 208.2 | 224.1 | 216.1 | **average of both** (ours is only 3.7% better) |
| net migration | without 10 | 218.3 | 215.1 | 210.1 | **average of both** |
| net migration | without 11 | 209.4 | 203.5 | 199.9 | **average of both** |
| net migration | without 12 | 189.3 | 179.6 | 177.9 | **average of both** |
| net migration | without 13 | 166.0 | 186.8 | 169.9 | **average of both** (ours is only 2.3% better) |
| net migration | without 13-2017 | 223.5 | 211.5 | 210.9 | **average of both** |
| net migration | without 14 | 197.8 | 180.3 | 182.5 | **average of both** (the office's is only 1.2% better) |
| net migration | without the three that name no middle | 190.4 | 233.2 | 211.8 | **ours** |
| net migration | with the cases at other distances | 224.6 | 186.9 | 200.8 | **the office's** |
| net migration | all, against what births and deaths leave over | 190.4 | 188.4 | 183.6 | **average of both** |

In the last line net migration that came is what births and deaths leave over (registered moves only for 2022, because of the census).

## 5. What weakens the comparison

- **The office knew more.** Its editions came out 6 to 30 months after their base day. The 13th already assumed 500,000 for 2014, the update of 2017 750,000 for 2016 and the 15th 1.3 million for 2022. Our forecast
  uses nothing after the 1 January on which it starts. This helps the office most at net migration and at short distances.
- **Ours knew a little of the future too.** Its figures are today's, not those of the time, and its ten settings were chosen on early starts with outcomes up to 2020.
- **Net migration is not counted in the same way.** The office forecasts the balance of its own registers. `DE.json` has Eurostat's version, which from 2009 on differs: 1,273,950 for 2015 against 1,139,400 in the office's
  own table, 342,787 for 2021 against 329,200. The last line above uses another count, and the choice is the same.
- **Read from a chart or worked out:** the 10th edition's net migration of 2003 to 2009 is read from a chart, and most yearly values of the 9th up to 2029 are worked out from the Saarland's share. Reading the chart
  a second time, by its picture points, gave the same values within 2,000 for the five years in which the dashed line is drawn.
- **The 9th edition's people do not count,** because it prints none for the distances of the rule. Its longer version was sold on a CD-ROM that we did not find.
- **Three choices, one population.** Older people from the office, the working age and migration from an average: these numbers no longer come from one calculation. Whoever builds the new middle has to put them together so
  that births, deaths and moves still add up.
