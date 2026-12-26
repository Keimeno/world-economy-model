# Austria

`country.ts` puts the pension law of `rules/at/pension/` into the form that all countries share. Law as of 25 December 2026. Amounts are euros of the year.

## The system in ten sentences

1. Nearly everybody who works is in one statutory pension; works pensions are voluntary and left out.
2. Every year 1.78% of the year's pay goes into the person's pension account.
3. Pay counts up to a limit: 97,020 euros in 2026 and 103,740 euros in 2027.
4. The account grows every year with average insured pay, but two years late.
5. The pension starts at 65; for women the age rises from 60 to 65 for those born between 1964 and mid-1968.
6. The account on that day is one year's pension, paid in 14 parts.
7. With 42 years of insurance one can start at 63 for 5.1% less a year, and with 45 years of work (up to five of them raising children) at 62 for 4.2% less a year.
8. Who waits gets 5.1% more a year, for up to three years.
9. For four years after a birth the state adds a fixed monthly pay to the parent's account (2,468.01 euros in 2026), also if the parent works.
10. A person living alone with little income is lifted to 1,351.57 euros (2027), and up to 1,465.63 or 1,750.93 euros after 30 or 40 years of work.

Employee 10.25% and employer 12.55% of pay; the state covers the rest. For those who put the pension off, the pension insurance pays the employee's share from 2027 on (§ 51 (7) ASVG, BGBl. I 88/2026); `contributions` does not know the age and leaves this out. Pensions in payment follow prices. This module gives only the first pension.

`parts` are twelfths of a year: the office's monthly figure times 14 / 12. `account` is the pension itself, `earlyWork` the bonus for work before 20, `supplement` and `longWorkBonus` are sentence 10.

## Against the OECD

"Pensions at a Glance 2025", pages 165 and 189, with its assumptions: born 2002, work from 22 to 65, prices +2%, pay +3.275% a year.
First pension before tax as a share of the last pay:

| | OECD | ours | gap |
| --- | --- | --- | --- |
| half of average pay | 74.1% | 74.2% | 0.1 |
| **average pay** | **74.1%** | **74.2%** | **0.1** |
| twice average pay | 52.5% | 56.7% | **4.2** |
| average pay, low growth | 75.2% | 75.4% | 0.2 |
| average pay, edition 2023 | 74.1% | 74.5% | 0.4 |

**Why not 43 x 1.78% = 76.5%?** The law itself is late. By § 12 (3) APG the account of a year is raised with the number of the following year, and in the year the pension starts not at all. So the last credit is never raised, and
on the first day everything is one yearly rise behind pay: 76.5% / 1.03275 = 74.1%. The OECD does the same and says so in its country profile (page 2: past pay is raised "except for the year of retirement and the year
before retirement"). This is no trick to meet its figure: the pension office's own example works this way (`examples.json`, `account`).

**Why 0.1 more?** The numbers for 2026 and 2027 are published (7.3% and 4.6%) and higher than the OECD's 3.275%. In the 2023 edition those of 2024 and 2025 come on top.

**Why 4.2 more at twice average pay?** Only the limit on insured pay differs. The table shows it as a multiple of the average pay that the OECD assumes for the year.

| Step | Limit | Pension at twice average pay |
| --- | --- | --- |
| OECD: 1.42. This is the limit of 2025 (90,300) over its pay of 2024 carried forward one year (63,720) | 1.417 | 52.5% |
| limit of 2026: raised by 7.3%, the pay rise of 2024, while the OECD's pay goes up by 3.275% | 1.474 | 54.6% |
| limit of 2027: 4.6% | 1.496 | 55.4% |
| new law (BGBl. I 62/2026, § 108 (3) ASVG): 5 euros a day more in 2027 | 1.526 | 56.6% |
| the same: 1.67 euros a day more in 2028 | 1.536 | 56.9% |

The limits of the first years are lower than that last one, so a whole career gives 56.7%. A test confirms it from the other side: somebody who earns 1.42 times average pay gets from our law just what the OECD pays to
everybody above the limit.

So about 2.1 points are a catch-up: the limit follows pay two years late, and the 7.3% of 2024 are already in the OECD's average pay but not yet in its limit. About 0.8 come from pay in 2025 that grew faster than the OECD assumes,
and about 1.5 from the new law, which is younger than the report. The low limits of the first years take back 0.2.

## Decisions of ours

- **Later revaluation numbers are not rounded.** The law rounds to three decimals. With an assumed even growth of 3.275% it would round up to 3.3% every year, a trend nobody meant. The limit on insured pay is not rounded to full euros
  either.
- Average insured pay is taken to grow like `averagePay` of the economy. The law uses all insured people, also the self-employed.
- The supplements follow prices of the whole year before. The law takes the twelve months up to July of that year.
- `supplement` and `longWorkBonus` assume a person who lives alone in the country and has no other income. With a partner or other income it is less.

## Left out

- **Women's lower age.** The shared form of a life has no sex, so everybody gets 65. `regularAgeOfWomen` in the rules holds the steps. It matters for women born before mid-1968 only.
- **Work before 2014, in part.** Those years are in the account as one sum (§ 15 APG). We work out the first of the two amounts the law compares. The second, by the laws of 2003 and 2004, limits the first to 3.5% up or down and is
  missing. No official example with numbers was found, so this part is not tested against one. Nobody born after 1998 is touched, because work starts at 15 at the earliest. Who was insured only from 2005 on has no first credit, but an account from the first year on (§ 15 (13) APG).
- People born before 1955 and pensions that started before 2024 are refused.
- Heavy work (from 60), partial pensions, invalidity, survivors, unemployment, military service, study, voluntary insurance, sharing credits between parents, work beside a pension.
- Pay up to 551.10 euros a month (2025 to 2027) is not insured and brings nothing. For years before 2005 this limit is not in the law file, so all pay counts there.
- Civil servants, whose old schemes run out. The severance funds (1.53% of pay by the employer) pay out at every change of job and are not a pension.

## Not settled

- The regulation with the numbers of 2027 was not found in the law gazette. They are from the pension office and fit the law: 231 x 1.046 + 5 = 247 euros a day.
- The ministry's brochure for women raises an account at the end of 2026 with the number of 2026. By the law and the pension office it is that of 2027. The law counts here.
- No lever `retirement_age` yet. `pensionOf` in the rules takes another regular age by birth year as its last argument. What is missing is how a change moves in step with birth years; for Germany that is in
  `cases/de/levers/steps.ts`, which another country may not import.

## Checked by a second agent

On 26 December 2026, by an agent that had written none of it. The law was read again (APG as of today, 1 January 2027 and 2030: no further change passed; ASVG as of today).

**Compared with the source.** All entries of `law.json` with the text of the page they name, the yearly tables with the year next to the number. No wrong year, no month taken for a year, no net amount.

**Corrected, each with a test**

| What | Before | Now | Effect |
| --- | --- | --- | --- |
| Raising children and the pension after 45 years of work (§ 617 (13) no. 4 ASVG, page 506) | only months of work counted | up to 60 months of raising children without work count as well | 40 years of work and two children: now a pension at 62, before refused |
| First credit of 2014 (§ 15 (13) APG, page 14) | everybody with work before 2014 got it | only who was insured before 2005; all others have had an account from the first year on | the balance at the end of 2013 was 3.0% too high for somebody born in 1983 who started at 22, 0.7% for 1990 |
| Very low pay (§ 5 (2) ASVG, page 35) | a tenth of average pay counted as 43 insured years, with supplement and bonus | pay up to the limit is not insured | such a life is refused |
| Rounding | once | the monthly sum first, then again after the deduction, as in the example of the SVS | up to one cent |

**Calculated again.** Six printed results that the writer had not used: the SVS's pension of 62,325.27 euros at 63 (3,997.73) and three quarters of it (2,998.30), the pension office's three quarters of 33,600 euros (1,800),
the ministry's bonus after three years (1,350, printed in round euros), one month of a child (43.93), least and most pay for a child in the first credit (1,046.43 and 1,458.14). The office's rule of thumb "65, 45, 80" comes out at 80%.
The OECD's country profile (page 6) prints three more pay levels: 0.75 fits (74.1%), 1.5 and 3 are higher here (73.9 and 37.8% against 70.0 and 35.0%) for the same reason as at 2.

**One input at a time** (average earner, 74.2%): start at 23: 72.4%. Work to 66: 79.8%, to 68: 91.5%. Pay growing one point faster: 73.5%, because the account lags one rise. Prices, returns and years to live: no change. No constant is there to meet the OECD.

**Does not fit.** The ministry's paper of examples for part pensions (Beispiele für eine Teilpension, page 2) prints 2,723 euros for an account of 45,000 euros at 63 and names a deduction of 10.2%. That gives 2,886; the printed sum needs 15.3%, three years. The same
paper's part pension (1,443 euros) fits. We follow the law.

**Stays doubtful.** Work before 2005: the second amount of § 15 (4) to (7) is still missing, so the first credit can be off by several per cent, and no example with a whole calculation was found. The limit of 1.42 at the OECD is worked out, not printed; its country profile gives
84,840 euros, which is 1.38 times its average pay of 2024.
