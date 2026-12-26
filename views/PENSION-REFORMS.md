# What single levers and a package would change in German pensions

Written 26 December 2026. **Every number is a difference against today's law (`reform - today`), calculated draw by draw on the same uncertain future (`packages/runner` `pair()`).**
Ranges are 80% intervals (10% to 90% points) shown twice: with uncertain inputs drawn separately, and moving together under common pension pressure (`linked`). These are policy comparisons under the statistics office's middle demographic path (250,000 net migrants a year), not forecasts. Our underlying forecast method failed its own locked test ([result](../replays/de-pensions/results/locked.md)).

- **Raising the retirement age to 69** (+1 month per birth cohort from 1965 to 1988, shifting both regular and long-insured ages) lowers the contribution rate by 0.4 pp in 2040 and 1.1 pp in 2050, lifts the pension level by 1.2 pp in 2050, and cuts federal pension spending by 0.4 pp of gross pay. Because the comparison runs paired on the same demographic draws, the effect range is tight (-1.2 to -0.9 pp in 2050) even when population and work are uncertain.
- **Keeping the 48% floor permanently (§ 291b)** holds the contribution rate nearly flat because the federal budget refunds the floor gap, raising federal money by +1.1 pp of gross pay in 2050 (linked range +0.2 to +2.4 pp) and lifting a standard 45-point net pension by +61 €/month in 2026 prices.
- **Capping the contribution rate at 20% (§ 287 (2))** behaves like a one-sided option: its federal cost is small in favourable draws (0.0 pp) and jumps to +4.2 pp of gross pay in 2050 when adverse shocks move together.
- **Combining the 48% floor with retirement age 69** illustrates why levers do not simply add up: raising the retirement age lifts the formula pension level, shrinking the gap the 48% floor must bridge and cutting the federal bill by 0.39 pp of gross pay relative to the sum of the two levers run alone.

## 2040

Each cell shows `middle (10% to 90%; linked 10% to 90%)`. Worker net is a single childless employee at average pay; pensioner net is a 45-point standard pension retiring that year, both in 2026 euros a month (`packages/money`, 2% inflation).

| Reform | Rate, pp | Level, pp | Federal money, pp of pay | Worker net, €/mo (2026) | Pensioner net, €/mo (2026) | Main driver (rate) |
| --- | --- | --- | --- | --- | --- | --- |
| Keep 48% floor permanently (§ 291b) | 0.0 (0.0 to +0.1; linked 0.0 to 0.0) | +1.7 (+0.9 to +2.2; linked +0.4 to +2.7) | +0.8 (+0.4 to +1.1; linked +0.2 to +1.5) | 0 (-2 to 0; linked 0 to 0) | +52 (+28 to +68; linked +15 to +77) | work |
| Retirement age to 69 (+1 mo/cohort from 1965) | -0.4 (-0.5 to -0.3; linked -0.5 to -0.3) | +0.4 (+0.4 to +0.5; linked +0.4 to +0.6) | -0.2 (-0.2 to -0.2; linked -0.3 to -0.1) | +7 (+5 to +9; linked +5 to +10) | +18 (+15 to +21; linked +16 to +22) | work |
| Cap contribution rate at 20% (§ 287 (2)) | -1.2 (-1.7 to -0.1; linked -2.4 to 0.0) | +0.4 (0.0 to +0.6; linked 0.0 to +0.7) | +1.3 (0.0 to +1.9; linked 0.0 to +2.8) | +20 (+2 to +29; linked 0 to +37) | +24 (+3 to +33; linked 0 to +41) | work |
| Older workers work longer (trend 0.98) | -0.1 (-0.1 to 0.0; linked -0.1 to 0.0) | +0.1 (0.0 to +0.2; linked 0.0 to +0.2) | -0.1 (-0.1 to 0.0; linked -0.1 to 0.0) | +1 (0 to +2; linked 0 to +2) | +3 (0 to +6; linked +1 to +6) | migration |
| 100,000 more net migrants a year | -0.2 (-0.3 to -0.1; linked -0.3 to -0.1) | +0.2 (+0.2 to +0.3; linked +0.1 to +0.3) | -0.1 (-0.2 to -0.1; linked -0.2 to -0.1) | +3 (+2 to +5; linked +2 to +5) | +10 (+7 to +11; linked +8 to +11) | work |
| Combined: 48% floor + retirement age to 69 | -0.4 (-0.5 to -0.3; linked -0.5 to -0.4) | +1.7 (+0.9 to +2.2; linked +0.5 to +2.7) | +0.4 (+0.1 to +0.6; linked -0.1 to +0.9) | +7 (+5 to +9; linked +6 to +10) | +56 (+33 to +74; linked +22 to +82) | work |

## 2050

| Reform | Rate, pp | Level, pp | Federal money, pp of pay | Worker net, €/mo (2026) | Pensioner net, €/mo (2026) | Main driver (rate) |
| --- | --- | --- | --- | --- | --- | --- |
| Keep 48% floor permanently (§ 291b) | 0.0 (-0.1 to +0.1; linked -0.1 to 0.0) | +2.1 (+0.9 to +3.0; linked +0.4 to +4.0) | +1.1 (+0.4 to +1.6; linked +0.2 to +2.4) | 0 (-2 to +2; linked 0 to +2) | +61 (+30 to +112; linked +18 to +115) | work |
| Retirement age to 69 (+1 mo/cohort from 1965) | -1.1 (-1.2 to -0.9; linked -1.2 to -0.9) | +1.2 (+1.1 to +1.3; linked +1.1 to +1.3) | -0.4 (-0.5 to -0.3; linked -0.5 to -0.3) | +19 (+17 to +25; linked +17 to +23) | +50 (+41 to +59; linked +43 to +60) | work |
| Cap contribution rate at 20% (§ 287 (2)) | -1.6 (-2.5 to 0.0; linked -3.6 to 0.0) | +0.5 (0.0 to +0.8; linked 0.0 to +1.0) | +1.9 (0.0 to +2.8; linked 0.0 to +4.2) | +27 (0 to +53; linked 0 to +56) | +32 (0 to +51; linked 0 to +58) | work |
| Older workers work longer (trend 0.98) | -0.1 (-0.2 to 0.0; linked -0.2 to -0.1) | +0.2 (+0.1 to +0.3; linked +0.1 to +0.3) | -0.1 (-0.2 to -0.1; linked -0.2 to -0.1) | +2 (0 to +4; linked +2 to +5) | +9 (+3 to +12; linked +7 to +10) | longevity |
| 100,000 more net migrants a year | -0.4 (-0.5 to -0.3; linked -0.5 to -0.2) | +0.5 (+0.4 to +0.6; linked +0.4 to +0.6) | -0.3 (-0.3 to -0.2; linked -0.4 to -0.2) | +8 (+6 to +10; linked +4 to +10) | +22 (+17 to +27; linked +16 to +26) | longevity |
| Combined: 48% floor + retirement age to 69 | -1.1 (-1.2 to -0.9; linked -1.2 to -0.9) | +2.4 (+1.7 to +3.0; linked +1.2 to +4.0) | +0.2 (-0.1 to +0.4; linked -0.2 to +1.0) | +19 (+17 to +25; linked +17 to +23) | +89 (+69 to +124; linked +67 to +124) | work |

## Interaction: 48% floor + retirement age to 69

Deterministic middle case (`interaction = combined - sum of single levers`):

| Year | Metric | Combined | Sum of single levers | Interaction |
| --- | --- | --- | --- | --- |
| 2040 | Contribution rate, pp | -0.40 | -0.40 | 0.00 |
| 2040 | Pension level, pp | +1.55 | +1.99 | -0.44 |
| 2040 | Federal money, pp of pay | +0.34 | +0.57 | -0.23 |
| 2040 | Pensioner net, €/mo (2026) | +52 | +66 | -14 |
| 2050 | Contribution rate, pp | -1.20 | -1.30 | +0.10 |
| 2050 | Pension level, pp | +2.29 | +3.00 | -0.71 |
| 2050 | Federal money, pp of pay | +0.10 | +0.49 | -0.39 |
| 2050 | Pensioner net, €/mo (2026) | +89 | +114 | -25 |

## Limits

- **Migration:** Migrants receive the same age-specific participation and pension accrual as residents, which overstates migration's fiscal gain ([long run](LONG-RUN.md)).
- **Labour supply and tax financing:** Higher federal spending under the 48% floor or 20% cap is shown as a share of gross pay; who pays the taxes to finance it is not modelled here. Workers working past 67 earn extra points (counted in the aggregate system), while the standard pensioner column holds 45 points fixed so pension levels stay comparable.
- **Not yet modelled:** Funded capital pillar, bringing civil servants or the self-employed into the statutory system, and means-tested benefits (`Grundsicherung`).

Calculated by [cases/de/reforms.ts](../cases/de/reforms.ts) and [pension-reforms.ts](pension-reforms.ts) (`node views/pension-reforms.ts`), checked by [pension-reforms.test.ts](pension-reforms.test.ts).
