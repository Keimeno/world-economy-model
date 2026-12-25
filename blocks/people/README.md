# People: population by sex and single age, forward in time

Everybody still alive gets a year older, babies are born, people move in and out. What longevity, births and migration will do is learned from the past of the same place.

```ts
const history = readHistory(file);                              // data/facts/people/DE.json, read by the caller
const { middle, at, range } = projectWithRanges(history, 2005, 2025); // uses nothing after 1 January 2005
middle.men[10];                                                 // men by age on 1 January 2015
range((people, i) => sum(people.men[i]!, 65) + sum(people.women[i]!, 65), 10).apart; // low, middle, high of everybody from 65 on
at({ longevity: 1, migration: -0.5 });                          // one other way, for draws: standard normal number / 1.28
```

| File | What it does |
| --- | --- |
| `history.ts` | turns a file of `data/facts/people/` into ages 0 to 100 for every year |
| `learn.ts` | middle and spread of longevity, births and migration, from years up to a date |
| `project.ts` | moves a population one year at a time along a path |
| `ranges.ts` | `projectWithRanges`: middle, any other way, and an 80% range of whatever is counted. Works for Germany from any year since 1980 |
| `replay.ts` | the forecast put back to past dates, next to the simple rule of `backtests/population/cohort.py` |

## Result

**Enough for the working age. Better than the simple rule for older people across Europe, but not for Germany since 2005: there the forecast has too many older people and its ranges are far too narrow.**

- The middle beats the simple rule in all three groups from 20 on, for every number of years ahead, in both periods. For 20 to 64 the gain is small (4.0% against 4.3% on later starts).
- Target for the ranges: 70 to 90% hold. Reached on the starts used for choosing (78 to 85%). On later starts it is reached for 85 and older (72%), missed
  by a hair for 20 to 64 (69.7%) and **clearly missed for 65 to 84 (64%)**.
- For 20 to 64 on later starts, 15 and 20 years ahead, the range of the simple rule scores better than ours.
- **Germany, starts from 2005 on:** ranges held 6% at 65 to 84 and 19% at 85 and older, and the simple rule missed less in both groups. See below.

Every miss, width and score is a share of what came. "Held": the outcome lay in the 80% range when longevity, births and migration surprise independently; "together": all three low or all three
high. Range score: width plus ten times the distance outside, smaller is better; it is averaged over the cases where the simple rule has a range, made from its own misses known at the start. Each
starting year counts once, however many countries it has, small countries as much as large ones. "Later" means starts in 2005, 2010, 2015 and 2020, with only one starting year behind the 20-year rows.

| Starts | Age | Years ahead | Cases | Miss | Simple rule | Held | Held, together | Range score | Simple rule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| up to 2000 | under 20 | 5 to 20 | 398 | 9.3% | 10.2% | 80% | 93% | 34.6% | 34.9% |
| up to 2000 | 20 to 64 | 5 to 20 | 398 | 4.1% | 4.6% | 79% | 81% | 17.9% | 20.9% |
| up to 2000 | 65 to 84 | 5 to 20 | 398 | 2.3% | 5.2% | 78% | 89% | 10.0% | 13.2% |
| up to 2000 | 85 and older | 5 to 20 | 398 | 6.7% | 13.1% | 85% | 94% | 26.7% | 41.0% |
| later | under 20 | 5 to 20 | 312 | 4.3% | 4.4% | 89% | 96% | 20.3% | 21.7% |
| later | 20 to 64 | 5 to 20 | 312 | 4.0% | 4.3% | 70% | 72% | 21.9% | 22.8% |
| later | 65 to 84 | 5 to 20 | 312 | 1.5% | 2.9% | 64% | 76% | 7.6% | 10.4% |
| later | 85 and older | 5 to 20 | 312 | 5.5% | 8.6% | 72% | 80% | 29.9% | 36.1% |

710 cases, 39 countries. Nine of the 48 with figures have too few years ([gaps](../../data/facts/people/README.md)).

## Germany

Millions of people on 1 January, forecast with its 80% range, and what came.

| From | For | 20 to 64 | came | 65 to 84 | came | 85 and older | came |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1980 | 1990 | 49.5 (47.2 to 51.8) | 50.1 | 10.5 (10.3 to 10.8) | 10.7 | 1.1 (1.0 to 1.2) | 1.1 |
| 1980 | 2000 | 48.8 (44.0 to 53.5) | 51.3 | 11.1 (10.7 to 11.6) | 11.7 | 1.4 (1.2 to 1.6) | 1.6 |
| 1985 | 1995 | 48.5 (46.3 to 50.8) | 51.4 | 10.9 (10.7 to 11.1) | 11.2 | 1.3 (1.2 to 1.4) | 1.4 |
| 1985 | 2005 | 45.9 (41.2 to 50.6) | 50.4 | 13.3 (12.8 to 13.7) | 14.0 | 1.2 (1.0 to 1.5) | 1.4 |
| 1990 | 2000 | 50.2 (47.9 to 52.6) | 51.3 | 11.7 (11.5 to 11.9) | 11.7 | 1.6 (1.5 to 1.7) | 1.6 |
| 1990 | 2010 | 48.9 (44.1 to 53.7) | 49.6 | 15.0 (14.4 to 15.5) | 15.0 | 1.8 (1.5 to 2.0) | 1.9 |
| 1995 | 2005 | 51.7 (49.3 to 54.1) | 50.4 | 14.0 (13.8 to 14.2) | 14.0 | 1.4 (1.3 to 1.5) | 1.4 |
| 1995 | 2015 | 53.1 (48.0 to 58.2) | 49.4 | 15.4 (14.8 to 15.9) | 14.9 | 2.2 (2.0 to 2.5) | 2.1 |
| 2000 | 2010 | 50.6 (48.3 to 53.0) | 49.6 | 15.1 (14.9 to 15.3) | 15.0 | 1.9 (1.8 to 2.0) | 1.9 |
| 2000 | 2020 | 50.5 (45.6 to 55.5) | 49.7 | 16.3 (15.8 to 16.8) | 15.7 | 2.7 (2.3 to 3.0) | 2.4 |
| 2005 | 2015 | 50.5 (48.2 to 52.8) | 49.4 | 15.3 (15.1 to 15.5) | 14.9 | 2.3 (2.2 to 2.5) | 2.1 |
| 2005 | 2025 | 48.0 (43.2 to 52.9) | 49.0 | 17.2 (16.7 to 17.7) | 16.0 | 3.6 (3.2 to 4.0) | 3.0 |
| 2010 | 2020 | 48.1 (45.8 to 50.4) | 49.7 | 16.2 (16.0 to 16.4) | 15.7 | 2.6 (2.5 to 2.8) | 2.4 |
| 2015 | 2025 | 47.6 (45.3 to 49.9) | 49.0 | 16.6 (16.4 to 16.8) | 16.0 | 3.3 (3.1 to 3.5) | 3.0 |

| Starts | Age | Years ahead | Cases | Miss | Simple rule | Held | Held, together | Range score | Simple rule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| up to 2000 | under 20 | 5 to 20 | 20 | 2.7% | 7.8% | 100% | 100% | 22.6% | 22.6% |
| up to 2000 | 20 to 64 | 5 to 20 | 20 | 3.3% | 4.0% | 85% | 90% | 11.6% | 17.6% |
| up to 2000 | 65 to 84 | 5 to 20 | 20 | 1.7% | 5.6% | 70% | 95% | 4.7% | 10.0% |
| up to 2000 | 85 and older | 5 to 20 | 20 | 4.7% | 16.3% | 100% | 100% | 16.0% | 35.7% |
| later | under 20 | 5 to 20 | 10 | 5.6% | 5.4% | 79% | 100% | 18.2% | 24.5% |
| later | 20 to 64 | 5 to 20 | 10 | 1.7% | 3.1% | 100% | 100% | 8.3% | 11.0% |
| later | 65 to 84 | 5 to 20 | 10 | 2.8% | 1.4% | 6% | 6% | 19.1% | 7.1% |
| later | 85 and older | 5 to 20 | 10 | 8.1% | 5.4% | 19% | 25% | 38.2% | 24.8% |

Why the later forecasts have too many older people, for example 2.4% at 65 to 84 and 8.1% at 85 and older for 2015, seen from 2005:

- **The count was too high.** The figures of 1 January 2011 are the first after a census. They are about 1.2% lower at 65 to 84 and 4% lower at 85 and older than the year before leads one to expect,
  those of 2023 about 1% lower in both groups. That is half of the miss in this example. Nobody left and nobody died, so it need not touch the number of pensions.
- **Death rates stopped falling as fast.** Learned in 2005 to 2015: 2.6 to 2.9% a year at 70. Learned in 2025: 1.0 to 1.2%. The figures include the Covid years.

Whoever uses these ranges for German pensioners should take them as too narrow. We did not widen them, because that would mean tuning on the years that serve as the test.

### From 2025 on

| 1 January | 20 to 64 | 65 to 84 | 85 and older | 20 to 64 per person from 65 on |
| --- | --- | --- | --- | --- |
| 2030 | 48.0 (46.7 to 49.3) | 17.5 (17.4 to 17.6) | 3.2 (3.1 to 3.3) | 2.31 (2.26 to 2.37) |
| 2035 | 47.3 (44.6 to 50.0) | 19.3 (19.0 to 19.5) | 3.0 (2.8 to 3.2) | 2.12 (2.01 to 2.24) |
| 2040 | 48.3 (44.2 to 52.4) | 19.0 (18.7 to 19.4) | 3.4 (3.1 to 3.7) | 2.15 (1.98 to 2.32) |
| 2045 | 49.4 (43.7 to 55.0) | 18.3 (17.7 to 18.8) | 3.9 (3.5 to 4.3) | 2.23 (2.00 to 2.46) |

**The middle probably has too many people of working age.** It has 540,000 more people coming than leaving every year, an average of the past in which recent years count most, so 2015 and 2022 are in it. In 2025 it was
[235,000](https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/06/PD26_184_12411.html). The Federal Statistical Office assumes 150,000, 250,000 or 350,000 in the long run
([16th projection](https://www.destatis.de/DE/Presse/Pressekonferenzen/2025/bevvorausberechnung/statement-bevvorausberechnung.pdf?__blob=publicationFile&v=2), pages 7 and 17). With its migration this block gives its number of people aged 20 to
66 within 1% (a test checks that), so migration is the whole difference: at the end of 2040 it is 50.4 million here and 48.0 million in the highest of the office's variants 1 to 3. Older people hardly depend on it. 1.39 births per woman stay as they are.

## How it learns

- **Longevity:** death rates by age of the last three years. They fall by a share that is learned from the last 20 years at ages 65 to 84: three quarters the place's own, one quarter a usual 3% a
  year. At 90 and older half of that. The fall does not slow down: with 1 to 5% less of it every year the early starts came out worse.
- **Births:** births per woman stay as in the last year.
- **Migration:** what deaths do not explain between two years, by age, each year counting 0.85 of the one after it. Years with a new way of counting are left out, or taken from registered moves
  where there are any (Germany since 1995).
- **Ranges:** surprises in death and birth rates grow with the square root of time. Migration is off by a constant number a year.

Ten numbers steer this, the same for all places (`SETTINGS` in `learn.ts`). They were chosen on starts from 1980 to 2000 only, in a grid of steps: the middle by its miss from age 20 on, the ranges
by their score at all ages. `settings.test.ts` checks that no single step away from them does better there. Choosing with outcomes up to 2005 only gives nearly the same numbers.

**What weakens the test**

- Two of the ideas, three years of death rates instead of one and a slower fall from 80 on, came up after a look at German misses since 2005. Their size was chosen on the early starts, but the
  later starts are no longer quite untouched.
- Outcomes of early starts reach to 2020. For replays of pension reports from 2005 on, the ten numbers therefore know a little of the future. The forecast itself does not.
- All figures are "revised since": old editions were not kept.
- Ranges beyond 20 years are untested.

## By years ahead

| Starts | Age | Years ahead | Cases | Miss | Simple rule | Held | Held, together | Range score | Simple rule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| up to 2000 | under 20 | 5 | 100 | 2.2% | 2.9% | 85% | 93% | 11.4% | 13.6% |
| up to 2000 | under 20 | 10 | 100 | 6.2% | 7.3% | 80% | 94% | 28.5% | 30.5% |
| up to 2000 | under 20 | 15 | 99 | 11.3% | 12.4% | 78% | 95% | 51.9% | 50.3% |
| up to 2000 | under 20 | 20 | 99 | 17.5% | 18.4% | 76% | 92% | 73.1% | 68.4% |
| up to 2000 | 20 to 64 | 5 | 100 | 1.4% | 1.6% | 85% | 87% | 7.4% | 8.9% |
| up to 2000 | 20 to 64 | 10 | 100 | 2.9% | 3.4% | 81% | 81% | 15.3% | 18.4% |
| up to 2000 | 20 to 64 | 15 | 99 | 4.9% | 5.4% | 77% | 79% | 24.3% | 28.3% |
| up to 2000 | 20 to 64 | 20 | 99 | 7.2% | 7.9% | 75% | 75% | 39.3% | 42.8% |
| up to 2000 | 65 to 84 | 5 | 100 | 0.9% | 1.6% | 81% | 89% | 4.7% | 6.4% |
| up to 2000 | 65 to 84 | 10 | 100 | 1.8% | 3.8% | 80% | 91% | 9.2% | 12.3% |
| up to 2000 | 65 to 84 | 15 | 99 | 2.7% | 6.4% | 75% | 89% | 13.6% | 16.1% |
| up to 2000 | 65 to 84 | 20 | 99 | 3.7% | 9.2% | 76% | 87% | 18.1% | 22.9% |
| up to 2000 | 85 and older | 5 | 100 | 4.0% | 4.9% | 81% | 92% | 18.8% | 24.3% |
| up to 2000 | 85 and older | 10 | 100 | 5.6% | 8.6% | 88% | 97% | 23.7% | 35.4% |
| up to 2000 | 85 and older | 15 | 99 | 7.5% | 15.8% | 86% | 95% | 33.7% | 54.5% |
| up to 2000 | 85 and older | 20 | 99 | 9.6% | 23.1% | 87% | 93% | 36.7% | 66.7% |
| later | under 20 | 5 | 133 | 2.5% | 2.6% | 87% | 95% | 11.2% | 13.0% |
| later | under 20 | 10 | 93 | 4.7% | 4.9% | 93% | 99% | 21.7% | 23.0% |
| later | under 20 | 15 | 58 | 7.3% | 7.7% | 96% | 100% | 35.7% | 36.7% |
| later | under 20 | 20 | 28 | 9.4% | 10.1% | 93% | 100% | 51.3% | 50.8% |
| later | 20 to 64 | 5 | 133 | 2.2% | 2.4% | 72% | 73% | 12.2% | 13.4% |
| later | 20 to 64 | 10 | 93 | 4.2% | 4.5% | 78% | 81% | 22.5% | 24.8% |
| later | 20 to 64 | 15 | 58 | 6.1% | 6.3% | 74% | 74% | 32.0% | 31.3% |
| later | 20 to 64 | 20 | 28 | 8.5% | 8.7% | 68% | 71% | 43.1% | 34.6% |
| later | 65 to 84 | 5 | 133 | 0.8% | 1.5% | 68% | 80% | 4.2% | 6.2% |
| later | 65 to 84 | 10 | 93 | 1.8% | 3.5% | 67% | 80% | 8.4% | 12.0% |
| later | 65 to 84 | 15 | 58 | 2.5% | 5.5% | 71% | 80% | 12.2% | 17.6% |
| later | 65 to 84 | 20 | 28 | 3.1% | 8.2% | 82% | 86% | 15.0% | 24.3% |
| later | 85 and older | 5 | 133 | 3.7% | 5.2% | 75% | 83% | 23.1% | 26.3% |
| later | 85 and older | 10 | 93 | 5.3% | 9.3% | 76% | 84% | 26.8% | 39.6% |
| later | 85 and older | 15 | 58 | 7.4% | 17.3% | 83% | 88% | 36.7% | 61.1% |
| later | 85 and older | 20 | 28 | 8.6% | 27.3% | 86% | 89% | 43.1% | 64.4% |

The tables are compared with a fresh run by `replay.test.ts`: if a result changes, the test fails and prints the new table.
