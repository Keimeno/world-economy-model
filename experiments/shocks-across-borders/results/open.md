# Learning and choosing countries

Written by `open.ts` before any outcome of a locked country was read. Points of growth a year. How it is done: [DETAILS.md](../DETAILS.md).

**Choice by the written rule: version 3: as 2, plus own expected growth.** It is closer than the rival in the choosing countries.

## Every version that was tried

Average distance between forecast and outcome, each shock counting the same.

| Version | Learning countries | the same, each country left out once | Choosing countries | Divided by the rival's | choosing: US downturn 2001-02 | choosing: US downturn 2008-09 | choosing: war, growth 2022-23 | choosing: US tariffs 2025 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rival: same miss for all | 2.580 | 2.615 | 2.608 | 1.000 | 3.995 | 3.088 | 1.939 | 1.407 |
| 1: in proportion to exposure | 2.564 | 2.655 | 2.667 | 1.023 | 4.066 | 3.100 | 2.062 | 1.441 |
| 2: exposure cut at the highest tenth | 2.555 | 2.628 | 2.639 | 1.012 | 4.060 | 3.096 | 1.978 | 1.421 |
| 3: as 2, plus own expected growth | 2.248 | 2.416 | 2.473 | 0.949 | 3.297 | 3.136 | 2.044 | 1.416 |
| 4: as 2, one effect for the three American shocks | 2.573 | 2.630 | 2.667 | 1.023 | 3.998 | 3.123 | 1.978 | 1.568 |

## Effects

Points of growth a year for one more point of exposure (% of GDP, % of energy). In version 4 for one more average exposure.
A minus means: more exposed, worse than
expected. Errors leave out one country, or one region, at a time.

| Version | Shock | Effect | Size | Error | Error, by region | At average exposure | Average; cut |
| --- | --- | --- | --- | --- | --- | --- | --- |
| rival | US downturn 2001-02 | average | 1.069 | 0.708 | 1.751 |  |  |
| rival | US downturn 2008-09 | average | -2.603 | 0.395 | 0.798 |  |  |
| rival | war, growth 2022-23 | average | -0.195 | 0.274 | 0.191 |  |  |
| rival | US tariffs 2025 | average | 0.022 | 0.247 | 0.121 |  |  |
| 1 | US downturn 2001-02 | constant | 2.056 | 0.937 | 1.782 |  |  |
| 1 | US downturn 2001-02 | exposure 1 | -0.125 | 0.099 | 0.126 | -0.99 | 7.90; none |
| 1 | US downturn 2008-09 | constant | -2.400 | 0.512 | 1.174 |  |  |
| 1 | US downturn 2008-09 | exposure 1 | -0.029 | 0.034 | 0.050 | -0.20 | 7.03; none |
| 1 | war, growth 2022-23 | constant | -0.389 | 0.354 | 0.234 |  |  |
| 1 | war, growth 2022-23 | energy from Russia | 0.006 | 0.021 | 0.014 | 0.04 | 7.46; none |
| 1 | war, growth 2022-23 | exports to the three countries | 0.266 | 0.470 | 0.931 | 0.15 | 0.57; none |
| 1 | US tariffs 2025 | constant | 0.075 | 0.280 | 0.156 |  |  |
| 1 | US tariffs 2025 | exposure 1 | -0.243 | 0.318 | 0.203 | -0.05 | 0.22; none |
| 2 | US downturn 2001-02 | constant | 2.345 | 0.916 | 1.787 |  |  |
| 2 | US downturn 2001-02 | exposure 1 | -0.189 | 0.098 | 0.136 | -1.28 | 6.76; 21.46 |
| 2 | US downturn 2008-09 | constant | -2.421 | 0.564 | 1.291 |  |  |
| 2 | US downturn 2008-09 | exposure 1 | -0.031 | 0.053 | 0.070 | -0.18 | 5.95; 19.16 |
| 2 | war, growth 2022-23 | constant | -0.265 | 0.358 | 0.233 |  |  |
| 2 | war, growth 2022-23 | energy from Russia | 0.006 | 0.031 | 0.021 | 0.04 | 6.06; 33.10 |
| 2 | war, growth 2022-23 | exports to the three countries | 0.092 | 0.700 | 0.932 | 0.04 | 0.38; 1.75 |
| 2 | US tariffs 2025 | constant | 0.073 | 0.316 | 0.234 |  |  |
| 2 | US tariffs 2025 | exposure 1 | -0.330 | 0.995 | 0.747 | -0.05 | 0.16; 0.63 |
| 3 | US downturn 2001-02 | constant | 3.256 | 1.332 | 2.010 |  |  |
| 3 | US downturn 2001-02 | exposure 1 | -0.020 | 0.072 | 0.089 | -0.13 | 6.76; 21.46 |
| 3 | US downturn 2001-02 | expected growth | -0.641 | 0.621 | 0.666 |  |  |
| 3 | US downturn 2008-09 | constant | -1.580 | 1.204 | 1.674 |  |  |
| 3 | US downturn 2008-09 | exposure 1 | -0.031 | 0.055 | 0.073 | -0.19 | 5.95; 19.16 |
| 3 | US downturn 2008-09 | expected growth | -0.156 | 0.216 | 0.072 |  |  |
| 3 | war, growth 2022-23 | constant | 1.123 | 0.589 | 0.722 |  |  |
| 3 | war, growth 2022-23 | energy from Russia | 0.001 | 0.032 | 0.025 | 0.01 | 6.06; 33.10 |
| 3 | war, growth 2022-23 | exports to the three countries | 0.191 | 0.704 | 1.027 | 0.07 | 0.38; 1.75 |
| 3 | war, growth 2022-23 | expected growth | -0.338 | 0.119 | 0.124 |  |  |
| 3 | US tariffs 2025 | constant | 0.015 | 0.563 | 0.756 |  |  |
| 3 | US tariffs 2025 | exposure 1 | -0.295 | 0.966 | 0.815 | -0.05 | 0.16; 0.63 |
| 3 | US tariffs 2025 | expected growth | 0.014 | 0.135 | 0.193 |  |  |
| 4 | 2001, 2008, tariffs | average 2001 | 1.516 | 0.718 | 1.659 |  |  |
| 4 | 2001, 2008, tariffs | average 2008 | -2.155 | 0.453 | 0.790 |  |  |
| 4 | 2001, 2008, tariffs | average tariffs | 0.470 | 0.355 | 0.323 |  |  |
| 4 | 2001, 2008, tariffs | exposure (average = 1) | -0.448 | 0.219 | 0.198 |  |  |
| 4 | war, growth 2022-23 | constant | -0.265 | 0.358 | 0.233 |  |  |
| 4 | war, growth 2022-23 | energy from Russia | 0.006 | 0.031 | 0.021 | 0.04 | 6.06; 33.10 |
| 4 | war, growth 2022-23 | exports to the three countries | 0.092 | 0.700 | 0.932 | 0.04 | 0.38; 1.75 |

Consumer prices in the war, points of inflation a year (in version 3 the country's own expectation is expected inflation),
all learning countries and those with expected inflation up to 20%:

| Version | Shock | Effect | Size | Error | Error, by region | At average exposure | Average; cut |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | war, consumer prices 2022-23 | constant | 5.768 | 1.154 | 1.776 |  |  |
| 2 | war, consumer prices 2022-23 | energy from Russia | 0.060 | 0.092 | 0.175 | 0.38 | 6.39; 34.70 |
| 2 | war, consumer prices 2022-23 | exports to the three countries | 1.782 | 1.852 | 1.906 | 0.72 | 0.40; 1.86 |
| 3 | war, consumer prices 2022-23 | constant | 0.791 | 2.317 | 1.800 |  |  |
| 3 | war, consumer prices 2022-23 | energy from Russia | 0.151 | 0.106 | 0.157 | 0.96 | 6.39; 34.70 |
| 3 | war, consumer prices 2022-23 | exports to the three countries | 1.001 | 1.787 | 0.792 | 0.40 | 0.40; 1.86 |
| 3 | war, consumer prices 2022-23 | expected inflation | 1.121 | 0.532 | 0.334 |  |  |
| 2 | war, consumer prices 2022-23, up to 20% | constant | 5.585 | 1.154 | 1.973 |  |  |
| 2 | war, consumer prices 2022-23, up to 20% | energy from Russia | 0.062 | 0.089 | 0.169 | 0.41 | 6.56; 35.50 |
| 2 | war, consumer prices 2022-23, up to 20% | exports to the three countries | 1.821 | 1.784 | 1.659 | 0.76 | 0.42; 1.91 |
| 3 | war, consumer prices 2022-23, up to 20% | constant | 0.029 | 2.833 | 2.578 |  |  |
| 3 | war, consumer prices 2022-23, up to 20% | energy from Russia | 0.162 | 0.110 | 0.164 | 1.06 | 6.56; 35.50 |
| 3 | war, consumer prices 2022-23, up to 20% | exports to the three countries | 0.609 | 1.759 | 1.577 | 0.25 | 0.42; 1.91 |
| 3 | war, consumer prices 2022-23, up to 20% | expected inflation | 1.362 | 0.731 | 0.649 |  |  |

## What luck and a real effect would do

The whole procedure on 300 made-up worlds each: the real misses of the open countries dealt out at random, the real exposures,
and an effect of known size planted.

| Planted: growth lost at average exposure | Passes | Closer than the rival at all |
| --- | --- | --- |
| 0.00 | 3% | 24% |
| 0.25 | 14% | 46% |
| 0.50 | 42% | 81% |
| 1.00 | 79% | 99% |
| 2.00 | 98% | 100% |

## Rehearsal: the choosing countries scored as if they were locked

This flatters the chosen version, because it was chosen here. By the letter it would read: **closer, but within chance**.

Version 3: as 2, plus own expected growth, learned on the learning countries, scored on 153 cases of choosing countries. All distances are points of growth a year.

|  | Chosen version | Rival |
| --- | --- | --- |
| Average distance, each shock counting the same | 2.473 | 2.608 |
| Divided by the rival's | 0.949 | 1 |
| Closer than the rival by | 0.134 |  |
| Standard error over shocks and regions | 0.189 |  |
| for comparison: over shocks alone, regions alone, both crossed | 0.189, 0.022, 0.094 |  |
| Outcomes inside the 80% range (has to be 70 to 90%) | 82% | 84% |
| Range score, smaller is better | 13.7 | 14.5 |

### Shown, not counted

**Each shock on its own**

| Shock | Countries | Distance | Rival's distance | Closer by | Standard error over regions | In the range | Width of the range |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US downturn 2001-02 | 37 | 3.30 | 4.00 | 0.70 | 0.13 | 84% | 11.9 |
| US downturn 2008-09 | 38 | 3.14 | 3.09 | -0.05 | 0.07 | 84% | 8.8 |
| war, growth 2022-23 | 39 | 2.04 | 1.94 | -0.10 | 0.08 | 72% | 5.6 |
| US tariffs 2025 | 39 | 1.42 | 1.41 | -0.01 | 0.01 | 87% | 5.5 |

**All versions on the choosing countries.** Only the chosen one counts.

| Version | Distance | Divided by the rival's | Closer than the rival by | Standard error | In the range | Range score | Verdict by the rule |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1: in proportion to exposure | 2.667 | 1.023 | -0.060 | 0.041 | 83% | 15.0 | not closer |
| 2: exposure cut at the highest tenth | 2.639 | 1.012 | -0.031 | 0.034 | 85% | 14.8 | not closer |
| 3: as 2, plus own expected growth | 2.473 | 0.949 | 0.134 | 0.189 | 82% | 13.7 | closer, but within chance |
| 4: as 2, one effect for the three American shocks | 2.667 | 1.023 | -0.059 | 0.035 | 82% | 14.6 | not closer |
| rival: same miss for all | 2.608 | 1.000 | 0.000 | 0.000 | 84% | 14.5 |  |

**The chosen version without any exposure,** only with the country's own expected growth: distance 2.459, closer than the rival by 0.149 (standard error 0.186). With the exposures it is 2.473. So the exposures make the forecast worse by 0.015.

**Learned without Honduras** (its old growth looks wrong at the World Bank): closer by 0.148 (standard error 0.203).

**Without Germany:** closer by 0.152 (standard error 0.197).

**The effect of earlier shocks used for a later one.** The effect is in points of growth a year for a country of average exposure.

| Later shock | Learned from | Effect | Distance, average miss known: with exposure | without | Real forecast: with exposure | only the average of earlier misses | the old forecast unchanged |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US downturn 2008-09 | 2001 | -1.28 | 3.43 | 3.09 | 4.53 | 4.64 | 3.83 |
| US tariffs 2025 | 2001 and 2008 | -0.73 | 1.72 | 1.41 | 1.79 | 1.47 | 1.40 |

**Consumer prices in the war** (version 3), points of inflation a year

| Countries | Cases | Distance | Rival's distance | Closer by | Standard error over regions | In the range |
| --- | --- | --- | --- | --- | --- | --- |
| all | 36 | 3.76 | 4.27 | 0.50 | 0.30 | 89% |
| expected inflation up to 20% | 36 | 4.06 | 4.19 | 0.12 | 0.39 | 92% |
