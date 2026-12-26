# Experiments on the economy and the world

Written on 26 December 2026, before any data was loaded. Each folder holds one experiment: `RULES.md` (fixed first), scripts, data with sources, and results. An experiment hands a path of pay, jobs or prices to the pension and
household calculators only if it has passed ([PLAN.md](../PLAN.md), section 6).

| Folder | Question | Has to beat |
| --- | --- | --- |
| [budget-changes](budget-changes/RULES.md) | What do tax rises and spending cuts do to growth? | no effect; the same effect everywhere |
| [technology-and-jobs](technology-and-jobs/RULES.md) | Do computers, robots and AI change the number of jobs in the industries and countries that use them more? | no change; the same trend |
| [shocks-across-borders](shocks-across-borders/RULES.md) | Who is hit by a US downturn, the war in Ukraine, tariffs? | the same miss for all countries |

## Rules for all three

1. **Split by country, drawn and not chosen.** `split.ts` sorts the countries of a list by a random number that belongs to the experiment's name, the country's code and the seed 20261226. The first half learns, the next quarter
   chooses, the last quarter is locked. Nobody may draw again.
2. **Outcomes of locked countries are not looked at.** The script that fetches outcomes writes those of locked countries into a file of their own (`locked-outcomes.csv`) and prints nothing but the number of rows. They are read by
   the scoring script alone, once, after the choice is committed. The script refuses a second run.
3. **The versions to be tried are listed in the rules.** None is added later. Every version that was tried is shown.
4. **The number that counts** is the average distance between forecast and outcome, divided by that of the rival. Cases that share a year or a shock count as one: errors are worked out over years or shocks, not over cases.
5. **Ranges** are 80% ranges, made from the misses in the learning part. They have to hold in 70 to 90% of the locked cases.
6. **Passed** means: closer than every rival on the locked part, and ranges that hold. Closer by less than one standard error is written down as "closer, but within chance" and does not count as passed.
7. Figures are those of today, revised since, unless an old edition was kept. Each result says so.
8. Famous cases (Germany's minimum wage, Greece, the gas stop) are examples. They are marked, and the result is also shown without them.
9. An effect that a study found from the same cases is not evidence here. Where studies are used as a version, only those published before the outcome count.
