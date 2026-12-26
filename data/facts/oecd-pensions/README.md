# The OECD's pensions of typical earners, and rates to convert currencies

For testing our pension rules of other countries. Pass mark of the plan: the pension of an average earner within 2 points of the OECD.
Record format: [BUILD.md](../../../BUILD.md). Everything was read on 26 December 2026.

| File | What | Rows |
| --- | --- | --- |
| `figures/oecd.csv` | "Pensions at a Glance", editions 2025 (`pag-2025`, rules of 2024) and 2023 (`pag-2023`, rules of 2022) | 1,088 |
| `figures/exchange.csv` | euro exchange rates and purchasing power parities, 1999 to 2025 | 918 |
| `figures/recipes.csv` | eight amounts and rates of Danish and Swedish law that the recipes below need; typed by the second reader | 8 |
| `extract/` | `oecd.mjs` and `exchange.mjs` write the first two files; `second-reader*.mjs` compare them again; `recipes.mjs` rebuilds the OECD's results | |

Places: DE, AT, NL, FR, SE, DK, IT, UK, US, JP; `OECD` is the plain mean of the 38 members, or an assumption that is the same everywhere.

## The numbers to hit

Edition 2025, mandatory schemes, first pension as a share of the last pay, the same for men and women in all ten countries.

| | Before tax: half pay | average pay | twice | After tax: half pay | average pay | twice | Career from 22 to |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Germany | 46.3% | **42.1%** | 30.2% | 57.7% | **53.3%** | 38.8% | 67 |
| Austria | 74.1% | **74.1%** | 52.5% | 84.8% | **86.8%** | 62.4% | 65 |
| Netherlands | 86.6% | **74.7%** | 68.8% | 97.2% | **96.0%** | 89.7% | 70 |
| France | 56.6% | **56.6%** | 47.4% | 66.1% | **70.0%** | 58.9% | 65 |
| Sweden | 64.2% | **63.7%** | 78.3% | 67.4% | **66.3%** | 84.4% | 70 |
| Denmark | 115.2% | **72.7%** | 53.6% | 116.7% | **77.1%** | 63.6% | 74 |
| Italy | 70.6% | **70.6%** | 70.3% | 70.4% | **79.0%** | 81.9% | 70 |
| United Kingdom | 65.6% | **44.7%** | 29.9% | 76.2% | **54.2%** | 39.5% | 68 |
| United States | 50.5% | **39.7%** | 28.5% | 62.5% | **51.3%** | 40.0% | 67 |
| Japan | 51.4% | **36.5%** | 29.0% | 61.8% | **42.4%** | 34.0% | 65 |

## What the OECD assumes

Page 162 of the 2025 edition, page 150 of the 2023 edition. The numbers are the same in both.

- One single person starts work at 22 in 2024 (born 2002) and works without a gap until the normal retirement age of the future. In the 2023 edition: starts in 2022, born 2000.
- He or she always earns the same multiple of average pay. So last pay and average pay over the life, carried forward with pay growth, are the same thing.
- Prices grow by 2% a year, pay by 1.25% above prices, together 3.275%.
- Savings earn 2.5% above prices after costs. Later payments are valued with 1.5% above prices.
- When savings are turned into a pension, 10% is lost to costs and fees. The pension then rises with prices for life.
- Death rates come from the United Nations, by country, including the improvements still to come. The 2025 edition says accounts without savings (Sweden, Italy) use the country's own figures instead.
- The laws of today, with all changes already decided. Amounts in tax law and limits on insured pay grow with average pay.
- Included are schemes everybody has to join, and works pensions that cover at least 85% of employees: Denmark, the Netherlands, Sweden, the United Kingdom. Civil servants are left out.
- Pay is that of full-time employees in sections B to N of the economy (industry and most services), with bonuses and overtime, before tax.

Other assumptions were tried as well (variants ending in `/low-growth` and `/assumptions-2021`): pay +0.75%, prices +1%, return 2%, discount 1%; and the older ones with return 3%, discount 2%.
They are good second tests: Germany stays at 42.1%, the Netherlands move from 74.7% to 73.0%, France from 56.6% to 60.8%.

## Rules of the schemes as the OECD describes them

Table 3.4, page 155 of the 2025 edition. Numbers are in `figures/oecd.csv`; the words are only here. Typed from the picture of the page.

| | Kind | Which pay counts | Past pay grows with | Pension grows with | Limit on insured pay |
| --- | --- | --- | --- | --- | --- |
| Germany | points | whole life | pay | pay, less if contributors become fewer or the contribution rate rises | 1.43 |
| Austria | 1.78% a year | whole life | pay | prices | 1.42 |
| Netherlands | basic pension, plus works pension with own savings (18.6%) | | | basic: net minimum wage (table 3.3, page 153) | none |
| France | 1.16% a year, plus points | best 25 years; points: whole life | prices; points: pay | prices | 1.01 and 8.11 |
| Sweden | account without savings, account with savings, works pension | whole life | pay | pay minus 1.6%, less if the balance is short | 1.14, 1.14, none (more is paid in from 1.06 on) |
| Denmark | basic pension, plus works pension with own savings (12%) | | | basic: pay (table 3.3) | none |
| Italy | account without savings (33%) | whole life | output (GDP) | prices; for high pensions 75% of that | 1.83 |
| United Kingdom | basic pension, plus savings account (8%) | | | basic: highest of prices, pay or 2.5% (table 3.3) | 0.98 |
| United States | 1.21% a year on average, falls with pay | best 35 years | pay until 60, prices from 62 to 67 | prices | 2.39 |
| Japan | basic pension, plus 0.55% a year | whole life | pay | pay until 67, then prices | 2.27 |

`accrual_effective` times the years from 22 to the retirement age gives the pension of a man on average pay from that scheme. Germany: 0.94% times 45 years is 42.3%, printed 42.1%.

## Recipes: what the OECD counts, country by country

Written by the second reader so that the law of a country can be coded and meet the figure for the right reasons. Pages are those of the PDF of the 2025 edition. **Printed** stands in the report.
**Rebuilt** was worked out in `extract/recipes.mjs` from printed numbers and fits, but the report does not say it. **Open** is not explained.

The same for all: one single person who has always lived in the country, 22 in 2024, works every year at the same multiple of average pay until the age below (pages 152 and 162). First
pension divided by last pay. Pension law of 2024 with all changes already decided. Limits on insured pay and amounts in tax law rise with average pay (page 163). The rest is under "What the OECD assumes" above.

### Germany: 42.1% before tax, 53.3% after

- Printed: only the state pension (points), age 67, 45 years, whole career, insured pay up to 1.43 times average pay (pages 149, 155, 160). Works and private pensions are voluntary here and **not** included: with them 53.4% (page 167).
- Printed: past pay grows with pay. The pension value grows less than pay when there are fewer contributors per pensioner or the contribution rate rises (page 155).
- Rebuilt: 63,288 euros are 1.344 points a year, so 60.5 points. **With the pension value of July 2024 (39.32 euros) this gives 45.1%, not 42.1%: 3 points too much, more than the pass mark.** The OECD's
  pension value therefore falls about 7% behind pay until around 2069. Open: by which path, and
  whether the OECD divides by the final average pay of 2024 (47,085, used here) or an earlier estimate. A test has to run the pension value forward; the value of today misses.
- Rebuilt: twice average pay is 42.1 times 1.43 / 2. Printed: a low earner gets 46.3% because of the basic pension supplement, which needs 33 years (page 182; 2023 edition, page 138).

### Austria: 74.1% before tax, 86.8% after

- Printed: only the state pension, 1.78% of pay a year, whole career, past pay raised with pay, limit 1.42 (page 155). Age 65 for men **and women** of this birth year (page 158), 43 years.
- Rebuilt: 1.78% times 43 is 76.5%, not 74.1%. The gap is exactly one year of pay growth (3.275%): past pay is raised one year late. The same step gives 75.2% under low growth, as printed (page 189).
- The minimum pension (35.9% of average pay, page 151) does not matter: even at half pay the pension is 37%.

### Netherlands: 74.7% before tax, 96.0% after

- Printed: basic pension 28.6% of average pay for everybody (2% per year of residence, full here) plus works pension 46.1% (pages 152, 167). Age 70, 48 years. The basic pension keeps pace with the net
  minimum wage (page 153).
- Printed: the works pension is a savings account with 18.6% of pay, although it was still a promised pension in 2024, because all new rights have to be savings accounts from 2028 (pages 148, 149, 155). Only pay above a threshold counts
  (page 140).
- Rebuilt: the threshold is 0.267 times average pay, 17,570 euros. It follows from the three printed works pensions (29.3, 46.1, 54.5). Without it the works pension would be 62%. The
  tax rules' lowest threshold for 2024 is 17,545 euros according to a tax adviser's page, not checked at an official source.
- Rebuilt: 18.6%, 48 years, return 2.5% above prices, 10% lost, paid out over about 17.5 yearly pensions: 45.4% against 46.1%.
- The insured pay limit is "none" in table 3.4 and 2.09 in table 8.1 (page 223). At up to twice average pay both give the same.

### France: 56.6% before tax, 70.0% after

- Printed: basic pension of the private sector plus the points scheme for employees (Agirc-Arrco), both public. Age 65, because a full pension needs 43 years and work starts at 22 (page 144, note 25; not
  the legal 64). A mother of children could go at 64, the OECD's woman has none.
- Printed: basic pension from the best 25 years, past pay raised with **prices**, 1.16% a year (50% after 43 years), limit 1.01 times average pay (page 155).
- Rebuilt: because pay grows 1.25% faster than prices, the best 25 years are worth 85% of the last pay: 50% times 0.854 = 42.7%, printed 0.99% times 43 = 42.6%.
- Points scheme: 0.32% times 43 = 13.8%, up to 8.11 times average pay. Open: how the price and the value of a point move. Low growth lifts the total to 60.8% (page 189), and the basic pension explains only
  2.7 of these 4.2 points.
- The minimum pension (23.8% of average pay, page 151) does not matter at half pay, where the pension is 28.3% of average pay.

### Sweden: 63.7% before tax, 66.3% after

- Printed: account without savings 14.9%, account with savings 2.3%, both up to 1.14 times average pay, and the works pension, age 70, 48 years (pages 155, 160). Together 50.1% public and 13.6% works pension
  (page 167). The guarantee pension hardly pays anything, even at half average pay (50.6 against 50.1%).
- Printed: the account without savings grows with pay, the pension afterwards with pay minus 1.6%. It is turned into a pension with Sweden's **own** life expectancy, the other two with the UN's (pages 155, 162).
- Rebuilt: 14.9% times 48 years shared out over 16.9 years gives the printed 0.88% a year. The 10% loss is only for savings (page 162).
- Rebuilt: the works pension takes 4.5% up to **1.064 times average pay (7.5 income base amounts, 571,500 kronor)** and 30% above. This gives 49.7% at twice average pay, as printed. With 1.14 it would be 46.6%.
  The limit of the public pension is higher (8.07 base amounts) because it counts pay before the pension contribution.
- Open: 4.5% over all 48 years gives 14.5%, the OECD prints 13.6%. Contributions from 25 instead of 22 would give about 13.3%. The report does not say.

### Denmark: 72.7% before tax, 77.1% after

- Printed: basic pension (16.3% of average pay), supplement that falls with other income (18.9%), ATP, and a works pension with 12% of pay, "a typical rate". Age **74**, 52 years (pages 149, 151, 155, 160). Basic
  pension and supplement keep pace with pay (page 153). Public 29.0%, works pension 43.8% at every pay level (page 167).
- Rebuilt, with the Danish rates of 2024 for a person living alone: ATP is worth 3.3% of average pay. The supplement loses 30.9% of the income (works pension and ATP) above 82,100 kronor (without the passing rise of
  this limit by 11,300). This gives 71.4, 28.9 and
  9.8% for half, average and twice average pay; printed 71.4, 29.0 and 9.8%.
- Rebuilt: 12% over 52 years with a return of 2.5% above prices gives 52.2%, far more than 43.8%. With the Danish tax of 15.3% on the return of pension savings it is 43.4%. **Taxing the return every
  year closes the gap.** The report does not mention such a tax, so this is a conclusion from the numbers, not a statement of the OECD.
- The age 74 rests on the link to life expectancy. The report itself says Denmark may loosen it (page 42). Take 74 to meet the figure, not as a forecast.

### After tax

`tax_share_worker` and `tax_share_pensioner` hold the two tax shares behind the figure for average pay: (before tax) x (1 - pensioner) / (1 - worker). Income tax and the person's own contributions count, of 2024, all amounts
rising with pay (page 163). The worker's side follows the OECD's "Taxing Wages".

| | Worker | Pensioner | Relief for pensioners (table 4.3, page 169) | Contributions on pensions |
| --- | --- | --- | --- | --- |
| Germany | 38.0% | 21.6% | pensions partly free of tax | low |
| Austria | 32.3% | 20.7% | none | low |
| Netherlands | 35.7% | 17.4% | extra allowance or credit | low |
| France | 33.1% | 17.2% | extra allowance or credit | low |
| Sweden | 23.1% | 20.0% | extra allowance or credit | none |
| Denmark | 35.9% | 32.1% | none | none |

## How to read `variant`

- `mandatory/pay-1/men`: all mandatory schemes, average pay, men. Pay levels are `pay-0.5`, `pay-1`, `pay-2`.
- `public`, `private-mandatory`: the parts, printed for men. `voluntary`, `with-voluntary`: Germany and the United States only.
- `retiring-now/...` and `starting-work/...`: ages, deductions and additions by scheme. Short names of the OECD: `db` a promised share of pay, `ndc` account without savings, `fdc` account with savings,
  `occ` works pension, `t` means-tested, `min` minimum pension, `atp` the Danish extra pension. `low` and `high` where it depends on years.
- `about` is the year whose rules count: 2024 or 2022. For `life_expectancy_65` it is the year in which the people are 65.

## Traps

- **"Average pay" is not that of national law.** For Germany in 2024 the OECD takes 63,288 euros; the pension law's average is 47,085 (`btd-21-8020` in `../de-pensions`). An "average earner" of the OECD
  earns 1.34 points a year, not 1. Always start from `average_pay`.
- **Do not compare 42.1% with the German pension level.** That one is measured for 45 points and before tax but after social contributions.
- **The future ages are far off:** Denmark 74, Sweden, Italy and the Netherlands 70. With today's age the same rules give much less.
- **Denmark and the Netherlands depend mostly on savings**, so on the assumed 2.5% and on life expectancy, not only on law.

## Checks

The scripts stop if one fails.

- The mean of all 38 members, worked out from every row of the page, equals the printed mean (tables 4.1, 4.2, 4.4, 4.6, 4.7, 5.4). So no row is lost and no column shifted.
- 270 cells of the 2025 edition were compared with the [OECD's open data service](https://sdmx.oecd.org/public/rest/), all the same. The service has no older edition, so 2023 rests on the means and on the second reader.
- Public plus private gives the total; average pay fits the printed dollar amounts; retirement ages in table 3.5 fit the service.
- Eurostat's parity divided by the ECB's exchange rate gives Eurostat's own price level for every year.
- The ECB's yearly averages and the OECD's differ by less than 1%. The parities differ by more than 1% in 13 of 270 cases for household spending, most for Denmark 2023 (3.4%) and 2025 (2.8%): the
  OECD's table seems to hold an older edition.

**Second reader, 26 December 2026.** All 589 rows of the two reports for Germany, Austria, the Netherlands, France, Sweden and Denmark and all assumptions were read again, the tables from pictures of the pages, the assumptions from the
text, and typed without the first script: no number was wrong. The 36 rows of these countries from the data service were fetched again. All 918 exchange rates and parities were compared with other tables of the ECB and Eurostat. Three notes were
wrong and are corrected: "varies with pay" stood at all three Swedish rates but belongs to the works pension only; where the 30% start; ATP in the Danish rate. Added: the tax shares. The rows of Italy, the UK,
the US and Japan were not read again.

## Mistakes in the sources

- **Data service:** "mandatory and voluntary" before tax repeats the mandatory figure. Germany shows 42.1 instead of 53.4, the United States 39.7 instead of 74.8. We took the printed table 4.2.
- **Data service:** the "average tax rate of workers" (`ATRW`: Germany 16.4%, Sweden 3.1%, Denmark 3.8%) is not that rate. It is the light part of the bars in figure 4.3 (page 169): worker minus
  pensioner. Worker = `ATRW` + `ATRAEP`, for Germany 16.4 + 21.6 = 38.0%. With this sum the step to after tax fits in all ten countries within 0.2 points. Recorded as `tax_share_worker`.
- **2025, page 155:** the note says the Danish extra pension ATP is in the last column. It is not: 0.84% times 52 years is 43.7%, the works pension alone (43.8%). ATP is in the public part.
- **2025, page 166:** Sweden's 30% are said to start at the limit of the public pension (1.14 in table 3.4). Page 186 says 1.08, table 8.1 (page 223) 1.06. Only 1.06 gives the printed 49.7%.
- **2025, table 8.1:** Austria's limit on insured pay is 1.38, in table 3.4 it is 1.42. The results fit 1.42.
- **2025, table 4.2:** Germany at half pay has 46.3 plus 11.2, but the total says 56.8, not 57.5.
- **2025, page 158:** the text says the age in Italy was 63 in 2024. Table 3.5 and the service say 64.8 for men and 63.8 for women; 63 is the early age. Recorded: the table.
- **2023, table 3.6:** the deduction in the French points scheme reads "4-5.7.0%". Left out.
- **Sweden, saved account:** the table gives 2.3% for the account with savings, a note in the 2023 edition 2.5%. Probably 2.3% of full pay and 2.5% of insured pay; the report does not say so.

## Where the reports come from

The OECD's website refuses automated readers. Both reports were read on [socialprotection.org](https://socialprotection.org/publications/pensions-at-a-glance-2025), a library for social protection run
by others. That is not the OECD and not a ministry. The 2025 report is under an open licence (CC BY 4.0), and its numbers agree with the OECD's own service.

- `published` for 2025 is the day of the launch, known only from search results. The 2023 copy is the revised version "February 2024"; the end of that month stands there, because the day is not printed.
- `pag-service` and the parities carry the day of reading or of the edition, so a replay to an earlier day will not find them. The exchange rates were known at the end of each year.

## Missing

- **Country profiles** (http://oe.cd/pag): the full rules, tax and contributions of each country as the OECD models them. No official copy could be opened (tried again by the second reader). The recipes above replace part of it.
- Pension 14 or 15 years after retirement (figure 4.2): only drawn, no numbers.
- The number of years each scheme pays by the OECD's death rates, and the value of a yearly pension per euro saved: not printed. `life_expectancy_65` for 2024 and 2065 is the closest.

## Converting money

- `exchange_rate_euro`: `average` for pay and trade, `end-of-year` for debt and savings. Sweden, Denmark, also US, UK, JP.
- `ppp_household`: national money that buys what 1 euro buys on average in the EU (27 countries). **Against Germany: divide by the value of Germany, against the euro area by that of `EA20`.**
  Example 2025: Sweden 13.5419 / Germany 1.06936 = 12.66 kronor buy what 1 euro buys in Germany; the exchange rate was 11.07.
- `ppp_actual_consumption` also counts what the state provides, such as schools and health care. Use it for living standards, not for pensions paid out.

## Run again

`node data/facts/oecd-pensions/extract/oecd.mjs [folder]` and `node data/facts/oecd-pensions/extract/exchange.mjs [folder]`. The folder keeps the raw answers; without them they are fetched again. A new
edition at Eurostat stops the script, because it needs its own document.
