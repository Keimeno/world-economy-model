# German income tax: who pays it, by which law, and what laws were expected to cost

For the calculator [cases/de/tax-money.ts](../../../cases/de/tax-money.ts), tested in [replays/tax-laws/](../../../replays/tax-laws/README.md). Read on 26 December 2026. A second agent read the statistics of 2018 to 2022 again from the office's tables, with a
program of its own: all 4,832 cells by income and 840 on work expenses are the same. For 2013, 2015 and
2016 it compared one of the two tables with the page by eye, and it opened every page named in `estimates.csv`. The tables of 2012, 2014 and 2017 have no second reading.

| File | What it holds | From |
| --- | --- | --- |
| `figures/classes-<year>.csv` | taxpayers, taxable income and tax by class of taxable income, for people taxed alone and couples taxed together. 2012 to 2022 | income tax statistics of Destatis (EVAS 73111) |
| `figures/expenses.csv` | work expenses by pay: how many have the flat deduction, how many claim more, and how much. 2021 and 2022 | the same, table 08 |
| `figures/totals-by-year.csv` | main lines of all years 2014 to 2022 | the same, table 07 |
| `figures/law.csv` | corners and rates of the curve 2013 to 2023, surcharge, flat deduction, allowances. From 2024 on they are in [rules/de/tax/law.json](../../../rules/de/tax/law.json) | finance ministry's data collection, Bundestag papers |
| `figures/children.csv` | child benefit by order of the children, and how many children get it | employment agency, finance ministry |
| `figures/money.csv` | cash receipts of the taxes, the surcharge on income tax alone, what joint taxation of couples costs | finance ministry |
| `estimates.csv` | what the finance ministry printed for the effect of a law **in a full year**, step by step | Bundestag papers |
| `whole-laws.csv` | the same for whole laws as they were passed | Bundestag papers |
| `rules-of-thumb.csv` | the ministry's rules of thumb for 2027. It also prints 100 euros more basic allowance with a higher first rate (-0.7), which is not in the file | finance ministry |
| `rules-of-thumb-earlier.csv` | its rules for higher rates in 2015, 2016, 2018, 2020 and 2023 | finance ministry |

`extract/statistics.mjs` reads the statistics, `extract/papers.mjs` the rest. The second one also looks up every estimate on the page it names.

## What the statistics print, and what not

- **Newest edition: 2022**, published on 10 June 2026. By class of taxable income: taxpayers, taxable income, tax by the curve, reductions, tax due, those with the tax allowances for children and the child benefit
  added to their tax, single parents and their relief, employees and their income, capital income in the assessment.
- **By pay, not by taxable income:** work expenses. 27.0 million cases had the flat deduction in 2022, 13.8 million claimed more, 3,026 euros on average.
- **Not printed:** the number of children, children of parents who are better off with child benefit, how the income of a couple falls on the two, distance to work, costs of child care, pay by age, most capital income.
- `taxpayers` leaves out people whose taxable income is exactly 0. A couple counts once.
- For 12.8 million people without a tax return in 2022 the tax is the wage tax withheld.
- **2012 is preliminary and holds assessed taxpayers only,** so the calculator does not use it. 2015 was read from a copy of the office's PDF at FragDenStaat, because we did not find the file at the office.
- The older PDFs print numbers with blanks inside ("1 325 9 199"). The script tries all ways to read a row and takes the only one with which every column adds up to the printed total.
- In 2018 and 2019 the office hides the relief for single parents in four classes of couples with very high income. Those rows are missing here.
- In 2020, 2021 and 2022 a bonus was paid on top of child benefit. So fewer parents were better off with the tax allowances than in other years.

## The estimates

- `million_euros`: minus is less money for the state, as printed, all levels of government together, the surcharge included.
- `group`: `open` for laws passed up to 2020, `locked` from 2021 on (questions/programmes/RULES.md, rule 14), `draft` for the draft of September 2026, which is part of neither.
- `changes`: what the step changed. `other_corners_up=0.0165` moves all corners of the curve but the basic allowance up by 1.65%; `middle_corners_up` leaves the start of the highest rate where it is.
- `law_before` and `before` stand in the first step of a law: whose year's law it changes, and what was different then.
- Many steps are printed only in the draft. Parliament then changed some numbers: the act on inflation of 2022 went from 18.5 to 33.1 billion euros. So each step is compared with the numbers of the paper that priced it, and
  `whole-laws.csv` with the law as passed.

## Gaps

- **Flat deduction from 1,200 to 1,230 euros** (annual tax act 2022): the papers print no number for it. The same holds for the higher relief for single parents of 4,260 euros.
- The step of 2015 that moved the curve by 1.48% stands only in the whole law. The finance committee printed no single steps.
- The surcharge of 2025 and 2026 is printed as one number for a full year (525 million); the columns by year show 475 and 655.
- Child benefit for 2016 to 2019 comes from a table of the employment agency that names no day of publication; `published` is the date of the file.
- The number of children between 2015 and 2020 is not printed. The calculator draws a straight line.
