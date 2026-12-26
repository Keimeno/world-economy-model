# Germany: who is outside the public pension, who works and draws one, how long people live

For questions about reforms: covering more people, ages that follow life expectancy, work beside the pension. Record format: [BUILD.md](../../../BUILD.md). Everything was read on 26 December 2026.

| File | What |
| --- | --- |
| `figures/coverage.csv` | 2,639 figures |
| `documents/coverage.csv`, `names.csv` | 27 sources; meaning and limits of every figure |
| `extract/` | scripts that write the figures. They write nothing if a sum, a second source or a typed word does not fit |

**`variant` is always age / sex / kind.** Age: `63`, `60-64`, `66+`, `under-25`, `all`, or `60-regular`, `65-regular`, `before-regular`, `regular+` (up to and from the regular retirement age of that day).
Sex: `both`, `men`, `women`. Kind: what is counted, `all` if nothing is left out. "Worked out" in the note marks our own calculation.

## 1. Outside the public pension

**Civil servants, judges, soldiers** (`civil_servants`, single ages by sex for 2023, 2024, 2025; both sexes and women for 2011 and 2015)

- 30 June 2025: 1,981,460, of them 168,100 soldiers and 142,500 in training. 2015: 1,837,265. Largest group: 35 to 44 (519,000). 60 to 64: 166,000.
- **New ones:** no source we could open counts them for all levels. Worked out from single ages: the birth years up to 49 grew by 71,900 in the year to June 2024 and 74,400 to June 2025, at about 28 years on
  average (middle of the age groups). That is people joining minus people leaving, and fixed-term soldiers and trainees leave a lot. So more than that join. The federal state alone appointed 9,900 in 2022.
- **Pay** (`public_pay_month`): 4,900 euros gross a month per head in June 2025, part-time and training included, 4,550 in 2024. Average pay in the public pension was 47,085 euros in 2024 (`../de-work`).
  Twelve months of 4,550 are 54,600, a ratio of 1.16. Traps: civil servants pay no pension contribution from it; the office warns that 2025 is not comparable, because some states now pay the yearly bonus in monthly parts.
- **Pensions:** 60.9 billion euros in 2025 plus 9.6 billion for survivors, about 1.6% of GDP. Health support comes on top (13.4 billion in 2022). Forecasts here are for the federal state only.

**Self-employed** (`self_employed`, five-year ages by sex, 2005 to 2025)

- Main job, 2025: 3,489,000, of them 547,000 aged 65 and older. 2015: 4,163,000. Break in the series in 2020 and 2021.
- **Already in a compulsory scheme: 890,012** (public pension 329,523, farmers 149,306, professional schemes 411,183), years 2023 and 2024. A study for the ministry finds 969,002 for 2021, 31.1% of those aged 15 to 64.
- **Not covered: about 2.15 million** by main job in 2021, says the government. The Council of Economic Experts gives 3.0 million for the same year. The two counts differ in who is included; the texts do not explain it.
- **Income:** gross 50,000 euros a year in the middle, 100,200 on average (survey for the ministry, 2023 or 2024). 16% have up to 12,000, 30% more than 84,000. An older survey (2021) has 2,500 a month in the middle for those who
  work alone, 5,800 for those with staff, 2,700 for employees. These are statements in surveys, not tax records.
- **New ones:** 461,000 in 2022; 27.5% of them were 65 or older.

## 2. Work and pension

**Which share of people at work draws an old-age pension?** (`share_drawing_pension`, both counts from the same 31 December: pension insurance divided by employment agency)

| 31 December | Employees with social insurance, 60 to regular age | Marginal jobs, 60 to regular age | Employees with social insurance above the regular age |
| --- | --- | --- | --- |
| 2018 | 1.0% | 25.0% | |
| 2021 | 1.7% | 21.9% | 65.9% |
| 2022 | 2.2% | 22.2% | 67.7% |
| 2023 | 3.1% | 21.7% | 68.8% |
| 2024 | 3.6% to 4.6% | 21.6% | 69.2% to 77.8% |
| 2025 | 3.9% to 5.0% | 22.2% | 70.6% to 79.6% |

- The first number counts those whose only job is insured. The second adds everybody who has both an insured and a marginal job; it is printed for all ages together, so it is an upper end. For 2021 to 2023 only the lower end is known.
- The limit on earnings ended on 1 January 2023. Pensioners below the regular age who only have an insured job: 70,806 at the end of 2022, 152,159 at the end of 2025. Marginal jobs hardly changed (174,994 and 187,363).
  The rise began before 2023: the limit had been lifted a lot during the pandemic, and the birth years became larger.
- **Single ages 63, 64, 65, 66: not possible with the sources that could be opened.** Employees are known by single age (June 2025: 615,505, 441,050 and 257,431 at 63, 64 and 65), working pensioners are not. Nearly all pensioners below the regular age are 63
  or older. Set against these three ages, 152,159 would be about 12%. That mixes June and December and leaves out those of 66, so it is **not recorded** and only shows the size.
- Civil servants and self-employed people are in neither count.
- **New pensioners who still have a job at the end of the year** (any job): of those with 45 years 25% in 2018, 29% in 2022, 35% in 2024; with 35 years 17%, 18%, 24%; at the regular age 18%, 20%, 21%.

**When pensions start**

- With a deduction: 30.4% of new old-age pensions in 2025, on average 33.4 months; 25.6% and 29.0 months in 2022.
- After the regular age, with a supplement: **no number found.** Closest: 26,141 of 925,865 new pensions in 2025 (2.8%) started at 67 or later, when the regular age was 66 years and 2 months. Some of these people only then
  met the conditions. Among civil servants 6% put it off.

## 3. Life expectancy

At 65, years still to live (`years_to_live`; `about` is the middle year of a three-year table):

| | Men | Women |
| --- | --- | --- |
| 1990/92, West | 14.45 | 18.21 |
| 1991/93 | 14.34 | 18.02 |
| 2000/02 | 15.93 | 19.55 |
| 2010/12 | 17.46 | 20.74 |
| 2017/19 | 17.94 | 21.11 |
| 2021/23 | 17.50 | 20.76 |
| 2023/25 | 17.97 | 21.10 |
| 2070, low / middle / high (L1, L2, L3) | 20.2 / 21.7 / 23.2 | 22.8 / 24.4 / 25.5 |

- **The gain stopped after 2010.** From 1991/93 to 2010/12 men gained 3.1 years, since then 0.5; women 2.7 and 0.4. The middle assumption expects about 0.8 and 0.7 years in ten years.
- Years between 2024 and 2070 are not printed for age 65. A straight line would be our assumption. The office's web article gives 24.2 for women in L2 in its text, but 24.4 in its own table; recorded is the table, as in the statement.

## What "retirement age tied to life expectancy" means

| | Share of an added year that goes into work | From | Notice | Measured at |
| --- | --- | --- | --- | --- |
| Commission, June 2026 | two thirds (8 of 12 months) | 2032, birth year 1965 | at least 5 years | not said |
| Draft bill, 27 November 2026 | two thirds | rule from 2032; 1965 to 1967 stay at 67; first birth year 1968, so felt from 2035 | 7 years; age known at 60 | 67, men and women together |
| Council of Economic Experts 2023, majority | at least two thirds | after 2031 | not said | 67 |

- Commission, page 22: "ein Jahr zugewonnene Lebenserwartung im Verhältnis 2:1 auf acht Monate längeres Arbeiten und vier Monate längeren Rentenbezug verteilt". Page 23: "mit einem Vorlauf von mindestens fünf Jahren".
  Expected: about six months in ten years. Our check with L2 at 65: 0.76 years in ten years, times two thirds, is 6.1 months.
- Draft bill, page 12 (§ 35): "Hiervon werden zwei Drittel berücksichtigt." Page 153: "Ein Rückgang bei der Lebenserwartung führt zu einem Absinken der Regelaltersgrenze."
  Changes are added up without rounding and applied in full months. Page 111: "Die Altersgrenzen sind für Versicherte im Alter von 60 Jahren bekannt."
- Council, page 82, paragraph 487: "mindestens im Verhältnis von 2:1". One member disagrees (paragraph 488).

**Self-employed in the draft bill** (page 113): compulsory from 1 January 2030 for those who start from 1 January 2027 on. Those already self-employed stay out but may join until the end of 2031. The commission wanted to include
them unless they opt out (page 51). **Civil servants are not included**: the commission calls it an ideal and names constitutional limits (page 51, 53).

## Traps and open points

- The older tables leave trainees out by age, the newer ones include them. Compare 2015 and 2025 only in the total, or after taking trainees out.
- The employment agency's group "65 to regular age" jumped by 15% between December 2024 and March 2025, for marginal jobs by 17%, when the regular age rose by two months. The method note could not be read from the file. The shares above the regular
  age for 2025 may therefore be a few points too high; those below it hardly move.
- Before 2021 the pension insurance did not count insured jobs above the regular age in full. The total for 2020 of paper 21/8887 (41,947) covers only those below it.
- `iaq-2026` and `diw-2026` are research institutes, not offices. `bmas-643` and `bmas-676` were written for the ministry, which does not answer for their numbers.
- **The website of the pension insurance was down for maintenance.** Its statistics probably hold working pensioners by single age, and supplements for a late start. Try again.

## Run again

`node data/facts/de-coverage/extract/coverage.mjs [folder]`. The folder keeps the Excel files and the answer of Eurostat; without them they are fetched again. Eurostat and the employment agency revise their
figures, so a new answer needs a new document name.
