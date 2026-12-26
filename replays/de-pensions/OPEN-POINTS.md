# Three open points of the pension calculator

Worked on 26 December 2026, [checked by a second agent](#checked-by-a-second-agent) the same day. Nothing in the rules, the timeline, the case or the published prediction was changed. What should change stands under "To do" in each section.

## 1. Two readings of the pension laws

**Where both groups wrote down a figure, they wrote the same one: 212 of 224 comparisons agree and none contradicts.** In the other 12 the timeline has no figure. They come from five gaps.
We found no mistake in `rules/de/pension/`.

Run `node tools/compare-pension-laws.mjs` (with `--all` for what agrees). A new difference without a source makes it, and its [test](../../tools/compare-pension-laws.test.mjs), fail.

| Missing in the timeline | What it should say | Source |
| --- | --- | --- |
| The law of 26 June 2008 on private saving. **The only gap that leads to a wrong answer:** the timeline has the share at 4% from the rise of July 2011 on | The share stayed at 2% for 2007 and 2008. 4% came with the value for 2012, so with the rise of 1 July 2013 | [Law Gazette 2008 I 26](https://media.offenegesetze.de/bgbl1/2008/bgbl1_2008_26.pdf), page 4 |
| The lowest contribution rate from 2019 to 2025. The event file mentions it, but has no row | 18.6% | [Law Gazette 2018 I 40](https://media.offenegesetze.de/bgbl1/2018/bgbl1_2018_40.pdf), page 11 |
| The ceiling for contributions in 2027 | 106,200 euros a year | [Bundesrat 576/26](https://dserver.bundestag.de/brd/2026/0576-26.pdf), page 6 |
| Average pay of the insured: no lever at all | 1960 to 2027, as in `points.json` | [Annex 1 SGB VI](https://www.gesetze-im-internet.de/sgb_6/anlage_1.html); 2025 and 2027: Bundesrat 576/26, page 6 |
| The earliest pension after unemployment, for birth years 1946 to 1948. The event file of 2004 mentions it, but has no row | From 60 to 63 in monthly steps | [Annex 19 SGB VI](https://www.gesetze-im-internet.de/sgb_6/anlage_19.html) |

**What was compared:** contribution rate 2000 to 2026, pension value West 2004 to 2026 and East 2004 to 2023, ceiling West 1960 to 2027, average pay, guaranteed level, highest and lowest rate, retirement
age, age after 45 years, earliest ages, months for children, weight of ageing, share for private saving.

**How far this goes:**

- For the retirement ages the timeline has only the first and the last step. The steps between them by birth year agree in our two own files, but the timeline cannot confirm them.
- Rate and pension value stand in `data/facts/de-pensions/`, not in the four law files. We took them from there.
- Average pay was checked against the law instead: all 66 values that annex 1 still has in the same state agree. Its value for 2025 is the preliminary one, ours the final one.
- Not compared, because the timeline has nothing on it: limits of the reserve, special federal amounts, the rule for making up skipped cuts. The ceiling for the East is only in the timeline.

**To do** (the session that owns the timeline): add the law of 2008 first, then the other four.

## 2. Why the Council of Economic Experts has 21.8% in 2040 and we have 21.0%

**We can explain about two thirds of the gap.** The council counts on fewer hours worked, dearer health and care insurance, and fewer migrants. With these put into our calculator the rate is 21.6% instead of 21.0%.
About 0.2 points stay open, because the paper with the council's calculation is not out yet.

**The gap opens in the 2030s.** Law and starting accounts are therefore not the reason. The council's yearly values are not printed. We measured them in the drawing of figure 33; for the years 2000 to 2025, where the true rate is known, that
is right to 0.03 points.

| Contribution rate, % | 2030 | 2035 | 2040 | 2050 |
| --- | --- | --- | --- | --- |
| Council, spring 2026 (2030, 2035 and 2050 measured) | 19.9 | 21.2 | 21.8 | 23.1 |
| Ours, middle case | 20.0 | 20.9 | 21.0 | 21.4 |

**One assumption after the other.** We show the rate at which income just covers spending in 2040, because the real rate moves in steps. Everything is compared with our middle case.

| Put in | Alone, points | One after the other, % |
| --- | --- | --- |
| Our middle case | | 21.05 |
| 200,000 migrants a year instead of 250,000 | +0.10 | 21.16 |
| Health insurance at 19.8% and care at 5.2% in 2040 (ours: 17.6% and 3.6%), unemployment insurance at 2.9% | +0.15 | 21.33 |
| Hours worked fall by 5.7% from 2026 to 2040 (our contributors: by 2.3%, with 200,000 migrants by 3.5%) | +0.32 | 21.58 |
| Pay grows by 2.8% a year from 2031 on instead of 3% | -0.01 | 21.58 |
| Council, measured | | 21.76 |

The order matters: hours already contain migration. Put in last, each of the four moves the rate by -0.02 to +0.22 points.

- **Work is the biggest single reason.** We let more and more older people work. If the shares at work stayed as they were in 2025, our contributors would fall by 5.8% until 2040, almost exactly the council's 5.7%. So the question behind the gap
  is whether older people go on working more. Nobody can know that.
- **Health and care insurance:** the pension insurance pays half of the health contribution of its pensioners. We keep today's rates, as the government's report does. Dearer care also lowers net pay and with it the guaranteed level.
- **People:** the same. Births and life expectancy are the office's middle assumptions on both sides. The number of people of 65 and over per 100 aged 20 to 64 is 51 in 2035 in the council's text; ours is 50 to 51 with its migration.
- **Law:** the council says "law in force". Whether that includes the pension law of December 2025 is not stated. It would not matter much: the government's own draft has 21.4% in 2040 with and without that law
  ([event](../../timeline/events/DE/2025-12-pension-level-until-2031.md)).
- **Its older result fits ours better:** in 2023 the council had 21.2% for 2040, with 250,000 migrants.
- **The new annual report 2026/27** repeats the figures of the spring (45.4% for all branches together in 2030, 49.7% in 2040). It adds no assumption.

**What stays open (0.2 points).** Two things may explain it, and we could not test either: in the council's older model migrants need years to find work and are more often unemployed, and that raises unemployment for good. And we
do not know how pensions per person grow in its model. One percent more pension points in 2040 would be worth about 0.13 points in ours.

**Two weak spots:**

- The hours come from another drawing (figure 30). Its line for growth of the economy averages 0.3% a year, while the note under figure 40 says 0.7%. So the two may not come from the same run, and our biggest item may be too large or too small.
- Growth of pay in euros is not printed. 2.8% is our reading: 0.7 to 0.9% real, and 2% inflation, which is our assumption. It hardly matters: with 2% growth the rate would be 0.15 points higher.

**Sources:** council, [spring report 2026, chapter 2](https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/fg2026/FG2026_Kapitel_2.pdf), pages 9, 11 to 13, 18, 19, 44 to 46;
[press release](https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/fg2026/FG2026_Pressemitteilung_Kapitel_2.pdf), page 1 (rates of the branches; unemployment insurance is what is left of 49.7%);
[annual report 2026/27](https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/gutachten/jg202627/JG202627_Gesamtausgabe.pdf), pages 277, 278, 285, 286;
[working paper 01/2024](https://www.sachverstaendigenrat-wirtschaft.de/fileadmin/dateiablage/Arbeitspapiere/Arbeitspapier_01_2024.pdf), pages 8 to 12, for the older model.

**To do** (lead): in [LONG-RUN.md](../../views/LONG-RUN.md), row "press release of spring 2026", replace "That explains about 0.1 points, the rest is open" by: "Fewer migrants, fewer hours worked and dearer health and care insurance explain about
0.5 of the 0.8 points". When the council's paper (Werding and others 2026, announced as in print) comes out, repeat this with its tables.

## 3. Why the additional federal subsidy is about 700 million euros too high after 2024

**It is a mistake in the case, not in the law or the formula.** The subsidy follows the value added tax that the government *expects*. When the expectation for 2024 turned out too high, the subsidy for 2025 made up for it. Our case knows
nothing of such estimates and lets the subsidy grow with wages.

**The rule, found to the cent.** Two laws print the exact amount of a year. Divided by the tax expected for that year, both give the same number:

| Year | Subsidy, euros | Expected value added tax, million euros | Subsidy per million of tax |
| --- | --- | --- | --- |
| 2023 | 14,613,769,197.41 ([Bundestag 20/11898](https://dserver.bundestag.de/btd/20/118/2011898.pdf), page 12) | 289,950 (estimate of October 2022) | 50,400.997404 |
| 2025 | 15,717,551,040.57 ([section 213 (3) SGB VI](https://www.gesetze-im-internet.de/sgb_6/__213.html)) | 311,850 (estimate of May 2025) | 50,400.997404 |

So the subsidy is a fixed share of the *latest* expectation, and an old error of the estimate drops out a year later. This also gives the rounded amounts of 2020 (12.8 billion), 2021 (12.5), 2022 (14.3), 2024 (15.7) and 2026 (16.3).

**What happened after 2024** (all estimates: [finance ministry](https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/Steuerschaetzungen_und_Steuereinnahmen/Steuerschaetzung/datenuebersicht-steuerschaetzungen.html), table 2):

1. In October 2023 the experts expected 311.4 billion euros of tax for 2024. That set the subsidy of 2024: 15.7 billion.
2. In October 2024 they expected 298.9 billion for 2024 and 307.8 billion for 2025. So the subsidy had to *fall* by 1.2%, to 15.51 billion, although the tax itself was to grow by 3.0%.
3. Our loop for the report of 2024 lets it rise by 3.4%, to 16.24 billion. **That is 0.72 billion too much.**
4. The subsidy of 2025 was 15.72 billion in the end, as it was set with the estimate of May 2025. The federal budget of 2025 was passed only in [September 2025](https://www.bundesregierung.de/breg-de/aktuelles/faq-bundeshaushalt-2025-2356272), which probably explains the later estimate. Measured by that, the loop is 0.52 billion too high.

Cuts by law are not the reason. They come off another part of the money, the raised amount (section 287g), and the case has them.

**What would have to change:**

- `cases/de/report.ts`, `pathOf`, the line `valueAddedTax`: for the first five years use the estimate known on the day of the report. First year: tax expected for the next year, divided by the tax that was expected *when this year's subsidy was set*, minus 1. After that the growth
  within the estimate, and only then growth with wages.
- `cases/de/forecast.ts` and `outlook.ts`: they make this path follow our own wages. That has to begin after the last year of the estimate.
- `data/facts/de-pensions/`: the autumn estimates since 2018 and the spring estimates of 2022 and 2025. Only that of October 2026 is there.
- `rules/de/pension/finance.ts`: the formula is right. Its comment should say that growth means "against what was expected when the last amount was set".

**What it would do to the comparison with the reports** (federal money, average miss in %):

| Report | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 | Average |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Now | 0.24 | 0.27 | 0.54 | 0.27 | 0.19 | 0.92 | 0.14 | 0.15 | 0.34 |
| With the estimates | 0.20 | 0.17 | 0.32 | 0.14 | 0.37 | 0.20 | 0.13 | 0.14 | 0.21 |

Seven of eight get better. **2023 gets worse,** and we do not know why.

**What it would do to the published prediction: next to nothing.** The estimate of October 2026 lies close to what wages give. The subsidy would be 31 million lower in 2027 and 216 million lower in 2031.

| Row "ours" | Published | With the estimate |
| --- | --- | --- |
| Contribution rate 2028, 2030, 2035, 2040 | 19.5, 19.8, 20.5, 20.6% | the same |
| Contribution rate 2029 | 19.7% | 19.8% |
| Pension value July 2027, 2028, 2030 | 44.26, 45.50, 48.22 euros | the same |
| Pension value July 2035 | 54.69 euros | 54.72 euros |

In the middle case of LONG-RUN.md the rate of 2040 stays at 21.0%.

**To do** (lead): decide whether to build it. The published rows and the locked replay stay as they are; a corrected version would be a new method with new rows.

**Two notes on the sources.** The ministry's link for the estimate of May 2022 leads to the file of October 2022. For 2022 we therefore used the growth in its [monthly report](https://www.bundesfinanzministerium.de/Monatsberichte/2022/06/Inhalte/Kapitel-3-Analysen/Tabellen/b02-5.html)
(12.9% on the actual 250.8 billion). And nobody can know the next estimates: the subsidy of 2028 will correct whatever is wrong in today's expectation for 2027.

## Checked by a second agent

On 26 December 2026 a second agent calculated points 2 and 3 again and read the sources of point 1. Nothing had to be corrected.

- **Point 3, confirmed in full for the rule and the size.** Both exact amounts are in the two laws, and both give 50,400.997404 per million. With the estimates read in the ministry's tables
  the rule gives 12.79 billion for 2020, 12.50 for 2021, 14.27 for 2022, 14.61 for 2023, 15.69 for 2024, 15.72 for 2025 and 16.26 for 2026: every rounded amount is met. The fall of 1.2% and the
  0.72 and 0.52 billion come out too. **One thing to add:** 2022 fits only with the spring estimate as well (the one of November 2021 gives 13.65 billion, not 14.3). So "the autumn estimate of the
  year before" is not a safe rule: in two of seven years a later one was used. Whoever builds this needs a choice for such years.
- **Point 2, the biggest item is about right.** 3.5% fewer contributors, put by hand into the accounts of 2040 with the formula of section 68, raise the covering rate by 0.4 points; the page
  says 0.32 with the full calculator. Pay at 2.8% and 2% gives -0.01 and +0.15 as stated. The council's rates for 2040 (21.8, 19.8, 5.2 and 49.7%) stand in its press release. **Not repeated:** the
  measuring in the drawings, on which the hours worked rest.
- **Point 1, sources read:** the Law Gazette of 2008 has 2% for 2007 and 2008 and 4% for 2012, and the pension regulations of 2011 and 2013 use the shares of that law. The timeline still says July 2011.
- **Not repeated:** the table of misses by report and the effect on the published prediction.
