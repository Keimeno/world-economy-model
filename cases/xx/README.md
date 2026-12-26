# XX: a country that does not exist

**Everything here is invented: law, people, pay, exchange rates.** XX tests that the packages and blocks work for a country they have never heard of
([STANDARDS.md](../../STANDARDS.md), section 3). No result says anything about a real country.

## The system

1. The currency is the XXX. Average pay is 5.4 million XXX a year.
2. Everybody who has lived in XX gets a flat pension, whatever they earned.
3. 50 years of living there after the age of 15 give the full 95,000 XXX a month; each missing year takes off one fiftieth, and with fewer than 5 years there is nothing.
4. The flat pension rises with prices.
5. Employees pay 4% and employers 8% of pay into the employee's own account, up to 10 million XXX a year.
6. The account earns interest. At the start of the pension it is divided by the years still to live, with 2% interest counted ahead.
7. The regular age was 61. Three quarters of every gain in life expectancy since 2000 is added to it.
8. It is set in whole months in the year in which a birth year gets to 55, and it never falls.
9. Nobody can start earlier. Whoever starts later gets more.
10. There are no disability pensions and no widow's pensions.

## Files

| File | What it holds |
| --- | --- |
| `rules/xx/pension/` | the law: numbers in `law.json`, functions in `pension.ts` |
| `invented.json` | numbers for people, work, pay and exchange rates |
| `population.ts` | the formula that makes people and work, in the form of official figures |
| `country.ts` | law and economy in the form of `packages/lives` |
| `outlook.ts` | 40 years ahead with the blocks people, work and pensioners; the model for the runner |
| `euros.ts` | the pension in euros in three ways |

## What comes out

| 2026 = 1 | 2036 | 2046 | 2056 | 2066 |
| --- | --- | --- | --- | --- |
| Contributors | 0.996 | 0.991 | 0.999 | 0.999 |
| Pensioners | 1.246 | 1.413 | 1.468 | 1.472 |
| Flat pensions, share of insured pay (2026: 11.3%) | 12.8% | 13.2% | 12.4% | 11.2% |

**One question:** what if from 2027 on every gain in life expectancy went into the regular age, not three quarters? In 2066 (400 pairs of runs, 80% range, drawn separately and together):

| Change | Middle | Separately | Together |
| --- | --- | --- | --- |
| Contributors index, points | +2.5 | +1.8 to +3.0 | +1.7 to +3.2 |
| Pensioners index, points | -5.0 | -6.1 to -3.6 | -6.3 to -3.4 |
| Flat pensions, share of insured pay, points | -0.65 | -0.81 to -0.45 | -0.73 to -0.49 |

**In euros:** born in 1964, average pay, start at 62 years and 11 months in 2026: 235,091 XXX a month. That is 94 euros at the average rate and buys what 147 euros buy in Germany (invented rates).
The 34.4 million XXX in the account at the end of the year are 13,222 euros at the rate of that day. A pension is no stock of money, so the year-end rate is refused for it.

**All money times ten:** the pension is ten times as high, and no share moves.

## What the country found

The population formula goes on after 2026, so the blocks can be held against it.

- **People** needs nothing national. After 40 years it is 0.3% off in all and 1.1% off from 65 on, because the block
  mixes the usual fall of death rates into that of XX and slows it from 80 on. Births and migration it finds exactly.
- **Work** knows single ages near the pension only as Germany counts them: 63, 64 and 65 (`exitCurve` in `blocks/work/history.ts`). With a regular age of 62 it takes 60 to 62 as equal: 58% of men
  at work at 60 instead of 74%, and 56% at 62 instead of 37%. If women's work did not rise, contributors after 40 years would be 0.6% too high with a regular age
  that starts at 65, 2.0% with 61 and 5.5% with 57. In the table above the rise of women's work, which the block lets fade, pulls the other way: 2.8% too low.
- **Pensioners** takes the type of its law from `rules/de`, and its four kinds of start include one after 45 years. XX sets that share to zero. If the
  earliest and the regular age are the same, as here, `startedShare` can divide zero by zero. Whole months never meet that case; a range position such as a start 1.5 months later does.
- **Pension money** is typed by German law from end to end, so XX does not use it.
- `packages/lives` has no years of residence, so everybody has lived in XX since birth. And `regularAge` gets only a birth year: a law that follows
  life expectancy has to be given it before (`countryWith`).
