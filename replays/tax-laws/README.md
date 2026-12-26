# Does the tax calculator give what the finance ministry printed for earlier laws?

[cases/de/tax-money.ts](../../cases/de/tax-money.ts) answers what a change of the income tax or the surcharge brings or costs in a full year if nobody works, earns or marries differently. Here it meets laws whose
effect the finance ministry printed. The rules were fixed before: [questions/programmes/RULES.md](../../questions/programmes/RULES.md), rule 14.

**This says how close we are to the ministry, not to what came.** The ministry works out its numbers with a sample of real tax returns that nobody else may open. What a law really cost can hardly be measured.

| File | What it does |
| --- | --- |
| `laws.ts` | runs the steps of [estimates.csv](../../data/facts/de-income-tax/estimates.csv), each on top of the one before, with the incomes of its year |
| `open.ts` | laws passed up to 2020, with every choice we tried: `node replays/tax-laws/open.ts` |
| `locked.ts` | laws passed from 2021 on, once. It refuses a second run |
| `later.ts` | printed numbers for **changed rates**, found by the second reader after the locked run: the draft of September 2026 and older rules of thumb |
| `results/` | what came out |

A miss of 5% means that we move 5% more money than the ministry printed, minus 5% that we move less.

## What was chosen on the open laws, and why

| Question | Tried | Chosen | Why |
| --- | --- | --- | --- |
| How are incomes spread within a class? | all at the mean; two flat parts that meet at the mean; one straight line | two flat parts | It hardly matters: 3.8 to 3.9% on average for all three. This one has the smallest largest miss (12.4%) |
| How are they carried on to a later year? | pay per head and number of employees; pay per head only | both | Pay alone misses the open laws by less on average (2.8 against 3.8%), but by more at worst (21.7%), and for a wrong reason: it loses 4 to 5% of the tax within three years. With both, a statistic carried on three years gives the tax of the later statistic to within 1.5% |
| How old is the statistic? | three years, or the same year | three years | As old as that of 2022 is for 2025, so the test is as hard as the use |
| Should each class be scaled to the tax that the statistic prints for it? | yes, no | no | It made the misses larger (5.5 against 4.4%, before the correction below) |

**Corrected on 26 December 2026 by the second reader, open laws only.** The steps of the act of 2020 for 2021 and 2022 were calculated on top of the old surcharge, which began at 972 euros of tax. The act that lifted this to
16,956 euros from 2021 on had been passed a year before, and the ministry counts only 20 to 40 million of surcharge in these steps. With the right law before, the basic allowance of 2021 misses by 1.4% instead of 5.4%, that of 2022 by
4.8% instead of 9.0%, and the whole act by 0.1% instead of 3.2%. The average of the marked open laws falls from 4.4 to 3.8%, the order of the choices stays the same. No locked law is touched: they all start from the
surcharge of their own year.

Work expenses are printed by pay for 2021 and 2022 only, single parents by class since 2018. So these parts use the first of these statistics for all earlier years.

**Before the locked laws were calculated** we had seen their printed numbers, because we had to write them down. We had not calculated them. We had run one example for 2025, a basic allowance 100 euros higher, and
changed nothing after it.

## What is marked

The estimates for the curve, the surcharge and the flat deduction for work expenses: 12 in the locked laws. **Usable** if they miss by 10% on average or less and none by more than 20%. Children and single parents
are calculated and shown, but not marked, because rule 14 does not name them. Whole laws as passed and the ministry's rules of thumb for 2027 are shown as well.

## Results

**Open laws:** 16 marked estimates, 3.8% on average, at most 12.4% ([open.csv](results/open.csv)). Nearly all misses go the same way: we move more money than the ministry.

**Locked laws:** 12 marked estimates, **2.5% on average, at most 7.9%. Usable by rule 14.** Calculated once, on 26 December 2026, after the choice was committed ([locked.csv](results/locked.csv)).

| Law and step | Printed, million euros | Ours | Miss |
| --- | ---: | ---: | ---: |
| 2022: flat deduction 1,000 to 1,200 euros | -1,140 | -1,131 | -0.8% |
| 2022: basic allowance 9,984 to 10,347 euros | -3,020 | -3,126 | 3.5% |
| 2023, draft: basic allowance 10,632 euros | -2,415 | -2,497 | 3.4% |
| 2023, draft: corners of the curve up by 5.76% | -6,830 | -7,129 | 4.4% |
| 2024, draft: basic allowance 10,932 euros | -2,545 | -2,669 | 4.9% |
| 2024, draft: corners up by 2.49% | -3,055 | -3,295 | 7.9% |
| 2024, second act: basic allowance 11,784 euros | -1,560 | -1,549 | -0.7% |
| 2025, draft: basic allowance 12,084 euros | -2,645 | -2,668 | 0.9% |
| 2025, draft: corners up by 2.5% | -3,400 | -3,433 | 1.0% |
| 2025: surcharge only above 19,950 euros of tax | -525 | -521 | -0.8% |
| 2026, draft: basic allowance 12,336 euros | -2,240 | -2,244 | 0.2% |
| 2026, draft: corners up by 2.0% | -2,825 | -2,863 | 1.4% |

Not marked: nine steps for children miss by 4.9% on average and 9.1% at most. The act of 2022 as passed: printed -33,145, ours -34,667 (4.6%). The act of 2024 as passed: printed -13,725, ours -13,931 (1.5%).
With all parts the locked steps miss by 3.5% on average.

## Where it moves too much money: rates at the top

**No law passed since 2010 changed a rate, so the mark says nothing about that.** The ministry's rules of thumb for 2027 do, and there we are too high ([locked-rules-of-thumb.csv](results/locked-rules-of-thumb.csv)):

| Change | Printed, billion euros | Ours | |
| --- | ---: | ---: | --- |
| top rate 43%, steeper curve below it | 5.0 | 5.76 | 15% more |
| top rate 43%, reached later | 2.1 | 2.60 | 24% more |
| highest rate 46% | 1.2 | 1.44 | 20% more |
| surcharge 6.5% instead of 5.5%, companies included | 2.0 | 2.37 | 18% more |
| all corners up by 1% | -2.6 | -2.63 | |
| basic allowance 100 euros higher | -0.9 | -0.89 | |
| flat deduction 100 euros higher | -0.6 | -0.64 | |
| child benefit 10 euros a month higher | -1.6 | -1.61 | |
| child allowance 100 euros higher | -0.2 | -0.18 | |
| child allowance 100 euros and child benefit 3 euros higher | -0.6 | -0.66 | |

The printed numbers have one digit after the point, so the small ones say little.

**One likely reason:** we let all incomes grow with pay. High incomes come mostly from business, and those have not kept up with pay since 2022. [totals.csv](results/totals.csv) shows it: from 2022 to 2025 our income tax
grows by 18.5%, the receipts by 12.1%. The surcharge, which only the top pays, fits for 2022 (2.0% too high) and is 11.5% too high for 2023 and 17 to 19% for 2024 and 2025. In earlier years this went the other
way: carried on from 2018 to 2021, the base of the highest rate was 21% too small, because profits had grown faster than pay.

**A second reason, found by the second reader:** the calculator taxes every euro at the top by the curve, but not all of them are. For the 141,005 taxpayers above the start of the highest rate in 2022 the curve gives 64.7 billion
euros, the statistic prints 62.7 (3.2% less; 2.6 to 3.1% less in 2018 to 2021). The law has lower rates for profits that stay in a firm ([§ 34a EStG](https://www.gesetze-im-internet.de/estg/__34a.html): 28.25%), for the sale of a firm and for
severance pay ([§ 34 EStG](https://www.gesetze-im-internet.de/estg/__34.html)). If the missing 2.1 billion came from income taxed at
28.25%, that would be about 12 billion euros of income, 13% of all that lies above that start, and a higher highest rate would not reach it. This is our estimate, the statistic does not print it. It fits that we
are too high in every year since 2016, also with the statistic of the same year ([rules-of-thumb-earlier.csv](results/rules-of-thumb-earlier.csv)): highest rate one point higher, printed 0.5, 0.6, 0.6 and 0.8 billion euros for
2016, 2018, 2020 and 2023, ours 0.57, 0.70, 0.75 and 0.97. With one digit printed, rounding explains a part of the first two.

The older rules for the top rate name both rates in a footnote, 42 to 43% and 45 to 46%. Read that way we are 3 to 6% too high for 2015 and 2016, but 14 to 48% for 2018 and 2020 and 38 to 74% for 2023, a number that the
ministry worked out in autumn 2021, before pay rose so fast. Without the 45 to 46%, 2018 and 2020 fit to within 5%. We cannot tell which reading the ministry used.

**The draft of 28 September 2026** (Income tax reform act 2027, not passed on the day this was written) is the only paper with steps for changed rates. It was found after the locked run and calculated with the calculator
as it was ([draft-2027.csv](results/draft-2027.csv)):

| Step for 2027 | Printed, million euros | Ours | |
| --- | ---: | ---: | --- |
| 47% from 280,000 euros | +2,360 | +2,871 | 22% more |
| 45% from 250,000 instead of 277,826 euros | +250 | +311 | 24% more |
| 42% from 70,600 instead of 69,879 euros | -690 | -763 | 11% more |
| flat deduction 1,230 to 1,430 euros | -1,130 | -1,296 | 15% more |
| basic allowance 12,564 euros | -1,945 | -1,923 | 1% less |
| child allowance 10,056 euros | -540 | -549 | 2% more |
| child benefit 8 euros a month higher | -1,245 | -1,258 | 1% more |

The steps for 2028 are not calculated, because the receipts of the other taxes are not in our figures for that year.

**So:** for a higher top or highest rate, a further step, or an end of the surcharge in 2025, expect our number to be 15 to 25% larger than the ministry's. The average miss of 2.5% must not be used as the uncertainty
of such changes. We did not correct it, because that would be a new choice after the locked run. Whoever makes it can choose on the older rules of thumb, but has now seen the draft of 2027 too.

## Other weak points

- **Single parents:** the open law of 2020 misses by 28% (printed -490, ours -627). The statistic counted 2.5 billion euros more relief in 2020 than in 2019. At a tax rate of a quarter that is about 620 million, so the
  ministry may have been too low. Not marked, but do not lean on this part.
- **Child allowance:** we are up to 18% below the ministry. The number of parents who come to use it is only roughly known, because the statistic does not count parents below that point.
- **Steps far above one million euros:** the statistic ends with one open class, from 1 million for one person and 2 million for a couple. Up to about 1.5 million a person a step does not depend on how incomes are spread in it. Above
  that we use Pareto's rule with 24 points, which loses the very top: a step at 3 million brings about 10% less than the rule itself gives, at 5 million 20% less, at 10 million half.
- **Large changes for children:** the model holds 14.9 of the 17.9 million children, because parents with low incomes are only guessed. That does not matter for child benefit, which counts all children, but for a much
  higher child allowance.
- **Lower flat deduction:** nobody knows who has expenses below the old amount. Our number is the most that a cut can bring.
- **Nobody reacts.** Higher rates would bring less than any number here, lower ones cost less.
- The ministry's numbers for a draft and ours use the same change, but its forecast of pay was made then. We use the pay that came.
