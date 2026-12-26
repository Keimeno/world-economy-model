# Denmark

Law as of 25 December 2026. All numbers with paragraph, source and page: [law.json](../../rules/dk/pension/law.json). Amounts in kroner.

## The system in ten sentences

1. Everybody who has lived in Denmark for nine tenths of the years from 15 to the pension age gets the full public pension (folkepension), paid from taxes, whatever he or she has earned.
2. It has a basic amount (grundbeløb, 7,729 kroner a month in 2027) that no income reduces, and a supplement (pensionstillæg, 8,943 kroner for a person living alone).
3. The supplement falls by 30.9% of other income above 100,800 kroner a year; from 448,100 kroner on nothing is left. Pay for work does not count.
4. Both amounts follow pay, two years late; in 2027 they rose 0.45 points less, once, for the abolished public holiday.
5. The age is 67 today, 68 for people born from 1963, 69 from 1967 and 70 from 1971 (law of 20 June 2025).
6. The law also ties the age to life expectancy at 60: every five years it can go up by at most one year, 15 years ahead, and the next decision is due by 2030 for 2045.
7. Every employee pays into ATP, a fixed 297 kroner a month for full time (one third from the employee), and gets a pension for life.
8. Nearly all employees in agreements also have a pension fund: 13% of pay since May 2025 (2% from the employee), 12% from 2009 to then, 0.9% when it began in 1993.
9. From both contributions 8% levy is taken before anything is saved, and the return on savings is taxed at 15.3% every year.
10. The pension can be put off by up to ten years while working; it is then higher for life by the months put off, divided by the months still to live.

## Against the OECD

"Pensions at a Glance" 2025, first pension as a share of last pay before tax. Same assumptions: born 2002, work from 22 to 74, amounts of 2024, 12% contribution, savings earn 2.5% above prices, 10% lost when they become a pension.

| | Half pay | Average pay | Twice |
| --- | --- | --- | --- |
| OECD | 115.2% | **72.7%** | 53.6% |
| Ours, law as written | 111.5% | **69.7%** | 49.8% |
| Gap in points | -3.7 | **-3.0** | -3.8 |
| Ours, if all of the 12% were saved (no levy) | 114.3% | 72.3% | 53.4% |

**The average earner misses the pass mark of 2 points by 1 point. The gap is left open.**

Average pay, part by part:

| | OECD | Ours | Ours without the levy |
| --- | --- | --- | --- |
| Pension from the agreements | 43.8 | 40.4 | 44.0 |
| ATP | 3.3 (not printed, worked out) | 2.3 | 2.5 |
| Basic amount | 16.3 | 16.3 | 16.3 |
| Supplement | 9.4 | 10.7 | 9.5 |

- **The levy explains 2.6 of the 3 points.** The law takes 8% from contributions by the employer (arbejdsmarkedsbidragsloven, § 2 (1) no. 4). The OECD prints 12% and no levy. With all of the 12% saved,
  the three pay levels are within 1 point. That the OECD leaves the levy out is our conclusion from the numbers. The report does not say it, but see the last section.
- **Another reading** also passes: with the levy, but no tax on returns once the pension is paid out, the average earner gets 71.4%. The OECD's second set of assumptions (low growth, 73.3%) does not decide it:
  that reading gives 72.3%, the one without the levy 73.9%, the law as written 71.2%.
- **ATP is 1 point lower than the OECD's.** The prices at which ATP turns contributions into pensions are set year by year, and for people born since 1972 they count interest only up to 2041. So ATP is a savings account here.
- **The supplement is higher** because the other pensions are lower: it makes up 31% of what they lack.
- The tax on returns is in both columns. Without it the works pension would be 56%, far from the OECD's 43.8%.
- The years to live at 74 are not printed. They follow from the OECD's table of pension wealth: 16.1 for men, 17.7 for women, 16.9 used here.

With all of the law of today (13%, amounts of 2027, no loss at the start of the pension, age 74.5) the same person gets 77.1%. With 70 as the age and 20 years to live it is 68.8%.

## Choices to know about

- **Age after 1974.** The age of 70 is passed, further steps are not. `country` uses what the ministry's pension commission expected from the rule in May 2022: 71 in 2045, 74.5 in 2075. So people born in 2002 get
  74.5, half a year more than in the OECD's report. ATP's own page still shows 70 for everybody born from 1971. `agesFrom` works the ages out from any path of life expectancy, and `countryWith` takes other ages.
  In August 2026 the government and two other parties confirmed the link, according to a newspaper; the ministry's own text was not found.
- **ATP after 2024.** The contribution is set by employers and unions. Here it follows pay. In the past it has often stayed the same for years.
- **Contributions of the agreements** are those of industry workers. Other branches differ little (shops 11.5%), university graduates in the state pay about 17%.
- **Levy and tax** have today's rates in all earlier years. From 2026 on there is no levy up to the year in which somebody turns 17.
- **Pension from savings:** for life, rising with prices, at the same day as the public pension. In fact it can start three years earlier, and many take part of it over ten years or more.
- **Average pay** is the OECD's of 2024 (509,093 kroner). It is needed only for the share that ATP takes.

## Left out

Couples; people who came from abroad or left; civil servants' pensions; insurance against disability and death, which the funds pay from the contributions; early pension (tidlig pension, seniorpension); payment of a small ATP pension in one sum.

**The yearly cheque for the poorest** (ældrecheck, 26,900 kroner in 2026) depends on wealth. It is gone where the supplement starts to fall, so it does not touch the OECD's cases, but a life with little work gets more than shown here.

**A new monthly addition** of up to 1,656 kroner for the same group was agreed on 9 December 2026, to be paid from June 2027. No law was found, so it is not in.

## Not found

- ATP's prices for 2027, and the interest behind them.
- The Danish bill of 2025 (the site refuses).
- An official example of a whole pension with all three parts. The examples cover the supplement, the monthly amounts, the age and the waiting share.

## Lever

`retirement_age` is not there. The types and the steps by birth year belong to `cases/de`, and a case may not use another case, so it would be a copy of about 80 lines. `countryWith({ regularAge })` does the work once these are shared.

## Checked by a second agent

On 26 December 2026, by an agent that had written none of it.

**Found that was missing.** The newest consolidated act on social pensions (no. 970 of 6 November 2026) and the ministry's guidance for 2027 (no. 10334 of 25 November 2026). Every rule used here (§§ 1 a, 15 c to 15 f, 29, 31, 49, 49 c) reads the same in the new act.
The guidance prints all four amounts of 2027 as they were entered, also the free income of 92,000 kroner that had been worked out. `law.json` now names it as the source.

**Compared with the source.** All entries of `law.json` with the page they name. No wrong year, no month taken for a year.

**Corrected, with a test:** since 2026 people pay no levy up to the year in which they turn 17. It matters only for ATP at 16 and 17.

**Calculated again,** none of it used by the writer: ten lengths of waiting (5.71% after one year to 90.23% after ten) and a basic amount of 9,523 kroner at 71; a pensioner with 126,000 kroner of other income (supplement 8,039 a month); the four amounts of the guidance.
Two of the three come from Ældre Sagen, an association and not an authority; the months to live behind them are from the ministry's table.

**The gap to the OECD is real and has its reason.** The OECD's country profile for Denmark (2025) could be read at another address.

- It names the tax of 15.3% on returns (page 6) and "the modelling assumes 12%" (page 4). It nowhere mentions a levy on contributions. So the tax belongs in the comparison, and leaving out the levy fits its text.
- It prints three more pay levels (page 7). Without the levy all six are met within 1 point: 114.3, 86.3, 72.3, 58.4, 53.4 and 50.3% against 115.2, 86.9, 72.7, 58.6, 53.6 and 50.3%. With the levy all six are 2.8 to 3.8 points too low.
- The other reading, with the levy but no tax during payout, has lost weight: the report (printed page 186) says that the price of a pension hangs on the discount rate of 1.5%, not on the return. With that price and without the levy we get 71.6%, and
  72.5% under low growth (printed: 72.7 and 73.3%); with the levy 69.1%.

So the law as written stays, and the average earner stays 3 points below the OECD. No constant was found that is there to close a gap.

**One input at a time** (average earner, 69.7%): contribution 13%: 72.1%. No tax on returns: 77.8%. Return one point higher: 80.1%. Pay growing one point faster: 63.1%. Two more years to live: 67.1%. No ATP: 68.2%. All move as the law says, and the supplement takes back 31% of each change.

**Stays doubtful**

- The pension from savings is priced as a fixed number of years. A pension for life is about 3% cheaper, because some die early and later payments are discounted more (our estimate with a usual death curve). In the comparison with the OECD this does not matter, because the years were worked
  out from its prices. With years to live from a life table the works pension comes out about 3% too low, about 1 point for an average earner.
- ATP: borger.dk names 25,800 kroner a year as the highest pension at 67 in 2027. Our savings account gives that with a return of 6% a year since 1978, and 16,800 with 4.55%. For older people ATP is therefore too low unless past returns are put in.
- Months put off without enough work bring a single payment (§ 15 d (4)), which is not in the code.
- Which age to use for people born from 1975 on: passed is 70, expected in 2022 was 74.5 for 2002, the OECD takes 74.
