# What would the tax and benefit plans of Die Linke for the election of 2025, as ZEW turned them into numbers, change for typical households?

Question DE-programme-2025-die-linke. Income after tax and contributions of households of employees without children, by the law of 2024 as it was known on 2024-12-20
and with the changes. **These are differences between two calculations with the same pay, not forecasts.** Grade: **fair** (reasons below).

| What changes | From | To | Unit | Starts | Ends | Source |
| --- | --- | --- | --- | --- | --- | --- |
| basic allowance | 11,784 | 16,800 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| basic income support single | 563 | 813 | euros a month, how it goes on is not given | 2025-01-01 | for good | zew |
| basic support child 14 to 17 | 471 | 573 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the rates of Der Paritätische without printing the amount; looked up in that paper, page 9, figure 1 |
| basic support child 6 to 13 | 390 | 479 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the rates of Der Paritätische without printing the amount; looked up in that paper, page 9, figure 1 |
| basic support child under 6 | 357 | 402 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the rates of Der Paritätische without printing the amount; looked up in that paper, page 9, figure 1 |
| basic support floor single | no rule | 1,400 | euros a month, how it goes on is not given | 2025-01-01 | for good | zew |
| basic support partner | 506 | 732 | euros a month, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW takes over the rates of Der Paritätische without printing the amount; looked up in that paper, page 9, figure 1 |
| child benefit each child | 250 | 379 | euros a month, how it goes on is not given | 2025-01-01 | for good | zew |
| extra rate | no rule | 0.15 | share | 2025-01-01 | for good | zew |
| extra rate from | no rule | 1,000,000 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| highest rate | 0.45 | 0.6 | share | 2025-01-01 | for good | zew |
| highest rate from | 277,825 | 260,533 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| payment per person | no rule | 320 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |
| second zone from | 17,005 | 22,021 | euros a year, how it goes on is not given | 2025-01-01 | for good | assumption: ZEW does not print this corner; moved up by as much as the basic allowance |
| top rate | 0.42 | 0.53 | share | 2025-01-01 | for good | zew |
| top rate from | 66,760 | 70,000 | euros a year, how it goes on is not given | 2025-01-01 | for good | zew |

## Income in euros a year, with what holds in 2025

| Household | Pay | Without the change | With the change | Difference |
| --- | --- | --- | --- | --- |
| single | 40,000 | 26,893 | 28,527 | +1,634 |
| single | 60,000 | 37,537 | 38,799 | +1,262 |
| single | 80,000 | 48,366 | 48,475 | +109 |
| single | 120,000 | 69,087 | 64,688 | -4,399 |
| couple, one earner | 60,000 | 42,106 | 45,290 | +3,184 |
| couple, one earner | 80,000 | 54,755 | 58,005 | +3,250 |
| couple, one earner | 120,000 | 80,709 | 82,755 | +2,046 |
| couple, one earner | 180,000 | 114,949 | 111,086 | -3,863 |

## What the calculation takes for granted

- Pay, contributions and every amount that the question does not name stay as in the year whose law is the starting point, later too.
- Nobody works more or less, marries, moves or earns other pay because of the tax.
- The other corners of the tax curve stay where they are unless the question moves them.
- All benefits that are due are applied for and paid for the whole year. Savings are not looked at.
- The standard need also sets how much housing benefit counts of a pension, and the extra need of single parents.
- The amounts for children of other ages have levers of their own.
- The floor and the standard need with rent are compared, and the higher one counts. For more people the floor grows by the OECD scale: half for everybody else from 14 years on, 0.3 for younger children.
- More child benefit lowers the advance on maintenance for single parents by as much, as section 2 (2) UhVorschG orders, so they may gain nothing.
- The highest child supplement stays as it is.
- The extra step holds until the highest rate begins, or for good if it lies above that.
- Everybody gets the payment per person in full, and it is not taxed.
- The rate rises to the top rate in a straight line, so another top rate also changes the tax below it.

## Not counted

- Income from capital taxed like pay, and a yearly tax on wealth: no household here has income from capital or such wealth
- A higher minimum wage: the pay of the households is given; ZEW prints no amount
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
| fit | fair | Tax, contributions and the main benefits are complete. How people react is missing. Our own assumption: basic support child 14 to 17, basic support child 6 to 13, basic support child under 6, basic support partner, second zone from. |

## Sources

- zew: [Stichnoth and Hebsaker, Reformvorschläge der Parteien zur Bundestagswahl 2025, ZEW, page 11 of the PDF (printed 10); a rise is added to the amount of 2024](https://ftp.zew.de/pub/zew-docs/gutachten/Bundestagswahlprogramme_ZEW_2025.pdf), 2025-01-17
- paritaet: [Der Paritätische, Regelbedarfe 2024: Fortschreibung der Paritätischen Regelbedarfsforderung, page 9, figure 1](https://www.der-paritaetische.de/fileadmin/user_upload/Seiten/Presse/docs/expertise_regelsatzberechnung-2023.pdf), 2023
