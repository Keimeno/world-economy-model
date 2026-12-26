# Sweden

The pension law of Sweden for the comparison of countries, as it stands on 25 December 2026. Contract: [rules/COUNTRIES.md](../../rules/COUNTRIES.md). The law is in `rules/se/pension/`, its numbers with source and page in
`law.json`, the official examples in `examples.json`.

## The system in ten sentences

1. Every year 18.5% of a person's income up to a ceiling is put on two accounts; the income is pay less a contribution of 7%, so 17.2% of pay.
2. 16% goes to the income pension: an account without savings that grows with average income (the income index).
3. When people die, their accounts go to those of the same age who live on.
4. At the start of the pension the account is divided by the years people of that age still live, counted with 1.6% interest in advance; afterwards the pension rises with the index less 1.6%.
5. If the system owes more than it has, a brake slows accounts and pensions; if it has more than 1.15 times what it owes, a third of the excess is paid out (new, first used for 2027, when the ratio is 1.1472 and nothing is paid).
6. 2.5% goes to the premium pension: real savings in funds, paid out over the years people are expected to live.
7. Who has little gets a guarantee pension, at most 2.43 price base amounts (11,988 kronor a month in 2026), and up to 600 kronor a month as a supplement.
8. The target age follows life expectancy: two thirds of every year of longer life at 65 since 1994 go into work, decided six years ahead. It is 67 for people born from 1960 to 1965.
9. Income and premium pension can start three years before it, the guarantee and the supplement only from it on.
10. Employers add a works pension by collective agreement: 4.5% of pay up to 7.5 income base amounts, 30% above that up to 30.

**Which agreement:** ITP 1 (salaried employees of private companies), from age 25 to 65, from 2028 on from 24 to 66. The agreement for workers (SAF-LO) has the same rates from 22 to 64. Those of the public sector were not read.

## Against the OECD

"Pensions at a Glance 2025", first pension before tax against last pay, born 2002, work from 22 to 70. Run by `country.test.ts`.

| | Half average pay | Average pay | Twice average pay |
| --- | --- | --- | --- |
| Ours | 64.2% | **64.2%** | 83.1% |
| OECD | 64.2% | **63.7%** | 78.3% |
| Ours, public part | 49.0% | 49.0% | 28.9% |
| OECD, public part | 50.6% | 50.1% | 28.6% |
| Ours, works pension | 15.2% | 15.2% | 54.2% |
| OECD, works pension | 13.6% | 13.6% | 49.7% |

**The total for the average earner fits better than it deserves: two gaps of 1.1 and 1.6 points cancel out.** With the OECD's other assumptions (slower growth) we get 65.1%, it has 64.0%.

- **Public part, 1.1 points less.** In the first month the last year of work is not on the account yet; the law adds it a year later (62 kap. 30 §). With it, the public part is 49.9%, and 0.2 points are left. Kept as the law has it.
- **Works pension, 1.6 points more.** The agreement and the insurer differ from what the OECD does for all countries. Step by step, average pay (twice average pay):
  - Ours: 15.2% (54.1%). Those who live share the savings of those who die (default at the insurer). Without it 14.5% (51.7%).
  - The insurer pays out with 1.75% and later 2.65% interest above prices and has its costs in that rate. The OECD takes 1.5% (page 162) and 10% off: 12.3% (43.7%). With its own deaths 12.5% (44.5%).
  - Contributions run from 24 to 66 by the agreement of 2028. The OECD's [country profile](https://www.oecd.org/content/dam/oecd/en/publications/support-materials/2025/11/pensions-at-a-glance-2025_76510fe4/country-notes/PAG2025-country-profile-Sweden.pdf) (page 4)
    says "from the age of 25", and its figure fits only if they run on until 70: 13.2% (46.8%).
  - The OECD gives a contribution a full year of return in its first year, we half a year, because employers pay every month: 13.5% (47.9%).
  - Its base amounts rise with its pay from 2024 on; ours are the real ones until 2027, which rose faster: no change (49.2%). Printed: 13.6% (49.7%).
- **Half pay, public part, 1.6 points less** (three quarters of average pay: 1.1). One point is the last year again. The OECD has 0.5 points more for half pay than for average pay, we have nothing. That is about what 600 kronor a month are worth
  then. By the law the income limits of the supplement rise more slowly than pay, so this person is far above them in 2072. Probably the OECD lets them rise with pay: its profile (page 2) gives 600 kronor
  as the highest supplement, and at three quarters of average pay its figure has no supplement any more. It does not say so in words.
- **Twice average pay, 4.8 points more.** It is the works pension, where 30% is paid on almost half of the pay; the steps above explain it.

The OECD's way of counting the works pension, rebuilt in the test, gives its figures within 0.8 points at six pay levels, up to three times average pay. So our gap comes from choices that can be named.

**Years to live** are the most sensitive assumption. The test takes the country's own death rates (Eurostat) and lets them fall just fast enough to give the OECD's own life expectancy at 65 in 2065 (24.85 more years).
With the middle path of `blocks/people` (25.3 years) the average earner gets 62.6%.

## What the official figures confirm

- All examples of the pension office for guarantee, supplement, credits for children, brake, highest income and account over divisor, to the krona or the last decimal printed.
- The rules for income before 1999, in the guide the pension office wrote for its staff: income from points, rights of 16.5% and 2%, six years of credits for two children, the index: to the krona.
- **The pension office's standard case** (born 1958, average pay from 23 on, start at 61 in 2019): income pension 9,984 kronor a month, printed 10,030.
- All ten divisors of the premium pension, to the second decimal, from the risks of dying that the office publishes.
- Divisors of the income pension for people born 1958 to 1960: within 0.1 (for example 16.56, official 16.54). They cannot fit exactly, because our deaths come from Eurostat and not from the life tables of Statistics Sweden.
- The formula of the target age gives 67 for 2032, as decided, and 70 for people born in 2002, as the pension office expects.

## Assumed, because no law says it

- **Target ages from birth year 1966 on are the pension office's forecast**, not law. They do not move when a question changes life expectancy; `targetAgeFrom` in `life.ts` has the formula.
- `yearsToLive(age, year)` is read as years to live **if the death rates of that year stayed**. It is asked for from the first year of work until about 60 years after the start of the pension.
- The person has always lived in Sweden, lives alone, and has the savings return of the economy on premium and works pension. Works contributions earn half a year's return in
  the year they are paid; money for the premium pension starts to earn a year later, because it reaches the funds only then.
- The brake and the paid-out surplus are coded and tested, but `pensionOf` does not use them: it takes a system in balance after 2027. The pension office expects a first payment for 2028.
- Works pension: ITP 1 for every year of a life, also before it existed; most people born before 1979 have the older ITP 2. The interest is that of Alecta, which gets everybody who does not choose.
- Average pensionable income for credits for children: 314,000 kronor for 2023, a figure the pension office assumes in its own example.

## Left out

- People born before 1958, and after 2017. Pensions of the old system (tilläggspension) and housing supplement (bostadstillägg), support for the elderly (äldreförsörjningsstöd).
- Credits for studies, military service and disability; years outside Sweden; part pensions; married couples in `pensionOf` (the guarantee itself knows them).
- The income index of 2000 was not found (even growth between 1999 and 2001). The small amount by which the base amount of 1995 was raised is missing too. Before 1982 the base amount changed during the year: the law takes
  January, the statistics give December, so we take the December before (the guide confirms this for 1975, 1978, 1980 and 1981; 1979 is from the guide).
- Taxes and tax credits.
- `levers/retirement_age.ts`: the levers of Germany change a setting that the pension forecast then runs with. There is no such forecast for Sweden, so the lever would have nothing to act on.

## Checked by a second agent

26 December 2026, by an agent that wrote none of this.

**Calculated or read again**
- Every number of `law.json` in its source, and chapters 58 to 62, 67 and 74 a of the law, the transition law of 1998 and the agreement ITP 1 against the code. No number that was there was wrong, but some stood
  for years in which they were not the law (below).
- Not used before: the pension office's standard case, its guide for income before 1999 (five examples), and three typical cases in the OECD's country profile (0.75, 1.5 and 3 times average pay).
- One input at a time, average pay, points: one more year to live: -2.3. Start of work at 25: -3.3. Start of the pension at 67: -9.8, at 71: +4.0. Savings 1 point more: +7.0, only in the two savings parts. Everything moves as
  the law says. The only number fitted to the OECD is the speed at which death rates fall, and it is fitted to the OECD's life expectancy, not to its pension.
- Lives: tiny pay earns nothing; above the ceiling only the works pension grows; ten years without work take 21% off the income pension; two children with five years at home win back nine tenths of what the gap costs there.

**Corrected** (with tests)
1. **Income before 1999.** The code took a contribution of 7% off the income of every year since 1960. The law starts this in 1999; before, all pay counted, but nothing up to one base amount (10 § lag 1998:675).
2. **Inheritances and running costs before 1999.** Both were counted from the first year of work. There were none (guide, page 99).
3. **Base amounts** of 1960 to 2014 and the **income index** of 2001 to 2019 are now the published ones (Statistics Sweden and the pension office).
4. **Rights fixed in 2010 to 2014** joined braked accounts and won back the gap until 2018. This was left out.
5. **Average income for credits for children** before 1999: the guide's figure for 1984, not one of 2023 scaled back.
6. **Works contributions** earned nothing in the year they were paid, though employers pay every month. Now half a year's return, as for the Netherlands: +0.3 points.
7. **A start during a year:** savings stood still, and the contributions of the months before were lost. Now they count.
8. **Impossible lives:** a child born at -3 gave a pension of "NaN", an unreadable age dropped all pay without a word, a start at 131 paid without end. All are refused, starts from 100 on too.
9. **Wrong reason in this file:** the works pension was said to fit with 2.5% interest during payment. The OECD takes 1.5%; the real reasons are listed above.

Corrections 1 to 5 raise the income pension by 7.1% for people born in 1958, 2.9% for 1965, 0.9% for 1975, 0.4% for 1985 (average pay from 22 on), and
change nothing for those who started work after 2013. So the OECD test, born 2002, could not see them. The standard case was 5% too low before.

**Still doubtful**
- The income pension of a start during the year uses the account of 1 January. The law says so for the rights; the pension office adds inheritances and index for the months before the start at the next turn of the year.
- The step from December to January is therefore large (about 4% at 68): a new year of rights and a new index. This is the law, but a question about "a month later" will show it.
- Payout interest and deaths of one insurer (Alecta) stand for all works pensions.
- The limit below which pay earned nothing between 1999 and 2002 was not looked up.
