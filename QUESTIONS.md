# Questions

What it should answer, in the order we build for it ([plan](PLAN.md)). Each question brings the blocks it needs, and every later question can use
them.

## 1. Where does today's pension system lead Germany?

**The question, as asked:** demography, rules, development: is it enough? How did it go over time, how do other countries
do it, and what will happen to Germany and its people?

### The answer so far, 26 December 2026

- **Today's law leads to higher contributions and lower pensions compared with pay.** The contribution rate goes from 18.6% to about 19.5% in 2028 and 20.5% in 2035
  (19.7 and 20.9% with the migration that the statistics office expects), the pension level from 48% until 2031 to about
  47% in 2035. Details, ranges and how far to trust them: [prediction](predictions/de-pensions/README.md).
- **Until 2070,** in the middle case: rate 22.7%, level 44.5%, and two people of working age for each person of 67 or older instead of three. Good and bad cases: [long run](views/LONG-RUN.md).
- **Is it enough?** After 45 years at average pay the pension is about as high as the poverty threshold for one person living alone, and 320 to 730 euros a month short of 70% of the last net pay:
  [typical lives](views/PENSION-LIVES.md).
- **How sure is it?** Our forecast did not pass its own test: the middle is not better than the government's, and the ranges were far too narrow ([result](replays/de-pensions/results/locked.md)). Both were too pessimistic for twenty years: rates came out lower, pensions higher.
- **What would change it?** [Twenty questions](views/WHAT-IF.md), each against today's law. The labour ministry's draft of November 2026 lowers the contribution rate by about 0.4 points in 2040 and 1.0 in 2060. A level of
  48% for good costs the federal budget about 18 billion euros a year in 2040. No single lever that we tried holds the rate at today's 18.6%.
  A second calculation with code of its own, among them a retirement age of 69 together with a level of 48%: [reforms](views/PENSION-REFORMS.md).
- **What do others do?** [Six systems, the same lives](views/COUNTRIES.md): somebody born in 1980 with average pay gets a first pension of about 41% of the last pay in Germany, 58% in France, 71% in Denmark (at 71 and a half),
  72% in Sweden, 75% in Austria and 81% in the Netherlands. Part of that is funded and paid for with higher contributions.
- **Still open:** private savings in the typical lives, and why the Council of Economic Experts has about 0.2 points more in 2040 than we can explain.

### Broken into parts we can calculate

| Part | Answer looks like |
| --- | --- |
| How did we get here? | People, contributions, pension level and federal money since 1957, with every reform marked |
| Who pays for whom? | People of working age, in work and paying in, per pensioner, year by year to 2070 |
| What does today's law do? | Contribution rate, pension level, federal subsidy and retirement age, with a range |
| Is it enough? | For typical lives born 1965, 1980, 1995 and 2010: pension against last pay, against the poverty line, and with private savings on top |
| Who carries it? | Take-home pay of the young, labour cost of firms, share of the federal budget |
| What would change it? | One lever at a time, then together: age, contributions, level, more people in work, migration, funded pension, civil servants and self-employed included |
| What do others do? | The same people under the rules of other countries |

### What we know today

- Contribution rate 14% in 1957, highest 20.3% in 1997 and 1998, 18.6% since 2018. The government's report of November 2026
  expects 18.6% in 2027, 19.8% in 2028, 19.9% in 2030 and 21.0% in 2040, with a pension level of 48% until 2031 and 46.4% in
  2040. Current law only, without the reform now being drafted.
- **Official forecasts were too pessimistic.** The report of 2017 expected 20.1% for 2025 and 21.6% for 2030
  ([Bundestag 19/16954](https://dserver.bundestag.de/btd/19/169/1916954.pdf)). 2025 came in at 18.6%, the
  minimum that a law of 2018 had set until 2025, and 2030 is now put at 19.9%.
- Our own [test](backtests/population/cohort.py) for Germany: the number of older people was known better than the number of people of working
  age. A simple rule from 2005 gives 15.6 million people aged 65 to 84 for 2025 (came 16.0) and 46.9 million aged 20 to 64
  (came 49.0, because of migration). On average over 49 countries the rule is worse for older people: 8% too low after 20 years, because people
  live longer.
- The next ten years are fairly clear: by the same rule there are 3.1 people aged 20 to 64 per person aged 65 to 84 today and
  about 2.5 in 2035. Beyond that the rule cannot be used. It leaves out everyone over 84, already 3 million people, and repeats the immigration of
  2020 to 2025 for ever.

So the pressure is real and mostly known. **In past forecasts for Germany the larger misses were in how many people work, not in how many grow old.**

### How we answer it

| Step | Block | How sure | Have we got it? |
| --- | --- | --- | --- |
| 1 | People by age and year: ageing, deaths, births, migration | ageing and life expectancy a narrow range; births and migration a wide one | built |
| 2 | Work: who works, how much, at what pay | paths from outside: official, low, high | built |
| 3 | Pension rules: points, pension value, sustainability factor, floor, subsidy | exact, it is law | built, right to the cent since 2005 |
| 4 | Money: contributions in, pensions out, reserve, federal money | exact bookkeeping | built |
| 5 | Lives: pension, tax, health contributions and savings of typical people | exact rules | built for statutory pension, contributions, tax and benefits; savings missing |
| 6 | Other countries' rules on the same people | exact rules, simplified | built for Austria, the Netherlands, France, Sweden and Denmark |

**Countries to compare:** Austria (nearly everybody in one system), Sweden (accounts that adjust by themselves), the Netherlands
(large funded part), Denmark (retirement age follows life expectancy), France, the United States and Japan, which is older.

**How we know it works** (state of 26 December 2026. 1: passed for the pension value; the contribution rate is checked only against the government's reports, not against the
real accounts of each year. 2: passed for four of five countries, not for Denmark, and Germany misses it too. 3: made)

1. **The law part against every year.** Fed with the real pay, jobs and people, it has to give the yearly rise of the pension value since 2005 within 0.1 points, and the
   contribution rate in the years in which no law fixed it. A [first try](backtests/design-checks/pension_formula.py) with two inputs, average pay and contribution rate, is
   0.65 points off on average; the ageing factor, the catching-up of 2011 to 2013 and the 48% floor are missing in it. The finished law has them and is right to the cent.
2. **Other countries** against the OECD's figures for an average earner, within 2 points.
3. **Predictions that are due soon:** the pension value of July 2027, known in spring 2027 (the government expects 44.26 euros after 42.52), and the contribution rate of 2028, known
   in autumn 2027. Then both for 2030 and 2035.

Foreseeing the 18.6% of 2025 proves nothing: it is one number, and the law had fixed its minimum. How far the government's yearly reports and our people forecast were off is
shown, without a pass mark.

## The other questions, answered on 26 December 2026

2. **What does a party's programme change for my household, and for the state?** [Seven programmes of 2025](views/PROGRAMMES.md), read by two blind readers each, for eight households, the income tax and pensions. **The test against three institutes is not passed.** For the one programme that names all its numbers
   (FDP) we come within 5% of two institutes. Where a text gives only a direction, it leaves most of it open; where rates at the top rise, we count too much. For one household by the reading of ZEW: [households](views/HOUSEHOLDS.md), an exam that is not passed either.
3. **What does AI do to jobs, pay and the state's income, to software engineers and office workers, and to poorer and richer countries?** Scenarios from published studies: [short answers](views/answers/README.md).
4. **What happens to Germany when the US economy falls, a war starts or a trade route closes?** [Scenarios](views/answers/germany-us-slump-war-trade-route.md).
5. **How do pensions, AI and migration work together: do robots pay the pensions?** [Not by themselves](views/answers/do-robots-pay-the-pensions.md).

None of the answers 3 to 5 is a forecast. Our own tests found no effect of technology or of a foreign shock that helps to say beforehand what will happen ([experiments](experiments/README.md)).

## Next in line

6. The same programmes read by people instead of language models.
7. What does a new law of 2027 change, as soon as it is published: pensions, taxes, benefits.
8. Which prediction was right? The pension value of July 2027 is known by May 2027.
