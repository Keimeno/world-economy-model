---
id: minimum-wage-spatial-model-tested
title: A spatial model fed only with data from before the German minimum wage got the regional pattern of pay and jobs right
topic: local-effects
questions: [parties, scale, build, accuracy]
level: [district, country, firm]
places: [DE]
kind: backtest
result: For 4,421 small areas the model predicted gains in jobs where the 2015 minimum wage was about half of local pay and losses where it was above about 64%, and the real changes moved toward its predictions over four years; for the whole country it gives 0.3% fewer jobs, from -23% to +5% between areas.
meaning: Do not apply one job effect everywhere; let it depend on the minimum wage relative to local average pay (best near 53%, negative above 64%), and copy the test, which feeds the model with old data only and compares its regional pattern with later changes.
trust: B
trust_why: Records of 30 million workers and an honest before-and-after check, but the national job effect cannot be checked, moves of residents were predicted and did not happen, and the version is a discussion paper.
read: part
source: Gabriel Ahlfeldt, Duncan Roth and Tobias Seidel, Optimal Minimum Wages, Centre for Economic Performance Discussion Paper 1823
year: 2022
url: https://researchonline.lse.ac.uk/id/eprint/117750/3/dp1823.pdf
checked: 2026-12-25
tags: [minimum-wage, spatial-model, municipalities, jobs, wages, rents]
---

## What they did

The authors built a model in which people choose home, workplace and employer, firms differ in productivity and have some
power over wages, and goods, homes and commuting have prices. It covers 4,421 German municipal areas, each about a tenth
of a district. They set it up with 2014 data, switched on the minimum wage of 8.50 euros, and compared the predicted
change of each area with the real change up to 2018. Earlier local trends were removed first.

## What they found

- **By place.** Without the model, the data already show the same curve: nothing where the floor is below 46% of local
  average pay, more jobs up to 64%, a peak near 53%, fewer jobs beyond. Studies with larger districts had missed the
  losses in the weakest areas.
- **Against reality.** Local pay and jobs approached the prediction year by year. Commuting fitted too. Population did
  not move toward the winning regions within four years, and house prices fit only the version without moving.
- **Policy choice.** A national floor of 60% of average pay would cost 5.6% of jobs in the model; a floor set region by
  region at 50% of regional pay would add 1.1%.

## Predicted and actual

| case | who | made | predicted | actual | unit | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Wage inequality in Germany after the 2015 minimum wage | Ahlfeldt and others, with data up to 2014 | 2022 | -2 | -1.6 | points of the Gini index, first three years | close |

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimum wage | from none to 48% of national average pay | jobs in the country | -0.3 | % | -0.35 | -0.27 | DE | short to long run | model result; range from the two versions |
| minimum wage | from none to 48% of national average pay | real rents | -1.1 | % |  |  | DE | short run | model result |
| minimum wage | from none to 60% of national average pay | jobs in the country | -5.6 | % |  |  | DE | long run | model result, not tested |

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| minimum wage relative to local average pay at which jobs gain most | 53 | % | 46 | 64 | DE | 2014-2016 | measured in the data; below 46 no effect, above 64 losses |

## Limits and who disagrees

The authors expect less certainty for the national total, because no untouched country exists for comparison. A study of
401 districts finds no job loss even in the hardest-hit tenth (`policy-tax-work/german-minimum-wage-2015-no-job-loss`).
It holds two lessons for us. First, a simple measure works: average local pay rose by about 0.7% for each 1% by which
local pay had to rise to meet the floor. Second, a trap: poor districts were losing jobs against rich ones before 2015, so
a plain before-and-after comparison shows a false loss of 1.5% per 1%.
