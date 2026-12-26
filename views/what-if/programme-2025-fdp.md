# What would the tax and benefit plans of FDP for the election of 2025, as ZEW turned them into numbers, change for typical households?

Question DE-programme-2025-fdp. Income after tax and contributions of households of employees without children, by the law of 2024 as it was known on 2024-12-20
and with the changes. **These are differences between two calculations with the same pay, not forecasts.** Grade: **fair** (reasons below).

| What changes | From | To | Unit | Starts | Ends | Source |
| --- | --- | --- | --- | --- | --- | --- |
| basic allowance | 11,784 | 12,784 | euros a year, goes on with prices | 2025-01-01 | for good | zew |
| basic income support single | 563 | 537 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the 14th report on the subsistence minimum without printing the amount; looked up there, page 5 |
| basic support child 14 to 17 | 471 | 450 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the 14th report on the subsistence minimum without printing the amount; looked up there, page 7 |
| basic support child 6 to 13 | 390 | 372 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the 14th report on the subsistence minimum without printing the amount; looked up there, page 7 |
| basic support child under 6 | 357 | 341 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the 14th report on the subsistence minimum without printing the amount; looked up there, page 7 |
| basic support partner | 506 | 483 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the 14th report on the subsistence minimum without printing the amount; looked up there, page 5 |
| basic support pay kept | no rule | 0.25 | share | 2025-01-01 | for good | zew |
| highest rate from | 277,825 | 295,328 | euros a year, goes on with prices | 2025-01-01 | for good | zew |
| housing benefit exists | 1 | 0 | yes or no | 2025-01-01 | for good | zew |
| payment per person | no rule | 136 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| second zone from | 17,005 | 12,784 | euros a year, goes on with prices | 2025-01-01 | for good | zew |
| second zone rate | 0.24 | 0.14 | share | 2025-01-01 | for good | zew |
| solidarity rate | 0.055 | 0 | share | 2025-01-01 | for good | zew |
| top rate from | 66,760 | 96,600 | euros a year, goes on with prices | 2025-01-01 | for good | zew |

## Income in euros a year, with what holds in 2025

| Household | Pay | Without the change | With the change | Difference |
| --- | --- | --- | --- | --- |
| single | 40,000 | 26,893 | 28,621 | +1,728 |
| single | 60,000 | 37,537 | 40,744 | +3,207 |
| single | 80,000 | 48,366 | 53,306 | +4,940 |
| single | 120,000 | 69,087 | 77,465 | +8,378 |
| couple, one earner | 60,000 | 42,106 | 44,248 | +2,142 |
| couple, one earner | 80,000 | 54,755 | 58,487 | +3,732 |
| couple, one earner | 120,000 | 80,709 | 88,061 | +7,352 |
| couple, one earner | 180,000 | 114,949 | 128,793 | +13,844 |

## What the calculation takes for granted

- Pay, contributions and every amount that the question does not name stay as in the year whose law is the starting point, later too.
- Nobody works more or less, marries, moves or earns other pay because of the tax.
- The other corners of the tax curve stay where they are unless the question moves them.
- All benefits that are due are applied for and paid for the whole year. Savings are not looked at.
- The standard need also sets how much housing benefit counts of a pension, and the extra need of single parents.
- The amounts for children of other ages have levers of their own.
- The part of pay that is kept counts for the child supplement as well, because the supplement measures income by the rules of basic support.
- Without housing benefit a household gets basic support if it falls below its needs. The child supplement stays unless the question changes it.
- Everybody gets the payment per person in full, and it is not taxed.
- Between two corners of the curve the rate on the next euro rises in a straight line. The first rate stays as it is.

## Not counted

- Interest and dividends free of tax up to 2,000 euros a year instead of 1,000: no household here has income from capital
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
| fit | fair | Tax, contributions and the main benefits are complete. How people react is missing. Our own assumption: basic income support single, basic support child 14 to 17, basic support child 6 to 13, basic support child under 6, basic support partner. |

## Sources

- zew: [Stichnoth and Hebsaker, Reformvorschläge der Parteien zur Bundestagswahl 2025, ZEW, page 9 of the PDF (printed 8); a rise is added to the amount of 2024](https://ftp.zew.de/pub/zew-docs/gutachten/Bundestagswahlprogramme_ZEW_2025.pdf), 2025-01-17
- existence-14: [14th report on the subsistence minimum, Bundestag printed paper 20/4443, pages 5 and 7](https://dserver.bundestag.de/btd/20/044/2004443.pdf), 2022-11-02
