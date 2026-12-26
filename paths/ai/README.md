# Five AI scenarios

**These are switches, not forecasts.** [scenarios.json](scenarios.json) holds five of them, each taken from published studies: nothing new, small, middle, large with new work, large with work lost.
Our own [experiments](../../experiments/README.md) found nothing in the past that would tell which one is coming. Collected on 26 December 2026,
[checked by a second agent](#checked-by-a-second-agent) the same day.

1. **The studies are ten to twenty times apart.** The assumptions put in decide the result, not the way of calculating.
2. **Growth and pay are two things.** In the fastest case output is 32% higher by 2030, and all pay together 0.5%.
3. **For Germany there is one study with jobs, and it ends without a loss of jobs.** No study shows great losses of work for Germany or Europe.
4. **For poorer countries there are figures for growth, none for jobs or pay.**
5. **So far:** use has jumped, beginners in exposed jobs are hired less, whole countries show no loss of jobs.

## The scenarios

Everything is a difference to the same place without AI. "Points" are percentage points of growth a year.

**The columns do not all count the same thing.** Small and middle for Europe are productivity, that is output from the same labour and machines. Large for Germany is all
output. The same AI gives a bigger number in output, because firms add machines: in Acemoglu's study 0.66% and 1.16% after ten years. So middle and large for Europe are
closer than they look.

| Scenario | Germany or Europe | United States | Poorer countries |
| --- | --- | --- | --- |
| **Nothing new** | 0 | 0 | 0 |
| **Small** | +0.2 points (0.1 to 0.4 by country) | +0.12 points (0.09 to 0.16), pay +0.8 to 1.0% in ten years | +0.1 points |
| **Middle** | +0.2 to 0.4 points | by 2030: output +1.6%, pay +0.7%, jobs -0.1% | +0.02 points (Indonesia) to +0.38 (China) |
| **Large, new work** | +0.8 points on average over 15 years; 100,000 fewer jobs after five years, level after 15 | by 2030: output +8.3% (6.4 to 10.0), pay +2.1% (-1.6 to 5.6), jobs -0.8% | at most +0.8 points |
| **Large, work lost** | no study of growth; about 580,000 fewer jobs after five years if the new business fails to come (our reading of a chart) | by 2030: output +32% (21 to 43), pay +10% (-9 to +30), jobs -8% (-12 to +1) | no study |
| the same, slowly | | output +9% after ten years, pay unchanged, 6% fewer workers after 30 years | |

Sources: small from the IMF (Europe, poorer countries) and Acemoglu (United States), middle from the ECB, Korinek and others, and the OECD, large with new work from the
German IAB, Korinek and others, and the World Bank, large with work lost from the IAB, Korinek and others, and Dynan and others. Pages, assumptions and gaps stand in the file.

The names and the sorting are ours. What the OECD calls its medium path gives Germany 0.83 points a year, as much as our "large".

**Office work and software.** Only one study splits pay by kind of work, for the United States by 2030. Office and knowledge work means everything from managers and engineers to clerks,
62% of jobs. Nobody gives a figure for software engineers alone.

| Scenario | Jobs in office and knowledge work | Pay there | Pay in all other work |
| --- | --- | --- | --- |
| Middle | -0.5% | +0.4% | +1.1% |
| Large, new work | -3.9% | -0.3% | +5.9% |
| Large, work lost | -21.5% | -11.5% | +33.6% |

For Germany the IAB has 110,000 more jobs in IT services after 15 years and 120,000 fewer in business services such as call centres and typing pools.

## How far apart, and why

| Comparison | Lowest | Highest | Factor |
| --- | --- | --- | --- |
| Productivity, United States, points a year for ten years | 0.064 ([Acemoglu](../../research/ai-growth/acemoglu-ai-small-productivity-gain.md)) | 0.68 ([Aghion and Bunel](../../research/ai-growth/aghion-bunel-ai-growth-range.md)) | 11 |
| Output per worker, United States; Goldman Sachs starts to count when half of firms use AI | 0.12 (Acemoglu) | 1.5 ([Goldman Sachs](../../research/ai-growth/goldman-ai-7-percent-world-gdp.md)) | 13 |
| Output by 2030, one study, three cases | +1.6% | +32.4% ([Korinek and others](../../research/ai-growth/ai-three-scenarios-to-2030.md)) | 20 |
| Germany and euro area, points a year; productivity against income per person, so only roughly the same thing | 0.2 ([ECB](../../research/ai-growth/ecb-ai-adoption-speed-doubles-gain.md), slow) | 1.09 ([OECD](../../research/ai-growth/oecd-ai-gains-depend-on-adoption-and-trade.md), fast) | 5 |
| Rich against poor, same study | low-income countries +0.9% in ten years | United States +1.8% ([IMF](../../research/ai-growth/imf-ai-widens-gap-between-countries.md)) | 2 |
| the same, medium path | Indonesia 0.09 | Germany 0.83 (OECD) | 9 |

**Why:** nearly all of them multiply the same things: work AI can do, the part really handed over, the saving there.

- **How much work.** Acemoglu has AI on 4.6% of work after ten years, Aghion and Bunel on 30%. That alone makes a factor of 6.5. The saving per task (27% or 40%) adds 1.5.
- **How fast.** For Germany the OECD gets 0.34, 0.83 or 1.09, mostly by how fast firms take AI up.
- **What people do next.** Whether replaced workers find work in months or a year, and whether new tasks appear, separates the two large scenarios.
- **How easily machines and buildings can be added.** If capital is scarce, average pay in the fastest case falls by 9%; if it is plentiful, it rises by 30%.
- **Poorer countries** get less because fewer people and firms use AI, and because less of their work is done at a desk. India and China reach almost the German figure only because the
  OECD supposes that their firms use AI half as much again as American ones.

**Checked by other researchers before printing:** of the ten studies in the file only Acemoglu's (journal Economic Policy). The others are working papers, reports of institutes and
a speech. The study by Korinek and others was published by Anthropic, a company that sells AI. None of the scenarios has been compared with what came, because it is too early.

## What has happened since 2023, and what has not

| Happened | Source |
| --- | --- |
| AI in EU firms: 13.5% (2024), 20.0% (2025), 32.5% (2026). Germany: 11.6% (2023), 37% (2026) | [Eurostat, Destatis](../../research/ai-jobs/ai-use-eu-firms.md), [our table](../../experiments/technology-and-jobs/SOURCES-ai.md) |
| US jobs of people aged 22 to 25, November 2026 against a year before: -4.2% in the work most open to AI, -1.3% in the least | [Stanford and ADP](../../research/ai-jobs/us-ai-indicators-december-2026.md) |
| Germany: 14% fewer full-time workers aged 20 to 24 in the most exposed fifth of occupations since mid-2022; workers of all ages there +1.8% | [ifo](../../research/ai-jobs/germany-young-workers-ifo.md) |
| Danish firms that took up AI in 2023: 11% below their own path by late 2025, small firms only, through fewer hires | [Danmarks Nationalbank](../../research/ai-jobs/denmark-early-adopters-hire-less.md) |
| AI investment added about 0.5 points to US growth in 2025, after imports | [note](../../research/ai-growth/ai-investment-share-of-us-growth.md) |
| Work given to developing countries on one online platform: -39% in 2025; other studies find no effect or more such work | [World Bank](../../research/ai-growth/world-bank-ai-developing-countries.md) |

| Has not happened, or cannot be seen | Source |
| --- | --- |
| Fewer jobs in a whole country because of AI | [33 notes](../../research/ai-jobs/_summary.md), Danmarks Nationalbank |
| Lower pay or shorter hours of people who use AI in Denmark, until the end of 2024 | [Humlum and Vestergaard](../../research/ai-jobs/denmark-no-pay-effect.md) |
| Fewer software developers in the United States: 2.5 million, 400,000 more than in late 2022. Growth is slower than before, and the young do worse | [Bessen](../../research/ai-jobs/software-developers-still-growing.md) |
| A jump in productivity that is clearly due to AI. US productivity grew by 2.4% in a year, but the rise mostly began before | [Federal Reserve staff](../../research/ai-growth/ai-effect-on-us-economy-so-far-fed.md) |

None of this proves a cause. Interest rates, the slump in Germany and the end of the pandemic pull at the same figures.

## How to use them

- **Never as a forecast, never with a probability.** One survey of economists gives odds for three worlds. They are opinions and do not belong here. Never take an average of the five.
- **Show at least two scenarios,** and always "nothing new" next to the others.
- **Always say:** "If AI did what this study assumes, then ..." and name study, country and year.
- **One block at a time.** Every block is one study for one place. If you mix two, say so.
- **Do not count AI twice.** The US budget office already has 0.1 points a year in its path. Look first whether AI is in your path without AI.
- **Low and high are the edges of a study,** not the 10% and 90% points our own ranges use. In the American cases by Korinek and others they come from different settings for
  jobs and for pay, so the low of one does not belong to the low of the other.
- **Empty means empty.** Say what you assume instead, as the file suggests.
- **They run out in 2030 or after five to ten years.** Do not draw the line on to 2070.

**Do robots pay the pensions?** Contributions are taken from pay, not from output. So use people at work and pay, and in the American blocks `pay_total`, all pay together: +0.6%, +1.4%
and +0.5% by 2030, while output is 1.6%, 8.3% and 32.4% higher. German pensions follow pay, so higher pay raises both income and spending. The IAB gives no figure
for pay: whoever turns its growth into pay assumes that labour's share stays the same, and should also show a case in which it falls. Work with old people themselves is
[hardest to hand to machines](../../research/ai-growth/bis-ageing-meets-automation.md).

**Jobs, pay and the state's income.** In a [US study](../../research/ai-growth/us-budget-four-ai-scenarios.md) twice the growth relieves the budget no more if all of it goes to owners of
capital, because their income is taxed less. That holds for American tax law. For Germany the IAB shows public debt 5% lower after five years, in its good case.

**Poorer and richer countries.** Compare only inside one study: the IMF for low-income countries, the OECD for large emerging ones, the World Bank for all
developing countries together. In all three rich countries gain more on average. China and India come close to Germany at the OECD, and on its slow path a
little above. For jobs lost
in poorer countries there is only a warning without a figure, and a news report on an IMF model in which they
[grow more slowly while they wait](../../research/ai-growth/imf-ai-divergence-asia.md).

## What nobody can know

- How much AI will be able to do in 2030, and how much of that people will want to hand over.
- Whether new kinds of work appear in time. No study measures it; all of them assume it or leave it out.
- Who gets the money. That depends on laws and pay talks that are not yet held.
- Whether the boom ends in a crash first. The IMF has [such a case](../../research/ai-growth/imf-2026-ai-boom-and-bust-scenarios.md), our five do not.

## Weak points of this collection

- The IMF's site refused our reader on 26 December 2026. Its figures come from notes written the day before,
  without pages. Two newer papers on poorer countries could not be read in full either: one of the IMF on Asia, one of the NBER.
- Figures "read off a chart" are ours: OECD figure 8 within 0.01 points, IAB figure 12 within 15,000 jobs. The file marks them, and "worked out" ones too.
- The loss of 580,000 jobs in Germany is a sum of parts of one chart, not a run of the model. The authors say only that jobs would do clearly worse.
- We read the main parts of most papers, not every page.

## Checked by a second agent

On 26 December 2026 a second agent, who had not collected this, opened eight of the ten studies and compared the figures with the pages: place, year, level or yearly rate. For the two IMF
papers it had only our notes, as the site refuses readers. The five scenarios hold 83 numbers from studies. The 76 that are not from the IMF agree with their source, charts
included; the 7 from the IMF agree with our notes. It changed:

- **Goldman Sachs against Acemoglu:** the table compared output per worker (1.5) with productivity (0.064) and got a factor of 23. Like with like it is 1.5 against 0.12, a factor of 13.
- **What the columns count** now stands above the table: productivity in two places, all output in another.
- **Germany's 0.8 points** are an average of 15 years; the table put them next to a figure for five years without saying so.
- **Rich and poorer countries:** "in all three rich countries gain more" was too short, as China and India reach the German figure.
- **A page** (Acemoglu's 4.6% of work: 27, not 31) and a note that the OECD's text and its chart round differently.

`node --test "paths/ai/*.test.ts"` checks that every figure has a source, every gap a reason, and that no odds slip in.
