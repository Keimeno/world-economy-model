# From a downturn to German pensions: the first joined replay. Rules, fixed on 26 December 2026 before any calculation

**Question.** Early in 2009 everybody knew that a deep downturn had begun. Would our two calculators, joined, have told what it does to German pension rises and contributions from 2009 to 2012, better than going on as if nothing had happened?

**Start.** The pension report of late 2008 with its accounts, and the law known on the day of the forecast. Two days: 31 January 2009 and 30 April 2009.

**Paths**

| Path | Pay per employee, employees, unemployed in 2009 and 2010 | Later years |
| --- | --- | --- |
| No downturn | as the report of 2008 expected | as the report |
| Downturn as expected then | the average of the official and joint forecasts for Germany published by that day in 2009: the government's yearly economic report (January) and spring projection (April), the joint forecast of the institutes (April). A forecast that does not print one of the three inputs is left out for that input | growth as in the report of 2008; what was lost is not made up |
| Downturn from our experiment | only if `experiments/shocks-across-borders` has passed: its path for Germany, fed with what was forecast for US growth by that day | the same |

Inputs come from papers published by that day, with page. Nothing is adjusted after a result was seen.

**Outcomes.** Pension value (West) on 1 July 2009, 2010, 2011 and 2012, in percent; covering rate of 2009 to 2012, in points, as in [replays/de-pensions](../de-pensions/README.md). The contribution rate itself is shown, not counted.

**Passed** if for both days the average miss over the four years is smaller with the downturn than without it, for the pension value and for the covering rate.

**Shown, not counted:** the same with the law of July 2009 (no cut of pensions even if pay falls), which nobody could know in January; what part of the miss is left with the pay and jobs that really came.

**Known before:** everybody here knows that Germany lost few jobs in 2009 and that pensions were not cut. The rules are therefore fixed without a choice between versions: there is nothing to choose.

## Addition, 26 December 2026: how each forecast becomes an input. Written after the forecasts were read and before the first calculation

**What was read** ([figures with page](../../data/facts/de-downturn-2009/figures/downturn.csv))

| Published in 2009 | Pay per employee 2009, 2010 | Employees 2009, 2010 | Registered unemployed, thousand more than the year before, 2009, 2010 |
| --- | --- | --- | --- |
| 21 January, yearly economic report | +2.0%, not printed | -0.8%, not printed | +250, not printed |
| 23 April, institutes | -2.3%, +1.1% | 35,798 to 35,329 to 34,264 thousand | 3,268 to 3,718 to 4,688 |
| 29 April, spring projection | +1.0%, +0.9% | -1.4%, -2.7% | +450, +900 |

The spring projection was read in the reprint of the ministry of June 2009; two papers of the Bundestag print part of it again with the same numbers. No later forecast was used.

**Each input is a plain average, year by year, of the forecasts published by the day that print it.** On 30 April the average for 2009 therefore still holds the one of January, as the table above says.
All three papers print employees, so people at work are not needed.

1. **Pay per employee** (national accounts): the average growth takes the place of the report's growth of pay in that year. Pay of the insured moves by the same factor, and value added tax like the sum of
   all wages. That is how `cases/de/forecast.ts` treats any other path of pay.
2. **Employees:** the average growth divided by the growth of employees in the report of 2008 (-0.1% and +0.2%). The part of contributors that is at work moves by this factor.
3. **Unemployed:** the average rise in persons is added to the report's 3,263 thousand of 2008, and the level is divided by the report's level of the year. Contributions paid for the unemployed move by this
   factor, and pay per head as for all. The report of 2008 does not print how much that is. The last figure known on both days is that of 2007: 5,770 of 173,765 million euros of contributions, of which 11,500
   are paid for children. So 3.6% of all contributors without children count as unemployed at the start.
4. **Where no forecast was published for a year** (2010 on 31 January), growth is that of the report, as for later years.
5. **From 2011 on** pay, employees and unemployed grow as in the report. The levels stay apart.

**Everything else is the same on both paths.**

- Accounts, history, spending and points paid out as our calculator was chosen before ([choice.json](../de-pensions/choice.json)): pay as in the report, points from our own blocks. One thing differs from that
  choice: contributors are those of the report, because the table above asks for the employees "as the report of 2008 expected".
- **Law of the day:** laws in the gazette by that day, and the bills that the report of 2008 already counts. Between the two days one law matters: of 2 March 2009, in the gazette on 5 March. It lowers the
  shared rate of health insurance from 14.6% to 14.0% on 1 July 2009. So on 30 April it is 14.3% for 2009 and 14.0% from 2010 on, for both paths. The rate of unemployment insurance in the same law touches
  the pension level only, which is not an outcome here.
- The draft regulation of 22 April 2009 with the pension value of July 2009 was no law yet. It is left out, although everybody could read it on 30 April. The value of July 2009 comes from pay of 2008, so
  it is the same on both paths.

**Counting.** Miss of the pension value: forecast divided by what came, minus 1, without its sign, in percent. Miss of the covering rate: forecast minus what came, without its sign, in points. Average over
2009 to 2012. What came is taken from `replays/de-pensions/outcomes.ts`. "Smaller" means smaller before rounding. All four comparisons (two days, two outcomes) have to hold.

**Shown, not counted**, besides the two named above:

- the same with the newest forecast of each author only (on 30 April without the government's old one of January),
- the same with points from the report.

**What the builder knew:** roughly how pay, jobs and pension values moved in those years, as everybody here. The choices in this addition follow the text above or the way the calculator already works; none
was compared with another.

## Second addition, 26 December 2026, after the first run: the path from our experiment

The experiment ended while this replay was being built. Its [locked result](../../experiments/shocks-across-borders/results/locked.md) says "passed", so by the letter the third path belongs here. It cannot
be built as written:

- The version that passed takes no growth of the US. It knows a country's exports to the US and its own expected growth, so there is nothing to feed "what was forecast for US growth" into.
- It gives growth of GDP. The step from there to pay, employees and unemployed stands neither in its rules nor in these, and it would now be chosen by somebody who has seen the results of the other paths.
- Its line for 2008 and 2009 was learned from what came in those years. Nobody had that in January or April 2009.

So the path stays empty and is named as a gap. The [result of the experiment](../../experiments/shocks-across-borders/RESULT.md) says itself that no path goes into the pension calculator. The verdict of this
replay does not hang on it: it is decided by the path of the forecasts.
