# Work: how many people pay contributions

People by sex and age go in, an index of contributors weighted by pay comes out (`Volumes.contributors`).

**Result.** Put back to 2005 to 2014, the rule is 33 to 38% closer than "participation stays as it is". After ten years it was still 10% too low on average, because nobody could read
the long rise in work after 2005 from the years before. The index itself grows about 0.5 points a year faster than the official contributors; the reasons are below.

```ts
const seen = workHistory(people, employees, nearPension);
const outlook = rates(seen, 2025, law.retirementAge);
contributors(futurePeople, outlook.middle, pay);   // 1 in the first year
contributors(futurePeople, outlook.at(1), pay);    // 90% point; -1 is the 10% point
```

## The rule

- **Men aged 25 to 54** and everybody under 25 stay as they are. Their share moves with the economy.
- **Women aged 25 to 54** go on with their trend of the last 10 years after taking out what men of that age did. Each year the trend is 95% of the year before.
- **Everybody from 55 on** goes on with their own trend in the same way.
- **From 60 on** the curve of leaving work moves with the regular retirement age, in the law known at the start. That this shift is one to one is an assumption, not a finding.
- **Range:** men's yearly swings so far, all ages moving together.
- Pay by age stays the same share of the average.

The two numbers (10 years, 95%) were the best of nine pairs in **34 other countries** with outcomes up to 2014. Germany was not used. Average miss of the number of employees in %:

| Years ahead | 1 | 3 | 5 | 10 |
| --- | --- | --- | --- | --- |
| Stays as it is | 1.82 | 4.26 | 5.92 | 9.39 |
| Rule | 1.76 | 4.18 | 5.62 | 8.09 |
| 80% range held in | 86% | 79% | 76% | 75% |

For questions, `later.ts` moves the way out of work by any number of months for each birth year (so a law can move it by less than one to one), and adds people at work at some ages. The rule above does not use it.

Also for questions, `joining.ts` works out how many people in a kind of work that was outside the system pay in once new ones have to. Their share of every age stays as it was counted; what changes is who of them started since the rule.
How fast new people take the place of old ones, on top of what the ages show, is handed in. It has not been tested on past years.

## Germany, starts 2005 to 2014

The number of people is the real one, only participation is forecast. Later starts are locked and were not run.

| Years ahead | 1 | 3 | 5 | 10 |
| --- | --- | --- | --- | --- |
| Miss, stays as it is | 1.8% | 5.4% | 9.0% | 16.8% |
| Miss, rule | 1.2% | 3.3% | 5.6% | 10.3% |
| Rule, average with sign | -1.1% | -3.3% | -5.6% | -10.3% |
| 80% range held in | 10 of 10 | 9 of 10 | 4 of 10 | 1 of 10 |
| Miss against the official contributors, stays | 1.2% | 3.7% | 6.5% | 13.6% |
| Miss against the official contributors, rule | 0.6% | 1.6% | 3.0% | 7.0% |

- The ten starts share one shock, so they count as about one case, not ten.
- The rule looks better against the official figures partly because two errors cancel: it is too low, and our index grows too fast.
- The largest miss is people of 25 to 54. For men of 40 to 44 the rule of 2010 said 67% in 2020; it became 76%. Their share is held flat on purpose.
- From 2014 the rule was too high for ages 60 to 64: 63% of men instead of 55% in 2024.
- The rising retirement age adds 1.6 to 2.0 points to the index after ten years, from 2007 on.

## Against the official equivalent contributors

The printed number divides contributions by the *provisional* average pay, which was set far off in some years: 2011 it jumps by 9%. With the final average pay the series is smooth.
2005 = 100; the last official number is for 2023, because our figures from the regulations of 2025 and 2026 hold none.

| Year | Printed | At final pay | Own index | Yearly difference, points |
| --- | --- | --- | --- | --- |
| 2006 | 101.1 | 100.4 | 101.0 | 0.6 |
| 2007 | 102.3 | 101.0 | 103.0 | 1.4 |
| 2008 | 104.0 | 102.2 | 105.3 | 1.1 |
| 2009 | 102.3 | 103.4 | 105.0 | -1.6 |
| 2010 | 100.8 | 103.4 | 106.5 | 1.5 |
| 2011 | 110.0 | 104.2 | 109.3 | 1.8 |
| 2012 | 107.1 | 105.4 | 111.7 | 1.1 |
| 2013 | 106.2 | 107.5 | 113.1 | -0.8 |
| 2014 | 108.0 | 109.0 | 115.2 | 0.6 |
| 2015 | 111.5 | 110.5 | 117.4 | 0.5 |
| 2016 | 111.5 | 112.3 | 119.9 | 0.5 |
| 2017 | 113.3 | 114.2 | 122.7 | 0.5 |
| 2018 (new count) | 113.7 | 116.5 | 125.3 | 0.2 |
| 2019 | 116.7 | 118.3 | 127.3 | 0.0 |
| 2020 | 113.5 | 120.4 | 127.1 | -1.9 |
| 2021 | 117.7 | 120.8 | 128.8 | 1.1 |
| 2022 | 118.6 | 122.1 | 131.2 | 0.7 |
| 2023 | 118.4 | 120.9 | 132.2 | 1.8 |
| 2025 | | | 132.7 | |

Where the gap comes from, 2005 to 2017, in the insurance's own figures (they multiply to the official +14.2%):

- **Heads: +23.8%.** Our own count, +22.7%, agrees.
- **Insured pay per head against average pay: -4.3%.** Insured pay per employee grew more slowly than the average pay that the official number divides by.
- **All other contributions against those of employees: -3.6%.** They hardly grew. Among them are those on unemployment benefit (1.75 million people in 2005, 0.74 million in 2017), and trainees, midi jobs
  and marginal jobs.

Single years: in 2009 and 2020 fewer people worked, but more drew benefit, which also pays contributions; the following years turn that around. In 2023 average pay grew by 6.4%, insured pay by
only 4.6% in the West (pension report 2024, pages 42 and 43). The changes of 2010, 2011 and 2013 are not fully explained.

**For the money loop:** contributions worked out as rate × this index × growth of insured pay would have grown about 0.5% a year too fast. The loop has to take that out, or carry those on benefit as
an item of their own. We did not hide it in the index.

## Data: `data/facts/de-work/`

- `counted.csv`: official counts and pay with document, date and page (for Excel files the sheet). `documents.csv`: addresses and dates.
- `employees.csv`: employees by sex and five-year age, 30 June 1999 to 2025, **partly estimated**. The office prints ages for both sexes together and, by sex, shares in wide age groups from 2005. Inside, the
  labour force survey gives the split, stretched to every printed total. Against counts by sex that were not used (June 2025) it is within 0.5%, but at 65 and older 9% too low for men and 13% too high for
  women.
- `abroad.csv`: 34 countries up to 2014, for choosing the rule.
- Before 1999 there are only broad ages (1987 to 1998, West until 1992). They are in `counted.csv` and not used.
- Office files are fetched into `raw/`, which git ignores; `raw.csv` holds their checksums.

All figures are **revised since**, not as known then: employees, people (put on the census of 2022), insured pay by age (published in 2026, first year 2003). The pay survey of
2006 came out in November 2008, so the starts from 2005 to 2007 use it too early; without it the misses are 1.2, 3.2, 5.5 and 10.0% instead of 1.2, 3.3, 5.6 and 10.3%. The count of 30 June comes out about
half a year later. With that of the year before, the misses are 1.2, 3.3, 5.7 and 10.5%. The two numbers of the rule would have been chosen the same with outcomes known at each start (8 instead of 10 years in 2005). Pay hardly matters: with the levels of 2024 instead of 2003 the index of 2025 is 134.0 instead of 132.7.

```
node replays/work/results.ts                                      # all tables above
node --test cases/de/work.test.ts replays/work/abroad.test.ts     # two marked "todo" are known faults: the range and the one-sided misses
node data/facts/de-work/extract/counted.mjs && node data/facts/de-work/extract/employees.mjs && node data/facts/de-work/extract/abroad.mjs
```
