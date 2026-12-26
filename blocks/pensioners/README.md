# Pensioners: the volume of all pensions in points

How many points the German pension insurance pays out each year, as an index for `Volumes.points` in the yearly loop. Money is points times pension value, so this is the part that people, retirement
ages and past working lives decide.

```ts
const facts = readFacts(files, eastShare);                       // texts of data/facts/de-pensioners/, read by the caller
const profile = learn(facts, past, 2014, law);                   // who gets how much, nothing after 2014
points(people, profile, law, 2014);                              // [1, 1.02, ...], from the first year of `people`
points(people, profile, law, 2014, { startAge: 1, pointsPerPerson: -0.5 }); // another way, for draws: standard normal number / 1.28
```

`people` needs one row more than years: each year is the average of the 1 January before and after it. `law` is `earliestAge`, `retirementAge`, `longInsuredAge` and `extraVolume` of `PensionLaw`. **`extraVolume(year)`
is read as what the laws add to the yearly average against the year before.** A law that starts in July therefore has about half of its volume in the first year and half in the second.

| File | What it does |
| --- | --- |
| `points.ts` | `points`: volume by birth year and sex, and the ranges |
| `cases/de/profile.ts` | the profile from the figures known at the end of a year |
| `cases/de/pensioner-tables.ts` | the CSV files as lookups |
| `rules/de/pension/early-ages.ts` and `.json` | earliest ages for people born before 1952 (§§ 237, 237a SGB VI) |
| `cases/de/pensioners.ts` | reads the files; law, people and profile as known at the end of a year |
| `cases/de/pensioners-replay.ts` | past years put back, next to the simple rule |

## Result

**Good enough for the loop. Given the real people and the laws, forecasts from 2005 to 2014 miss by 0.7% after 5 years and 0.9% after 10 years. "Points per person aged 65 and older stay as they are" misses by
3.2% and 6.8%.**

A forecast of a year stands at its end. It knows the laws of that year and the people of 1 January, but spending and pensions only of the year before, because the figures of a year are printed in the next one.
A test spoils everything later and gets the same forecasts.

What is weak:

- **Later laws are not foreseeable.** With only what was known then, the miss after 3 and 5 years is 1.2% and 1.6%, mostly because of the laws of 2014 and 2019. The starts of 2009 to 2013 all fell short after 5 years.
- **The people block has too many older people in Germany** (+3.6% volume after 10 years with the laws handed in). With only what was known then, the missing laws pull the other way, so the miss of 2.0% is partly luck.
  That error belongs to the people block (see its README) and must be repaired there, not here.
- Left alone from 2005 on, the index slowly runs too high: 7.6% after 20 years. A new profile every year avoids that.
- For the starts of 2005 to 2012 there was no table by age yet (see below), so 8 of the 10 starts test a simpler profile than the one used today. The profile from tables is tested on 2013 and 2014 only.
- The ten starts overlap and share the same laws and the same census, so they are far fewer than ten independent tests.
- **Starts from 2015 on have not been scored.** They are locked (BUILD.md).

Miss: average distance from the official index as a share of it. "Too high by": the same with its sign.

| What was given | Years ahead | Miss | Simple rule | Too high by | Simple rule |
| --- | --- | --- | --- | --- | --- |
| Real people, later laws handed in | 1 | 0.4% | 0.9% | 0.1% | 0.8% |
| Real people, later laws handed in | 3 | 0.6% | 2.1% | 0.1% | 2.1% |
| Real people, later laws handed in | 5 | 0.7% | 3.2% | 0.2% | 3.2% |
| Real people, later laws handed in | 10 | 0.9% | 6.8% | 0.6% | 6.8% |
| People forecast then, later laws handed in | 1 | 0.4% | 1.0% | 0.2% | 0.9% |
| People forecast then, later laws handed in | 3 | 0.7% | 2.6% | 0.6% | 2.6% |
| People forecast then, later laws handed in | 5 | 1.2% | 4.3% | 1.2% | 4.3% |
| People forecast then, later laws handed in | 10 | 3.6% | 10.1% | 3.6% | 10.1% |
| Only what was known then | 1 | 0.5% | 0.9% | 0.0% | 0.8% |
| Only what was known then | 3 | 1.2% | 1.7% | -0.3% | 1.7% |
| Only what was known then | 5 | 1.6% | 2.4% | -0.6% | 2.4% |
| Only what was known then | 10 | 2.0% | 5.2% | -0.6% | 5.2% |

Every start, only what was known then (first number this block, second the simple rule):

| Start | 1 ahead | simple | 3 ahead | simple | 5 ahead | simple | 10 ahead | simple |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2005 | 1.0% | 2.3% | 2.0% | 4.5% | 2.5% | 5.0% | 3.8% | 6.2% |
| 2006 | 0.9% | 1.1% | 1.5% | 3.1% | 1.6% | 2.9% | 2.1% | 4.8% |
| 2007 | 0.1% | 1.0% | 0.2% | 1.6% | 0.3% | 2.6% | -0.8% | 5.1% |
| 2008 | 0.4% | 0.9% | 0.2% | 0.8% | 0.6% | 2.8% | -0.4% | 5.1% |
| 2009 | -0.4% | -0.5% | -0.5% | 0.5% | -1.1% | 1.5% | -2.1% | 3.4% |
| 2010 | 0.1% | 0.2% | 0.3% | 2.0% | -2.7% | 0.8% | -1.9% | 4.3% |
| 2011 | -0.3% | 0.7% | -1.5% | 1.8% | -3.3% | 1.7% | -3.6% | 5.4% |
| 2012 | 0.3% | 1.2% | -2.9% | 0.0% | -2.3% | 2.0% | -2.9% | 5.0% |
| 2013 | -1.3% | -0.2% | -3.0% | -0.4% | -1.7% | 1.7% | -1.3% | 4.8% |
| 2014 | -0.3% | 0.8% | 0.3% | 2.7% | 0.0% | 3.2% | 1.1% | 7.8% |

## One run from 2005 to 2025

Profile of 2004, real people, all laws handed in. The official figure is the number of equivalent pensioners (Äquivalenzrentner), West and East added.

| Year | Official | This block | of it by law | Simple rule | Gap so far | Simple rule |
| --- | --- | --- | --- | --- | --- | --- |
| 2006 | 0.4% | 1.3% | 0.0% | 2.6% | 0.9% | 2.2% |
| 2007 | 0.2% | 1.2% | 0.0% | 1.3% | 1.9% | 3.4% |
| 2008 | 0.4% | 0.3% | 0.0% | 1.3% | 1.8% | 4.3% |
| 2009 | 0.3% | 0.9% | 0.0% | 1.1% | 2.4% | 5.1% |
| 2010 | 0.3% | -0.2% | 0.0% | -0.3% | 1.9% | 4.4% |
| 2011 | 0.0% | 0.5% | 0.0% | 0.1% | 2.3% | 4.4% |
| 2012 | 0.2% | 0.0% | 0.0% | 0.6% | 2.1% | 4.9% |
| 2013 | -0.1% | 0.2% | 0.0% | 0.8% | 2.4% | 5.9% |
| 2014 | 1.6% | 2.3% | 1.8% | 3.1% | 3.0% | 7.4% |
| 2015 | 2.5% | 2.7% | 1.9% | 3.2% | 3.2% | 8.1% |
| 2016 | 0.6% | 1.2% | 0.2% | 1.3% | 3.9% | 8.9% |
| 2017 | 0.3% | 1.0% | -0.1% | 1.1% | 4.5% | 9.7% |
| 2018 | 0.4% | 1.1% | 0.0% | 1.0% | 5.3% | 10.4% |
| 2019 | 1.9% | 2.4% | 1.4% | 2.6% | 5.8% | 11.1% |
| 2020 | 0.8% | 1.0% | 0.1% | 1.2% | 6.0% | 11.5% |
| 2021 | 0.6% | 1.3% | 0.5% | 1.6% | 6.8% | 12.6% |
| 2022 | 1.1% | 0.9% | 0.2% | 1.2% | 6.6% | 12.7% |
| 2023 | 0.5% | 1.0% | 0.1% | 1.2% | 7.1% | 13.6% |
| 2024 | 1.2% | 1.5% | 0.5% | 1.9% | 7.4% | 14.3% |
| 2025 | 1.3% | 1.5% | 0.5% | 2.1% | 7.6% | 15.3% |

- The three jumps are laws: mothers' pensions and the pension at 63 after 45 years (2014 and 2015), mothers' pensions again (2019). Bills put them at 1.8%, 1.9% and 1.4%.
- 2021 (basic pension supplement) and 2024 and 2025 (supplement for disability pensions) are smaller steps of 0.5% each. In 2021 the official figure grew by 0.6% and the block by 1.3%. Why was not looked into.
- 2025 ends with the people counted on 1 January 2026. Before 25 December 2026 a forecast stood in for them, without the correction for the census of 2023: that showed 0.6% growth and a gap of 6.6%, both too low.
- In 2006 the block is 0.9 points too high. That one year is the largest yearly miss.
- From 2024 on the regulations no longer print equivalent pensioners. 2024 and 2025 are worked out the same way: all pensions divided by twelve months of a pension with 45 points. For 2023 this gives 16,352 thousand, printed are 16,376.

## How it works

1. **Old age.** Each birth year and sex has points per living person once everybody who gets a pension has one. They stay with the birth year for life. For birth years still at work they grow by half of the growth from one
   birth year to the next in the past. That is where women's rising points come in.
2. **Start.** These points start in four ways: at the earliest age, spread evenly up to the regular age, as soon as 45 years are enough, and at the regular age. The four shares are fitted to what people of 62 to 67 got in the
   newest table. The ages move with the law and the birth year, the shares stay.
3. **Disability** pensions by age, until the regular age. **Survivors'** pensions by age. Half of the past yearly trend in their number at the same age goes on.
4. **Laws** come on top as handed in.

Amounts become points by dividing by the pension value of that day, West and East apart. The tables give amounts after the pensioner's health and care contributions, so the points are about a tenth too low. That does not
touch the index.

**Before 2012** there is no table by age that we could get. The profile then comes from yearly totals: spending by kind, numbers and average amounts by sex, and the ages of new pensions. Points per person are the same at all
ages, apart from the growth between birth years.

**Chosen on the starts of 2005 to 2014:** whether none, half or all of the two past trends goes on, nine combinations in all. Half and half was the middle of the grid and is used. With real people and laws its misses are 0.4%,
0.6%, 0.7% and 0.9%; the other eight range from 0.6% to 1.6% after 5 years and from 0.7% to 3.5% after 10 years. "No growth, full trend" was slightly better after 10 years (0.7%). It was not taken, because it leaves out women's
rising points. These starts have outcomes up to 2024, so the choice saw them. With outcomes up to 2014 only, half and half misses by 0.66%, the best ("no growth, half the trend") by 0.56%, the worst by 1.07%.

## Ranges

Two surprises, each with its 10% and 90% points: people start **6 months** earlier or later than the pattern (reached after 10 years, growing with the root of time), and points grow **1% a year of birth** faster or slower.
The sizes were set so that the ranges fit the starts of 2005 to 2014 with real people and laws, so this table is a fit and not a test:

| Years ahead | Held | Held, together | Width to one side |
| --- | --- | --- | --- |
| 1 | 70% | 70% | 0.6% |
| 3 | 70% | 90% | 1.1% |
| 5 | 90% | 90% | 1.6% |
| 10 | 90% | 100% | 3.4% |

They do not cover later laws, nor surprises in the number of people. Those come from the law and from the people block.

## The years ahead

From the figures of 2025 with the middle forecast of the people block and the laws in `laws.csv`. **The third step of mothers' pensions (from 2027, paid from 2028) is not in it.** With the law module (`lawKnownOn("2026-12-24")`, tried by hand, not part of the tests) the index is 1.069 in 2030, 1.132 in 2035, 1.154 in 2040 and 1.162 in 2045. Because the people block has had too many
older people in Germany, read this as rather too high.

| Year | Index, 2025 = 1 | 80% range, separately | 80% range, together |
| --- | --- | --- | --- |
| 2030 | 1.052 | 1.029 to 1.075 | 1.021 to 1.086 |
| 2035 | 1.112 | 1.069 to 1.158 | 1.055 to 1.179 |
| 2040 | 1.132 | 1.068 to 1.204 | 1.054 to 1.224 |
| 2045 | 1.137 | 1.043 to 1.246 | 1.027 to 1.272 |

## Together with the law module

`cases/de/pensioners.ts` works out `extraVolume` itself from the bills in `laws.csv`; the loop will take it from `rules/de/pension/law.ts`. The regular ages of the two agree.

**The pension at 63 after 45 years must be counted once.** The table of 1 July 2014 cannot show it, because it began that day. So forecasts from 2014 and 2015 take its cost from the bill and leave the age after 45 years at 65; later ones
take the ages and no cost. The law module always takes the ages and no cost: a forecast from 2014 with it leaves out about 0.4% of volume in 2015. Learn a profile with the law of the year before its table (`agesAt(year - 1)`).

**Until 2007 the law let people born from 1950 on start at 62**, not 63 (Bundestag papers 13/8011, page 28, and 16/3794, page 41). `startAges` sees from the regular age for 1964 which law it has.

## Option: whoever works longer retires later (`later.ts`)

Off by default. The tested method above lets pensions start where profile and law put them, whatever happens at work. For a question that is not enough. `points(..., {}, laterStarts(profile, option))` adds:

- **More people at work than usual** at an age have not started yet, apart from the share who draw a pension at work (one share before the regular age, one after). Fewer at work is the exact opposite.
- **Whoever starts later** has 0.3% less deduction for each month before the regular age, nothing if 45 years already gave a full pension, and 0.5% more for each month after it. The points earned in the meantime are handed in.
- **A later age in the law:** the share that works on starts later with the deduction it had before. The others start as before with 0.3% more deduction for each month, or stay on a disability pension until the new age.

Simplifications: people who wait count with the average points of their birth year; nobody lacks the 35 years for an early pension; deductions are added to the average pension, which already holds some. With nothing changed
the option gives the same index to the last digit. **How well it foresees behaviour has not been tested on past years.**

The ages can be moved in two more ways, both off by default: `earlyNow` gives a new deduction for each month by birth year, and an earliest age that rises makes everybody wait who would have started before it.

## Options: new members (`joined.ts`) and pensions that go their own way (`by-start.ts`)

Off by default, for questions only, not tested on past years.

- **New members.** Somebody who has to join earns points like all others. The new pensions are to the old ones of the same birth year as the points of new members are to those of the others: same ages at the start, same share of disability and widows' pensions. New members get a disability
  pension by what they have earned so far, which is a little too low in the first decades.
- **Volume by the year of the start.** For a law in which old pensions rise in another way than new ones, the loop needs to know when they started. What one person of a birth year gets more than a year ago counts as started in between; a widow's pension counts as new. The parts add up to the usual volume.

## Not exactly what was known then

- Population by age is today's figure, revised since. A census moved the count of 2011 and 2023; for "real people" the counts after it are put back on the old footing.
- Yearly totals before 2012 are read from a book of 2019. Whether they were revised after their first printing is not checked.
- The ten settings of the people block were chosen with outcomes up to 2020. Chosen with outcomes up to 2005 only, the number of Germans aged 65 and older forecast from 2005 changes by 0.2% after 10 years.
- The bills' costs include the health subsidy. They are divided by pensions plus health subsidy of the year before the bill.
