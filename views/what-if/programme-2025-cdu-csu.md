# What would the tax and benefit plans of CDU/CSU for the election of 2025, as ZEW turned them into numbers, change for typical households?

Question DE-programme-2025-cdu-csu. Income after tax and contributions of households of employees without children, by the law of 2024 as it was known on 2024-12-20
and with the changes. **These are differences between two calculations with the same pay, not forecasts.** Grade: **fair** (reasons below).

| What changes | From | To | Unit | Starts | Ends | Source |
| --- | --- | --- | --- | --- | --- | --- |
| basic allowance | 11,784 | 11,884 | euros a year, goes on with prices | 2025-01-01 | for good | zew |
| child benefit each child | 250 | 260 | euros a month, how it goes on is not given | 2025-01-01 | for good | zew |
| child tax allowance | 9,540 | 11,000 | euros a year, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW does not say whether the amount is for both parents; read as both parents together, with the part for care and education, and half of it for a single parent |
| highest rate from | 277,825 | 295,328 | euros a year, goes on with prices | 2025-01-01 | for good | zew |
| second zone rate | 0.24 | 0.21 | share | 2025-01-01 | for good | zew |
| single parent tax relief | 4,260 | 4,500 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| solidarity rate | 0.055 | 0 | share | 2025-01-01 | for good | zew |
| top rate from | 66,760 | 80,000 | euros a year, goes on with prices | 2025-01-01 | for good | zew |

## Income in euros a year, with what holds in 2025

| Household | Pay | Without the change | With the change | Difference |
| --- | --- | --- | --- | --- |
| single | 40,000 | 26,893 | 27,431 | +538 |
| single | 60,000 | 37,537 | 38,656 | +1,119 |
| single | 80,000 | 48,366 | 50,221 | +1,855 |
| single | 120,000 | 69,087 | 73,086 | +3,999 |
| couple, one earner | 60,000 | 42,106 | 42,696 | +590 |
| couple, one earner | 80,000 | 54,755 | 55,933 | +1,178 |
| couple, one earner | 120,000 | 80,709 | 83,333 | +2,624 |
| couple, one earner | 180,000 | 114,949 | 120,747 | +5,798 |

## What the calculation takes for granted

- Pay, contributions and every amount that the question does not name stay as in the year whose law is the starting point, later too.
- Nobody works more or less, marries, moves or earns other pay because of the tax.
- The other corners of the tax curve stay where they are unless the question moves them.
- All benefits that are due are applied for and paid for the whole year. Savings are not looked at.
- More child benefit lowers the advance on maintenance for single parents by as much, as section 2 (2) UhVorschG orders, so they may gain nothing.
- The highest child supplement stays as it is.
- A single parent has half of the tax allowance for a child. The tax office takes the allowance or child benefit, whichever is worth more.
- Between two corners of the curve the rate on the next euro rises in a straight line. The first rate stays as it is.
- What single parents get for the second and every further child stays as it is.

## Not counted

- Benefits: they are worked out, but no household on this page gets any. For low pay, children, single parents, two earners or a pension ask for one household: node views/household.ts '<household>' <question file>. All 25 households of the ZEW study are in views/HOUSEHOLDS.md.
- Civil servants, the self-employed, people without work who get unemployment benefit, parental benefit, student aid, and savings that shut out a benefit.
- Taxes on interest, wealth, inheritance and consumption, church tax, and the minimum wage.
- Who pays for the change, and how work, pay, rents and prices react to it.

## Grade

| Part | Mark | Why |
| --- | --- | --- |
| data | good | Every amount of the law with its official source. |
| checks | fair | The law gives official examples to the euro. For the seven programmes of 2025 we compared 175 results with those of ZEW: 128 lie within 25 euros a year. One of five household types passes, couples without children, and only with two readings of ours. |
| replays | fair | Nothing is forecast here, so nothing can be replayed. How people react to a tax has not been tested. |
| fit | fair | Tax, contributions and the main benefits are complete. How people react is missing. Our own assumption: child tax allowance. |

## Sources

- zew: [Stichnoth and Hebsaker, Reformvorschläge der Parteien zur Bundestagswahl 2025, ZEW, page 7 of the PDF (printed 6); a rise is added to the amount of 2024](https://ftp.zew.de/pub/zew-docs/gutachten/Bundestagswahlprogramme_ZEW_2025.pdf), 2025-01-17
