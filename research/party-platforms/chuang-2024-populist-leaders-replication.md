---
id: chuang-2024-populist-leaders-replication
title: Adding the years 1915-1945 halves the measured growth cost of populist leaders and makes it uncertain
topic: party-platforms
questions: [parties, accuracy]
level: [country]
places: [world]
kind: critique
result: Extending the sample back to 1915 cuts the five-year growth effect of populist leaders from -0.97 to -0.43 points a year (p-value 0.20 instead of 0.02), while small coding changes leave the original result intact.
meaning: Use -1.0 to 0 points a year as the range for this effect, and test every borrowed effect size for how much it depends on the years covered.
trust: C
trust_why: Reproducible and transparent, but a one-day replication of only one of the paper's methods, and a discussion paper.
read: full
source: Chuang, Holian, Pattison and Ramakrishnan, A Comment on Populist Leaders and the Economy, Institute for Replication Discussion Paper 157
year: 2024
url: https://www.econstor.eu/bitstream/10419/302901/1/I4R-DP157.pdf
checked: 2026-12-25
tags: [populism, growth, replication, robustness]
---

## What they did

Four economists re-ran the yearly growth regressions of [Funke, Schularick and Trebesch](funke-schularick-trebesch-populist-leaders.md) from the original files, then
recoded the leaders themselves and changed the sample: more years (1915-2019 instead of 1946-2019), another rule for
Peru in 1990, and leaders who were already in office in 1946.

## What they found

- The published numbers can be reproduced; two of six differ by 0.01.
- With the longer period the five-year effect falls from -0.97 to -0.43 and the 15-year effect from -0.73 to -0.53. Neither
  is statistically clear any more (p-values 0.20 and 0.17).
- With the original period, the other two changes leave effects of -0.6 to -1.2, and most stay clear.

## Limits

The added years contain two world wars and the Depression, which make growth noisy. The authors did not redo the
comparison-country method that the original paper calls its main tool. They themselves conclude that the results largely
hold.

## Effects

| lever | change | outcome | effect | unit | low | high | place | horizon | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| populist head of government | takes office, original sample 1946-2019 | GDP growth | -0.97 | points a year | -1.83 | -0.11 | world | 5 years | range is two standard errors, our calculation |
| populist head of government | takes office, sample 1915-2019 | GDP growth | -0.43 | points a year | -1.09 | 0.23 | world | 5 years | range is two standard errors, our calculation |
| populist head of government | takes office, original sample 1946-2019 | GDP growth | -0.73 | points a year | -1.25 | -0.21 | world | 15 years | range is two standard errors, our calculation |
| populist head of government | takes office, sample 1915-2019 | GDP growth | -0.53 | points a year | -1.31 | 0.25 | world | 15 years | range is two standard errors, our calculation |
