# Does the tax calculator give what the finance ministry printed for earlier laws?

[cases/de/tax-money.ts](../../cases/de/tax-money.ts) answers what a change of the income tax or the surcharge brings or costs in a full year if nobody works, earns or marries differently. Here it meets laws whose
effect the finance ministry printed. The rules were fixed before: [questions/programmes/RULES.md](../../questions/programmes/RULES.md), rule 14.

**This says how close we are to the ministry, not to what came.** The ministry works out its numbers with a sample of real tax returns that nobody else may open. What a law really cost can hardly be measured.

| File | What it does |
| --- | --- |
| `laws.ts` | runs the steps of [estimates.csv](../../data/facts/de-income-tax/estimates.csv), each on top of the one before, with the incomes of its year |
| `open.ts` | laws passed up to 2020, with every choice we tried: `node replays/tax-laws/open.ts` |
| `locked.ts` | laws passed from 2021 on, once. It refuses a second run |
| `results/` | what came out |

A miss of 5% means that we move 5% more money than the ministry printed, minus 5% that we move less.

## What was chosen on the open laws, and why

| Question | Tried | Chosen | Why |
| --- | --- | --- | --- |
| How are incomes spread within a class? | all at the mean; two flat parts that meet at the mean; one straight line | two flat parts | It hardly matters: 4.3 to 4.4% on average for all three. This one has the smallest largest miss (12.4%) |
| How are they carried on to a later year? | pay per head and number of employees; pay per head only | both | Pay alone misses the open laws by less on average (3.3 against 4.4%), but by more at worst (21.7%), and for a wrong reason: it loses 4 to 5% of the tax within three years. With both, a statistic carried on three years gives the tax of the later statistic to within 1.5% |
| How old is the statistic? | three years, or the same year | three years | As old as that of 2022 is for 2025, so the test is as hard as the use |
| Should each class be scaled to the tax that the statistic prints for it? | yes, no | no | It made the misses larger (5.5%) |

Work expenses are printed by pay for 2021 and 2022 only, single parents by class since 2018. So these parts use the first of these statistics for all earlier years.

**Before the locked laws were calculated** we had seen their printed numbers, because we had to write them down. We had not calculated them. We had run one example for 2025, a basic allowance 100 euros higher, and
changed nothing after it.

## What is marked

The estimates for the curve, the surcharge and the flat deduction for work expenses: 12 in the locked laws. **Usable** if they miss by 10% on average or less and none by more than 20%. Children and single parents
are calculated and shown, but not marked, because rule 14 does not name them. Whole laws as passed and the ministry's rules of thumb for 2027 are shown as well.

## Results

**Open laws:** 16 marked estimates, 4.4% on average, at most 12.4% ([open.csv](results/open.csv)). Nearly all misses go the same way: we move more money than the ministry.

**Locked laws:** not calculated yet.
