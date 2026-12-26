# Shocks across borders: result

Of 26 December 2026. Rules: [RULES.md](RULES.md) and [DETAILS.md](DETAILS.md). All numbers: [open countries](results/open.md), [locked
countries](results/locked.md), [Germany](germany.md).

**Passed by the letter of the rules, but not with an answer to the question.**

1. The chosen forecast came closer than "the same miss for all countries" in the locked countries, by 0.12 points of growth a year (standard error
   0.11).
2. All of this gain comes from the country's own growth before the shock and none from how much it trades with the US or Russia: without the exposures
   the forecast is just as good (1.981 instead of 1.983).
3. Almost all of it comes from the downturn of 2001, where "expected" is only the average growth of the ten years before, so a part of it says no more
   than that odd decades do not go on.
4. So with these exposures we cannot say beforehand which country is hit harder by a US downturn, the war in Ukraine or tariffs.
5. That does not prove that such effects do not exist: countries miss their forecasts by about two points a year anyway, and an effect of half a point
   at average exposure would have passed our test in only 42% of made-up worlds.

## The numbers

Average distance between forecast and outcome in points of growth a year, on countries that were not used for learning.

| | Choosing countries | Locked countries |
| --- | --- | --- |
| Rival: same miss for all | 2.608 | 2.107 |
| 1: in proportion to exposure | 2.667 | 2.132 |
| 2: exposure cut at the highest tenth | 2.639 | 2.114 |
| **3: as 2, plus own expected growth (chosen)** | **2.473** | **1.983** |
| 4: as 2, one effect for the three American shocks | 2.667 | 2.098 |
| not a version: 3 without the exposures | 2.459 | 1.981 |

| Locked countries, chosen version | Closer than the rival by | Standard error over regions | Outcomes inside the 80% range |
| --- | --- | --- | --- |
| US downturn 2001-02 | 0.46 | 0.29 | 94% |
| US downturn 2008-09 | -0.03 | 0.13 | 89% |
| war, growth 2022-23 | 0.06 | 0.09 | 83% |
| US tariffs 2025 | 0.01 | 0.01 | 82% |
| **all four, each counting the same** | **0.124** | **0.112** (over shocks and regions) | **87%** |

- **Learned effects of exposure** (version 2, error in brackets): one point of GDP more exports to the US went with 0.19 (0.10) points less growth a
  year in 2001-02 and 0.03 (0.05) in 2008-09; ten points more Russian energy with 0.1 (0.3) points more growth. None is two errors away from zero.
  Version 4 finds 0.45 (0.22) points less growth at average exposure, just over two errors, but forecasts with it are no better than the rival's by
  more than chance.
- **Learned effect of own growth** (version 3): one point more expected growth went with 0.64 (0.62) points less than expected in 2001-02 and 0.34
  (0.12) in the war.
- **Earlier shocks for later ones,** as a real forecast would have to do: the effect of 2001 made the forecast for 2008 worse in the locked countries
  (2.30 instead of 2.16 with the average miss known, 4.50 instead of 4.08 without), and the one of 2001 and 2008 did not help for the tariffs (1.60
  and 1.59; 1.69 and 1.67).
- **Consumer prices in the war:** closer by 0.63 (0.44) points of inflation a year; without countries with expected inflation above 20% by 0.46
  (0.56). Not counted.

## What it means for the two calculators

- **No path goes into the first calculator.** The rule that passed holds no effect of a shock, only "fast growers fall short of their forecast". For
  Germany the part due to the exposure would be 0.1 to 0.2 points a year, sometimes with the wrong sign, inside ranges of 6 to 12 points.
- A US downturn, a war or tariffs stay a switch there: somebody names the path of pay and jobs, from an official forecast or a study, and it is marked
  as given.
- In the second calculator trade links must not be shown as if they had been proven to foresee who loses. A finer test would need trade by industry
  and orders passed on through third countries.

## What weakens it

- **Passed only just.** 0.124 is 1.1 standard errors, and there are only four shocks. If four shocks were drawn at random, a lead of this size would
  come up by luck about once in six times. In our made-up worlds without any link the whole procedure passed in 3%, but there every country's miss was
  independent of its neighbour's.
- **One shock carries it.** Worked out afterwards from the table above: without 2001 the lead is 0.01 points. For 2001 there was no old forecast at
  hand, and the average of ten years is a poor one for countries that had just come out of war or the end of the Soviet Union.
- **A wrong input.** The World Bank gives Honduras growth of 18.1% a year for 1991 to 2000, which looks like growth with inflation left in. It stayed
  in, as the rules ask. Learned without Honduras the lead is 0.132 (standard error 0.120).
- **Figures of today.** Outcomes are the World Bank's of December 2026, revised since; those of 2025 are young.
- **Rough exposures.** Goods to the US are counted for the country they came from, not for all whose work is in them; tariffs are the duties paid in
  one month, August 2025, so they were measured after the shock had begun; Russian energy is our own estimate for many countries ([SOURCES.md](SOURCES.md)).
- **Everything of these years counts as the shock.** The recovery from Covid lies in 2022, the world banking crisis in 2009, oil prices in all of
  them.
- **Settled by us before the locked countries were read,** because the rules left it open: how the error over shocks and regions is worked out, and
  the ranges. With the error over shocks alone (0.112) or regions alone (0.027) the verdict is the same.
- The point about growth without exposures was added after the rehearsal on open countries and before the locked run. It counts for nothing in the
  verdict.

## Run it again

`node open.ts`, `node germany.ts`, `node --test shocks.test.ts`. `node locked.ts` refuses a second run; `node locked.ts --rehearse` shows the same
steps on the choosing countries. The tables by country, from which the IMF's forecasts could be worked out, stay in `data/`.

## Checked by a second agent

On 26 December 2026, by an agent that had built nothing here, with a Python program of its own that shares no code with `locked.ts`. **The verdict stays: passed by
the letter. It says nothing about who is hit harder, and it hangs on a handful of countries in one shock.**

- **Numbers.** Version 3 is chosen again, and all 98 numbers in the tables of [locked.md](results/locked.md) come out the same, among them the lead of 0.124, its error
  of 0.112 and the 87%. The outcomes equal the World Bank copy. Judged by the ratio instead of the difference it passes as well (0.941, error 0.052 over shocks).
- **Five countries carry it.** In 2001 Russia, Kyrgyzstan, Croatia, Qatar and the Dominican Republic bring more than the whole lead of that shock. Without these five
  cases the lead over all shocks is 0.004 (error 0.050). Russia and Kyrgyzstan had shrunk by more than 3% a year in the 1990s and then grew: that is recovery after the
  Soviet Union, not a US downturn.
- **It would fail without one country.** Without Zimbabwe (lead 0.119, error 0.129) or Eswatini (0.118, 0.120) it is "closer, but within chance". The chosen version was
  closer than the rival in 76 of 141 cases, in 2001 in 17 of 34.
- **It is not a forecast made beforehand.** The average miss of each shock (also the rival's) and the effect of own growth are learned from other countries in the
  same shock. The effect of own growth taken from earlier shocks, with the average miss known, makes two of three later
  shocks worse: 2008 has distance 2.44 with it and 2.16 without, tariffs 1.76 and 1.59, the war 2.04 and 2.06. Worked out afterwards, not counted.
- **Later knowledge in the inputs.** The tariffs are those of August 2025, inside the year that is scored; the average growth of the 1990s is today's figure, not that of
  2001. The first does not matter for the verdict, since the exposures add nothing. How much the second matters cannot be said without an old edition, and 2001 is
  the shock that carries the pass.
- **Order of work.** Choice committed 03:57:22, locked result written 03:57:28 (file times; `locked.json` holds no time of its own). No version was added, no country
  dropped, and `RULES.md` is unchanged since 03:49:31. The first open table was written at 03:53:42, but `DETAILS.md` was last changed at 03:54:55 and the programs
  up to 03:57:04. So git cannot confirm that points 1 to 15 of `DETAILS.md` came before every result. It does not decide the verdict: each of the three ways to work out
  the error named in `locked.md` gives a pass. Nor can git prove that nobody opened the locked file, which lies readable in the repository.
- **Changed in the text:** one half sentence, that the tariffs were measured after the shock had begun.
