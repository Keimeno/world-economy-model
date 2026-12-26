# The Netherlands: basic pension for everybody, and an account from work

Law as of 25 December 2026, with changes already passed. Numbers with source and page: [law.json](../../rules/nl/pension/law.json). Read on 26 December 2026.

## The system in ten sentences

1. Everybody who lived in the country for the 50 years before the pension age gets the same basic pension (AOW); pay and contributions do not count.
2. Every year abroad in that time takes 2% off.
3. A single person gets 1,767 euros a month from July 2026 (1,662.16 and 104.78 holiday pay), and 1,810 from January 2027; each partner of a couple gets about two thirds of that.
4. The amount follows the net minimum wage, and that follows agreed pay.
5. The pension age is 67, from 2028 to 2032 it is 67 years and 3 months, and then two thirds of every year of longer life are added, in steps of three months; it never falls.
6. For people born in 2002 this gives 70, with the forecast of the statistics office of December 2026.
7. Nearly every employee also has a pension from work, agreed between employers and unions.
8. Under the law of 2023 all new rights are money in an account of one's own: a flat share of pay above a threshold, the same at every age; the funds have to change over by 2028 (OECD, page 149).
9. Before, most people were promised up to 1.875% of that pay for each year.
10. The account becomes a pension for life, which can start from ten years before the pension age until five years after it, and which can rise and fall with returns.

## The OECD's figure next to ours

Gross pension in the first year as a share of last pay: basic + works = together. Born 2002, work from 22 to 70.

| | Half pay | Average pay | Twice |
| --- | --- | --- | --- |
| OECD, edition 2025 | 57.3 + 29.3 = 86.6% | 28.6 + 46.1 = **74.7%** | 14.3 + 54.5 = 68.8% |
| Ours, the OECD's assumptions and the law of 2024 | 59.4 + 28.5 = 87.8% | 29.7 + 44.7 = **74.4%** | 14.8 + 52.9 = 67.7% |
| Ours, the law of today and a real fund (`country`) | 59.9 + 35.9 = 95.8% | 30.0 + 53.3 = **83.3%** | 15.0 + 50.3 = 65.3% |

With the OECD's low growth: 72.7%, printed 73.0%. The first two rows are close partly because two gaps cancel out. **Both gaps are explained, and none is a mistake in the law:**

- **Basic pension, ours is 1.1 points higher at average pay, 2.1 at half pay.** We count holiday pay, which the law grants every month (art. 29). The OECD does not: its
  [country profile](https://www.oecd.org/content/dam/oecd/en/publications/support-materials/2025/11/pensions-at-a-glance-2025_76510fe4/country-notes/PAG2025-country-profile-Netherlands.pdf) (page 2) takes 1,569.75 euros a month, the amount of July 2024 plus an extra payment of 5.50 euros
  that ended with 2024. It names holiday pay of 55.96 euros beside it, which is that of one partner of a couple and not of a single person (78.34), and leaves it out of the result.
- **Works pension, ours is 0.8 to 1.6 points lower.** Two reasons:
  - The OECD's own deaths: its table of pension wealth (4.6, page 175) works out at 17.5 yearly pensions from age 70, ours at 17.6. This is worth 0.4 points at average pay.
  - The OECD gives every contribution a full year of return in the year it is paid; we give half a year, because contributions come every month. This is worth 1.0 point.

With these three choices our rules give the OECD's figure within 0.2 points at six pay levels, three of them only in the profile (a test does this):

| Pay | 0.5 | 0.75 | 1 | 1.5 | 2 | 3 |
| --- | --- | --- | --- | --- | --- | --- |
| Ours, counted the OECD's way | 86.6 | 78.7 | 74.8 | 70.8 | 68.9 | 47.9 |
| OECD | 86.6 | 78.7 | 74.7 | 70.7 | 68.8 | 47.8 |

The profile also confirms the threshold (17,545 euros) and the limit on insured pay (137,800), which decides the figure at three times average pay.

**Why the third row is higher.** From 74.4 to 83.3%:

| Step | Average pay | Why |
| --- | --- | --- |
| Rate 21.55% instead of 18.6% | +7.1 points | What the health and care fund PFZW pays into the account in 2026. The OECD does not say where 18.6% comes from |
| Its threshold and the amounts of 2026 and 2027 | +1.8 points | 17,283 euros in 2026, below the 19,172 of the tax rules |

At twice average pay the limit on insured pay matters: it is frozen at 137,800 euros until 2032. This takes 10 points off (52.9 to 42.6% with everything else as in the second row).

**So the third row hangs on the contribution rate, and there is no single one.** With the OECD's other assumptions, average pay: 18.6% gives 74.4%, 21.55% (PFZW) 81.5%, 24.8% (plan of ABP, public servants) 89.3%,
the 30% that the tax rules allow 101.9%. The ministry's estimate of the average total contribution was 25.5% for 2023, but that includes cover for early death, disability and costs
([page 4](https://zoek.officielebekendmakingen.nl/blg-1024858.pdf)). A newer official average of what goes into the accounts was not found.

## Choices

- **From account to pension:** as the OECD assumes, 1.5% interest above prices and 10% lost, so the pension keeps its purchasing power. PFZW starts with safe interest and no allowance for prices. With 1.5% above prices as
  the safe rate, average earners would start at about 83.6 instead of 74.4%, and lose purchasing power if returns are no better.
- **One law for the whole life:** the rules of today count for all years of work, also for older people who earned promised rights. Most funds turn old rights into accounts. For people close to the pension age this is only
  a rough picture.
- **The old promise, for comparison** (`promised` in [works.ts](../../rules/nl/pension/works.ts)): 1.875% for 48 years on the threshold of 2024 is 66% of last pay if rights grow with pay, and 49% if only with
  prices. The account of the OECD gives 44.7%.
- **Amounts of later years** follow average pay. For the threshold of PFZW that is our assumption; its rules name only the amount of 2026.
- **After 2070** life expectancy stays where the forecast ends. If it went on rising, people born in 2002 would have to wait until 70 years and 3 months.
- **Contributions** use average pay of 2024, carried to 2026 with the minimum wage. The basic pension takes 17.9% of pay up to 38,883 euros, all from the employee; tax money that is added is not counted.
  PFZW leaves the split between employer and employee to each branch, so it is the OECD's, one to two.

## Left out

- Net pensions (the contract asks for gross); couples (the function is there, `country` takes a single person); the payments for a partner who is too young, closed since 2015.
- Years abroad: `WorkingLife` does not say where somebody lived, so everybody has the full 50 years.
- Pensions from work before the pension age. The law allows them, but the basic pension cannot start earlier, so the case refuses such a start.
- Pensions for partners and orphans, disability, the reserve that funds share, extra money for losing the old rules, voluntary savings, pay above the limit.
- Part-time: half pay is treated as low pay for full time. A scheme would halve the threshold as well.
- Employees without a pension from work: 936,000 in 2019, to be halved by 2027 ([supervisor AFM, page 6](https://www.afm.nl/~/profmedia/files/rapporten/2026/sector-in-beeld-pensioenen-2026.pdf)).
- The lever `retirement_age`: it would need its own setting and steps, because the types in `cases/de/levers` belong to the German blocks. More than a few lines, so it is not built.

## Sources that refused

- `wetten.overheid.nl` checks for a browser. The laws were read in the government's open data instead (`repository.officiele-overheidspublicaties.nl`).
- `svb.nl` refuses automated readers (403), so its worked examples of the basic pension are missing. Examples come from the statistics office, the ministries, the official gazette and the fund ABP.
- No office shows one person's contributions and pension. But the ministry shows how it found the highest contribution of the tax rules (30%), and the account gives that within one point (below).
- The OECD's report and its country profile say nothing about the source of 18.6%.

## Checked by a second agent

26 December 2026, by an agent that wrote none of this.

**Calculated or read again**
- Every number of `law.json` in its source: amounts of the basic pension by half-year, single against couple, with and without holiday pay, the ages, the formula, thresholds, limit, the PFZW rates, premium and minimum
  wage. The amounts page of ABP was read from the picture. No number was wrong.
- Three typical cases of the OECD that were not used before (0.75, 1.5 and 3 times average pay), and with them the whole gap to the OECD (table above). The "guess" about the basic pension is now printed fact.
- The ministry's way to 30% (Kamerstuk 36 067, 3, pages 139 and 140): 75% of average insured pay after 40 years at 1.5% above prices. Ours: 30.6%. The number of yearly pensions behind it was taken from the point without
  returns in figure 1, read by eye (48%).
- One input at a time, average pay, points: contribution rate +1 point: +2.4. Return 3% instead of 2.5%: +6.2. One more year to live: -1.8. Start of work at 25: -3.6. Start of the pension at 71: +2.8.
  The basic pension moves with none of them, as the law says. No constant is there only to close a gap.
- Lives: pay below the threshold earns no works pension; above the limit nothing is added; ten years without work take 20% off the works pension and nothing off the basic one; children change nothing.

**Corrected**
- A start in the middle of a month was accepted and could pick the amount of the wrong half-year. It is refused now, and so are children born at impossible ages.

**Still doubtful**
- The exported `country` lies 8.6 points above the OECD's figure, because of the contribution rate of PFZW. It is real law of a real fund, but not an average, and comparisons between countries will show it.
  The supervisor's first count goes the other way: of the people already in schemes of the new law, 7% had a rate of 20% or more, 47% between 11 and 20%
  ([AFM, page 4](https://www.afm.nl/~/profmedia/files/rapporten/2026/sector-in-beeld-pensioenen-2026.pdf)); it expects higher rates from the large funds that still have to change.
- `country` takes 10% off for costs as the OECD does, although PFZW pays its costs from another part of the contribution. Without this the works pension would be a ninth larger.
- A faster rise of the pension age from 2033 on was in political talks in 2026 (seen only in a search, not in an official paper). The law read here still says two thirds.
- For birth years whose pension age falls after 2070 the age stays where the forecast ends.

## Files

[country.ts](country.ts) · [oecd.ts](oecd.ts): the OECD's assumptions as an economy · [country.test.ts](country.test.ts) · `life-by-age.json`: years to live by age in 2070.
