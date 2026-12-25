# Does the loop meet the reports' own forecasts?

Second layer of proof ([BUILD.md](../../BUILD.md)). The loop gets a pension report's own assumptions and accounts. Then its forecast is held against the forecast in the same report, year by year.
Nothing here is held against what really came, so the locked reports may be used.

**Result: yes.** On average over all 22 reports the contribution rate is 0.06 points off and the pension level 0.11 points. The limits are 0.2 and 0.3 points.

Printed by `node replays/de-pensions/reproduce.ts`, checked by a test. Each cell: average miss / largest miss in a single year, over 14 forecast years. The last column counts the years that are
further off than 0.2 points (rate), 0.4% (value), 0.3 points (level) or 1.5% (federal money without contributions for children and refunds).

| Report | Rate, points | Value, % | Level, points | Federal money, % | Years outside |
| --- | --- | --- | --- | --- | --- |
| 2005 | 0.11 / 0.30 | 0.25 / 0.66 | 0.28 / 0.54 | 1.01 / 1.83 | rate 1, value 2, level 6, federal 6 |
| 2006 | 0.08 / 0.40 | 0.33 / 1.14 | 0.26 / 0.47 | 1.06 / 2.48 | rate 1, value 6, level 6, federal 3 |
| 2007 | 0.09 / 0.30 | 0.66 / 0.76 | 0.44 / 0.64 | 1.28 / 1.93 | rate 1, value 14, level 13, federal 5 |
| 2008 | 0.11 / 0.50 | 0.18 / 0.92 | 0.07 / 0.25 | 0.38 / 1.70 | rate 1, value 1, federal 1 |
| 2009 | 0.08 / 0.30 | 0.13 / 0.30 | 0.08 / 0.21 | 0.57 / 1.10 | rate 1 |
| 2010 | 0.03 / 0.20 | 0.05 / 0.14 | 0.05 / 0.10 | 0.36 / 0.91 | none |
| 2011 | 0.09 / 0.30 | 0.33 / 0.50 | 0.18 / 0.32 | 1.03 / 2.17 | rate 1, value 4, level 1, federal 3 |
| 2012 | 0.04 / 0.10 | 0.11 / 0.32 | 0.05 / 0.11 | 0.36 / 1.20 | none |
| 2013 | 0.07 / 0.10 | 0.15 / 0.39 | 0.07 / 0.13 | 0.37 / 0.93 | none |
| 2014 | 0.07 / 0.10 | 0.24 / 1.17 | 0.19 / 0.41 | 0.40 / 0.80 | value 1, level 1 |
| 2015 | 0.05 / 0.20 | 0.19 / 0.36 | 0.17 / 0.31 | 0.31 / 0.94 | level 1 |
| 2016 | 0.06 / 0.50 | 0.51 / 0.67 | 0.16 / 0.32 | 0.45 / 1.74 | rate 1, value 12, level 1, federal 1 |
| 2017 | 0.03 / 0.10 | 0.12 / 0.24 | 0.10 / 0.20 | 0.17 / 0.60 | none |
| 2018 | 0.06 / 0.30 | 0.18 / 0.45 | 0.07 / 0.30 | 0.37 / 0.81 | rate 1, value 1 |
| 2019 | 0.06 / 0.20 | 0.20 / 0.37 | 0.04 / 0.12 | 0.24 / 0.80 | none |
| 2020 | 0.06 / 0.10 | 0.12 / 0.28 | 0.07 / 0.19 | 0.27 / 1.17 | none |
| 2021 | 0.06 / 0.20 | 0.12 / 0.19 | 0.07 / 0.17 | 0.54 / 0.86 | none |
| 2022 | 0.04 / 0.20 | 0.16 / 0.28 | 0.04 / 0.09 | 0.27 / 0.74 | none |
| 2023 | 0.04 / 0.10 | 0.12 / 0.33 | 0.05 / 0.08 | 0.19 / 0.43 | none |
| 2024 | 0.10 / 0.20 | 0.10 / 0.17 | 0.01 / 0.01 | 0.92 / 1.28 | none |
| 2025 | 0.01 / 0.10 | 0.03 / 0.14 | 0.02 / 0.06 | 0.14 / 0.34 | none |
| 2026 | 0.04 / 0.10 | 0.07 / 0.20 | 0.04 / 0.15 | 0.15 / 0.43 | none |
| All | 0.06 / 0.50 | 0.20 / 1.17 | 0.11 / 0.64 | 0.49 / 2.48 | |

## What goes in, and what is tested

- **In, as printed:** the accounts of the first year, growth of pay, insured pay and employees, the subsidy rate for health insurance, the law known on that day with its bills.
- **In, worked out of the report's tables:** contributors from contributions, points from spending on pensions, children, the unemployed, rehabilitation, yield, and how pensions split between West and
  East (from the split of federal money, section 287e). After the first five years contributors come from total income, and points from the count of standard pensions.
- **Tested:** the rate, the value, the level, the general subsidy and how they act on each other. So a good match says that the rules are right. It does not say that we could have forecast the volumes.
- **An independent check:** the ageing factor is printed in every report but 2024 and never goes in. The loop meets it within 0.0025 in all years, and within 0.0006 from 2022 on.

## Reports with years outside the limits

Three figures are missing in the reports. For 2007, 2011 and 2024 we tested what they change; elsewhere they are the likely cause, not a proven one:

1. **Insured pay of the year before the report.** It moves the first rise, and every later value starts from there. We take the forecast of the report one year older.
2. **Value added tax.** The additional subsidy follows it. We let it grow like the sum of all wages.
3. **Average spending on private saving,** which came off net pay until 2018 (section 154 (3) as of 2004). We keep the share of the first year.

The rate moves only when the reserve hits a limit. So a small gap in the reserve can shift a rise by a year, which shows as one large miss in a single year.

- **2005:** level up to 0.5 points too low from 2009 on: probably because private saving was still to rise. Federal money 1.0 to 1.8% too low from 2011 on. The rate is cut in 2012 already, in the report in 2013.
- **2006:** level 0.4 to 0.5 points too low from 2008 to 2012, probably also private saving. Federal money too low: in 2007 the additional subsidies rise by 2.3% in the report and by 0.5% here. The rate of 2019 rises a
  year later.
- **2007:** the pension value is 0.7% too low from the first rise on, and the level with it. The older report put growth of insured pay in 2006 at 0.2%; the regulation of 2008 has 0.74%. With that
  figure the average miss falls from 0.66 to 0.25% (value) and from 0.44 to 0.22 points (level). We do not use it, as it came out after the report.
- **2008:** one event: the rate rises in 2019 here and in 2018 in the report. That moves the rate and federal money of 2018 and the value of 2019.
- **2009:** one event: the rate rises in 2020 here and in 2021 in the report.
- **2011:** in the first year the additional subsidies rise by 4.5% in the report and by 2.6% here, and the gap stays. With value added tax worked back from the report, federal money is
  0.28% off instead of 1.03%. The first rise is 0.3 points lower, probably because the report prints pay for all of Germany and the formula takes the West. The rate rises in 2020 by 0.3 points less.
- **2014:** the value of 2015 is 1.2% too high. A revision of the national accounts held that rise down for one year (report of 2015, page 30), which the pay growth in the report does not show. From
  2016 on the value is right again; the level of 2016 is 0.4 points too high.
- **2015:** level 0.31 instead of 0.30 points off in 2018. Not looked into.
- **2016:** the first rise is 0.6 points too high (probably insured pay of 2015 and pay in the West) and the value stays there. The rate rises to 19.4% in 2022 here and to 18.9% in the report.
- **2018:** the first rise is 0.5 points too high, probably for the same reason. The rate of 2023 is 0.3 points higher here; the year after it is within 0.1 points.

The additional subsidies of 2024 are the same case as in 2011: the report has them 0.1% higher in 2025, the wages say 2.4%. With growth of value added tax worked back from the report (-1.0% in 2025, after
a high estimate for 2024) federal money is 0.25% off instead of 0.92%. That would be using the result as an input, so the table does without.

## What had been wrong

Roughly in order of effect on the contribution rate. Each change has its paragraph or page in the code or in `rules/de/pension/law-money.json`.

| Cause | Reports | Source |
| --- | --- | --- |
| Pay after the fifth year stood still at 2.0 to 2.9% where the report lets it climb to 3% | 2005 to 2012 | average pay of every year, table B 12 to B 14 |
| The eastern value jumped to the western one after the fifth year | 2005 to 2016 | text on long-term pay: 100% by 2030; from 2016 the same growth |
| Contributions of 2006 paid early (9.5 and 10.5 billion) and lost ones for people on Arbeitslosengeld II (2007, 2011) counted as people at work | 2005, 2006, 2010 | pages 33 and 9; 33; 77 |
| Health subsidy: the rate of each year instead of the first one, as members alone paid the additional rate until 2018 | 2005 to 2010 | tables B 2 and B 3 |
| The ageing factor used forecasts of pay for years whose average pay was already set by decree | 2005 to 2021 | § 69 (2) SGB VI; the decrees of each autumn |
| Subsidy for the East follows eastern pensions | 2005 to 2022 | § 287e SGB VI |
| The fund of 2024 was counted as contributions as well | 2024 | page 47 |
| Pension level: yearly average of the value, average pay, contributions as paid in fact | 2005 to 2017 | § 154 (3) SGB VI as of 2004; Bundestag 19/4668, page 34 |
| Contribution rates of care and unemployment insurance were missing or stood still | 2005 to 2018 | § 55 SGB XI, § 341 SGB III |
| Skipped cuts made up from 2012 on in five steps | 2005 | page 18 |
