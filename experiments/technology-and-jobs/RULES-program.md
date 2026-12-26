# How the program reads the rules, 26 December 2026

Written after [RULES.md](RULES.md), [RULES-computers-robots.md](RULES-computers-robots.md) and [RULES-ai.md](RULES-ai.md) and before any result was worked out, the open countries included. It only fills what those leave
open. The same program serves all three waves: `technology.ts` (sums), `data.ts` (tables), `score.ts` (the only way to run it).

**Forecast**

1. Plain least squares with a constant. Every case weighs the same. All growth rates are in logs per year.
2. **The same industry elsewhere:** plain average over the learning cases of the same industry and years. A learning country is left out of its own average. Choosing and locked countries get the average of all learning countries.
3. **All other industries of the country:** growth of the sum of their people, in all waves. For computers this is the sum of the other 29 industries. For all jobs in the wave of robots this part falls away.
4. **Use enters as measured,** not in logs and not cut off. It is very uneven (a few cases have ten times the usual rise), so a few cases weigh heavily. Units: computers in dollars per hour worked, robots in 100 dollars per factory
   worker, AI in percentage points (firms that use it in 2021, and the rise until 2023).
5. Versions 2 and 3 have an effect of use for each group and no other difference between the groups.
6. The coefficients stay those of the learning countries. Nothing is learned again from the choosing ones.

**Miss**

7. The miss of a case is the plain distance between forecast and outcome. Misses are averaged within a country first and then over countries (computers, AI), or within a period first and then over periods (robots).
8. **One standard error** of "closer than the rival" comes from leaving out one country (robots: one period) at a time. For robots the error over countries is shown next to it.
9. On the learning countries a miss is always that of a forecast made without the country in question. Otherwise the version with more parts would always look better.

**Effect of use**

10. Its standard error comes from leaving out one learning country at a time and working out everything anew. "Different from zero" means beyond the 95% limit of Student's t with one degree of freedom less than there are countries.

**Choice and ranges**

11. Smallest miss in the choosing countries wins, whether or not the effect is different from zero. Robots: once for factory workers, once for all jobs.
12. The 80% range is the forecast plus the 10% and 90% points of the misses in the learning countries (point 9). One width for all cases of a wave.

**Verdict on the locked countries**

13. Passed: closer than "no change" and closer than "the same trend", each by more than one standard error, and 70 to 90% of the ranges hold. All cases count the same here.
14. **Passing does not show that the technology matters.** The expectation has the growth of the same industry elsewhere and of the rest of the country in the same years, the rivals do not. So the distance to version 4 is shown next to
    the verdict. We say that use helps only if the chosen version has an effect of use and is closer than version 4 on the locked countries by more than one standard error.

**Shown, not counted**

15. All versions on the locked countries; the miss by country or period; AI without France, Sweden and Poland; robots with the cases that sell more than they buy; and the effect of version 1 without the 5% of learning cases with the
    largest rise.
16. **Pay per hour** (computers, AI): growth of pay less the average of the country's industries in the table, for the outcome, the own trend and the same industry elsewhere. "All other industries of the country" falls away, since it is
    already taken out. The expectation and the versions are otherwise the same. There is no choice and no verdict.
17. `ai-description.csv` holds people by profession for locked countries too. It is therefore opened only after the locked runs.
