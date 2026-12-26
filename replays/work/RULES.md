# How many people work: the rules of the test

Written on 26 December 2026, before any candidate was run and before anybody here loaded a figure after 2014 for other countries. Later changes are new entries at the end, with date and reason.

**Why this test.** For the tenth year the government's reports had 9 to 18% too few contributors, all eleven times, and so had we ([why](../de-pensions/WHY.md)). The number of contributors decides the costs.

## Part A. Share of people at work, in 34 other countries

**Question.** Does a rule that follows people by year of birth beat today's rule, which follows ages?

| Part | Outcomes | Used for |
| --- | --- | --- |
| Open | up to 2014, in `data/facts/de-work/abroad.csv` | choosing |
| Locked | 2015 to 2025, the later columns of the same table (Eurostat `lfsa_egaps`) | scored once, after the choice is committed |

A case is a country and a starting year with ten known years before it. The number of people is the real one, only the share at work is forecast. Germany plays no part: everybody here knows how it went.

**Candidates.** All work on the log odds of the share, by sex and five-year age group, and leave everybody under 25 as they are.

| Name | Rule |
| --- | --- |
| Stays | shares stay as they are |
| By age | the rule in use: each age goes on with its own trend of ten years, which fades by 5% a year; men of 25 to 54 stay |
| By birth year | the people of 30 to 34 in five years are those of 25 to 29 today, plus the step that others took between these ages. The step is the average of the last `n` years |
| Both | the average of "by age" and "by birth year" |

"By birth year" has three settings, and no more: `n` is 5 or 10 years; what men of 25 to 54 did on average in the same years is taken out of the steps, or left in; and 100%, 75% or 50% of the distance from "stays" is
kept. With "both" that is 24 versions. Together with "by age" and "stays" 26 are tried.

**Choice.** The lowest average of the miss after 5 and after 10 years, each divided by the miss of "stays". A miss is the distance from the number of employees that came, in percent. Within an outcome year all
countries count the same, and every outcome year counts once, because countries share their booms and slumps.

**Ranges.** Three candidates, chosen on the open part by the range score (width plus ten times the distance outside) at 5 and 10 years: the yearly swings of men of 25 to 54, as now; past misses of the chosen rule in
all other countries whose outcome was known at the start; and the same misses measured in swings of their own country.

**Passed** if both hold on the locked part, after 5 and after 10 years:

1. the average miss is smaller than that of "by age" and smaller than that of "stays",
2. the 80% ranges hold in 70 to 90% of the cases.

If it passes, the rule goes into the German calculator under a new name. If not, today's rule stays and the result is written down here. The locked part is run once; the script refuses a second run.

**Known before, and not to be used:** the survey changed its questions in 2021, so some countries have a jump there. All years count for the pass mark; the result without starts or outcomes on different sides of 2021 is shown
next to it. Employment rose in most of Europe after 2014. No candidate was added or left out because of that: the choice is made by the number above. People are today's revised figures.

## Part B. Germany: why our index grows faster than the official one

Our index of contributors has grown about 0.5 points a year faster than the official number. Until now the difference of the last ten years was carried on as one learned number. It is replaced by parts that can be looked up:
people drawing benefits, hours and part time, small jobs, insured pay against all pay.

- The parts have to multiply to the whole gap in every year. What stays unexplained is shown as a part of its own.
- Every part goes on in the same way, as the average of the last ten closed years that were known on the day. No part gets a rule of its own because the result looks better.
- Shown for the reports of 2005 to 2025: the miss of the contributors with the old correction, with the parts, and without any. That explains the past. It proves nothing, because all outcomes are known.

## Part C. The statistics office's old population forecasts against ours

Editions of 2000 to 2022, each against our own forecast from the same 1 January, for 5, 10, 15 and 20 years ahead as far as counted.

- Compared: people of 20 to 64, people of 65 and older, and net migration (yearly average up to the year).
- The office's middle is the variant it calls moderate or middle. Where it names two, their average.
- Candidates for the new middle, for each of the three on its own: ours, the office's, and the average of both. The smallest average miss wins; every edition counts once.
- If the best is less than 5% better than the average of both, the average is taken. Eight overlapping editions cannot tell more.

This was written before the old editions were read, but the German outcomes are known. So it is a reasoned choice, not a test.

## Part D. Too many older people in Germany since 2005

Two suspected causes: the count was too high before each census, and death rates fell more slowly than learned.

- **Open part:** starts of 1980 to 2000 in all countries, outcomes up to 2014. **Check:** starts from 2005 on with outcomes from 2015 on. Their averages stand in [blocks/people](../../blocks/people/README.md) already, so
  the check is not untouched.
- Candidates: death rates learned from 10, 15 or 20 years; the fall kept whole or losing 2% or 4% of itself every year; with or without a drift of the count since the last census. That is 18 versions, the one in use
  included.
- Choice: lowest average miss at 65 to 84 and 85 and older, 5 to 20 years ahead, each starting year counting once. It replaces the settings in use only if it is also better in the check.

## Additions, 26 December 2026, before the first result

The first try stopped with an error and printed nothing. It showed a gap in part A: at the early starts hardly any miss after 10 years was known yet, so ranges from past misses did not exist there.

1. Where fewer than nine misses after 10 years are known at the start, those after 5 years stand in, times the square root of 2: surprises are taken to add up like a random walk, as in the ranges in use.
2. The three kinds of range are compared on the cases in which all three exist. Their scores after 5 and after 10 years are each divided by that of the first kind and averaged; the lowest wins.
3. A range always contains the middle value of its rule, also if past misses all fell on one side.

## Result of part A, 26 December 2026

**Not passed.** On the open years the average of "by age" and "by birth year" won by 0.2%, which is nothing ([open part](results/open.md)). On the locked years it was 13% worse than the rule in use after 5 years and 12% worse
after 10 ([locked part](results/locked.md), run once). Following people by year of birth does not help. As the rules say, today's rule stays.

- **The rule in use is confirmed on years nobody had seen.** It missed by 5.1% after 5 years and 6.7% after 10, "shares stay" by 6.6 and 8.6%. None of the 24 other versions came closer.
- **Its kind of range held:** in 80% of the cases after 5 years and 78% after 10 for the chosen version.
- All versions expected too few people at work, the rule in use by 3 to 4%. The rise in work was general and not only German.
- The years 2015 to 2025 of these 34 countries are used up. Nothing may be chosen by them any more.

## Part A, second and last try. Written on 26 December 2026, after the first had failed and before anything below was run

**Idea.** A country's own trend of ten years is a noisy guide. Others show what is usual, and what is possible: where many already work at an age, others may follow.

**Candidates.** The rule in use ("by age"), changed in two ways, both for women of 25 to 54 and for everybody from 55 on; men of 25 to 54 and people under 25 stay as they are, as before.

- **Lean on others:** the yearly trend is the country's own, or half own and half the average trend of the other countries in the same ten years, or only that average.
- **Catch up:** every year 0, 1, 2 or 4% of the distance (in log odds) to the level that a fifth of the other countries reach or exceed at the start. Whoever is above that level stays.

That is 12 versions with the one in use. Trends fade by 5% a year as before. "Others" are all other countries in the same table with the same years known, at least five.

| Part | Figures | Used for |
| --- | --- | --- |
| Open | the 34 countries of Europe, outcomes up to 2014, as in the first try | choosing, by the same number |
| Locked | OECD countries outside Europe (table `DSD_LFS@DF_LFS`: people and people at work by sex and five-year age), all starts with ten known years, all outcomes up to 2025 | scored once |

**Passed** if the chosen version misses less than the rule in use and less than "shares stay", after 5 and after 10 years, and its 80% ranges (yearly swings, as in use) hold in 70 to 90% of the cases at both. If the open part
chooses the rule in use itself, nothing is run and the matter is closed.

**What I knew when I wrote this:** the first locked result, so that every version expected too few people at work in Europe after 2014. That speaks for rules that go up. The choice is therefore made by the number of the open
part alone, and the locked part consists of countries that nobody here has looked at. It counts people at work and not employees only; the rule is the same. There will be no third try.

## Result of the second try, 26 December 2026

**Not passed, and closed.** On Europe up to 2014, leaning fully on others with 2% catching up a year had won clearly, by 4% ([open part](results/second-open.md)). Outside Europe it was 1.5% worse than the rule in use after 5
years and 9% worse after 10 ([locked part](results/second-locked.md), run once). Catching up is what failed: there it expected too many people at work.

- **The rule in use stays.** It has now been compared with "shares stay" on three sets of cases: Europe up to 2014, on which it was chosen (5.6 against 6.4% after 5 years, 8.1 against 9.3% after 10, on the cases of the
  second try), Europe from 2015 on (5.1 against 6.6%, 6.7 against 8.6%) and eleven countries outside Europe (3.0 against 3.0%, 3.7 against 4.3%). Nobody had seen the last two before.
- Its ranges held in 84 and 85% of the later European cases, and in 97 and 99% outside Europe, where they are too wide.
- Leaning on others *without* catching up was a little closer than the rule in use in both parts. It was not the version chosen, so it is not taken over. Whoever wants to try it needs new cases.
- **What this means for Germany:** no rule we know sees a rise like the German one after 2005 coming. The number of contributors needs a wide range more than it needs a better middle.

## Results of parts B, C and D, 26 December 2026

**B. The gap of 0.5 points a year is explained for the most part** ([GAP.md](GAP.md)). From 2006 to 2023 our index grew by 1.55% a year, the official number by 1.05%. The parts multiply to the whole in every year: fewer small jobs
-0.32 points, fewer people on unemployment benefit -0.17, average pay as fixed by law against today's accounts +0.27, hours and part time -0.02, insured pay -0.02, unexplained -0.24. Three faults of the old correction came
out: it took insured pay from each report's estimate and never the final figure, it left out contributions for carers and on sick pay, and it counted the unemployed twice since the report of 2024. The parts replace it in the second
version of the forecast. **They would not have made past forecasts better:** after ten years contributors were 10.7% too few with the parts, 10.5% with the old correction and 10.8% without any. The rise in work was the miss.

**C. The statistics office was better on older people, and nobody was good on migration** ([OFFICE.md](../people/OFFICE.md)). Average miss, seven editions of 2000 to 2019 (three or six of them for people by age):

| | Ours | The office's middle | Average of both | Taken by the rule |
| --- | --- | --- | --- | --- |
| People of 65 and older | 3.68% | 1.52% | 2.55% | the office's |
| People of 20 to 64 | 1.84% | 1.66% | 1.69% | the average, as the office is not 5% better |
| Net migration, people a year | 201,800 | 200,100 | 195,300 | the average |

Only the first choice is firm. For 2026 the average of both means about 370,000 more people coming than leaving a year, between our 497,000 and the office's 250,000.

**D. A slower fall of death rates wins by the letter, not by much** ([OLDER.md](../people/OLDER.md)). Learned from 15 instead of 20 years, and losing 2% of itself every year, it was closer in the open part by 0.7% and in the check by
2.9%. The second agent showed that with other starting years the settings in use win the open part. So it is not called an improvement. The settings of the block stay as they are, because the tested forecast rests on them; Germany's
second version takes the office's death rates by part C. Half of Germany's miss since 2005 was the count itself: the census of 2011 took out 1.2% at 65 to 84 and 4.6% at 85 and older.
