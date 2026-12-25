# Questions

What it should answer, in the order we build for it ([plan](PLAN.md)). Each question brings the blocks it needs, and every later question can use
them.

## 1. Where does today's pension system lead Germany?

**The question, as asked:** demography, rules, development: is it enough? How did it go over time, how do other countries
do it, and what will happen to Germany and its people?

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
| 1 | People by age and year: ageing, deaths, births, migration | ageing and life expectancy a narrow range; births and migration a wide one | data yes (Eurostat, UN), block to build |
| 2 | Work: who works, how much, at what pay | paths from outside: official, low, high | data yes, block to build |
| 3 | Pension rules: points, pension value, sustainability factor, floor, subsidy | exact, it is law | mostly, in Zenarios, with values since 1955 |
| 4 | Money: contributions in, pensions out, reserve, federal money | exact bookkeeping | to build |
| 5 | Lives: pension, tax, health contributions and savings of typical people | exact rules | mostly, in Zenarios |
| 6 | Other countries' rules on the same people | exact rules, simplified | OECD figures; rules to add |

**Countries to compare:** Austria (nearly everybody in one system), Sweden (accounts that adjust by themselves), the Netherlands
(large funded part), Denmark (retirement age follows life expectancy), France, the United States and Japan, which is older.

**How we know it works**

1. **The law part against every year.** Fed with the real pay, jobs and people, it has to give the yearly rise of the pension value since 2005 within 0.1 points, and the
   contribution rate in the years in which no law fixed it. A [first try](backtests/design-checks/pension_formula.py) with two inputs, average pay and contribution rate, is
   0.65 points off on average; the ageing factor, the catching-up of 2011 to 2013 and the 48% floor are still missing in it.
2. **Other countries** against the OECD's figures for an average earner, within 2 points.
3. **Predictions that are due soon:** the pension value of July 2027, known in spring 2027 (the government expects 44.26 euros after 42.52), and the contribution rate of 2028, known
   in autumn 2027. Then both for 2030 and 2035.

Foreseeing the 18.6% of 2025 proves nothing: it is one number, and the law had fixed its minimum. How far the government's yearly reports and our people forecast were off is
shown, without a pass mark.

## Next in line

2. What does a party's programme change for my household? Germany first.
3. What does AI do to jobs, pay and the state's income, by country?
4. What happens to Germany when the US economy falls, a war starts or a trade route closes?
5. How do pensions, AI and migration work together: do robots pay the pensions?
