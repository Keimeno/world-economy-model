# Shocks across borders: rules, fixed on 26 December 2026 before any data was loaded

**Question.** When something breaks in one place, can we say beforehand who is hit how hard?

| Shock | Years scored | Exposure, measured the year before |
| --- | --- | --- |
| US downturn after the financial crisis | 2008 and 2009 together | exports of goods and services to the US, % of GDP |
| US downturn of 2001 | 2001 and 2002 together | the same |
| War in Ukraine | 2022 and 2023 together | (a) oil, gas and coal from Russia, % of all energy used; (b) exports to Russia, Ukraine and Belarus, % of GDP |
| US tariffs | 2025 | goods exports to the US, % of GDP, times the rise of the average tariff on that country's goods until August 2025 |

**Outcome.** Growth of real GDP in these years minus what was expected before the shock. Expected is the last April edition of the IMF's outlook before it where an old edition is at hand (2008 to 2025, see `backtests/imf-forecasts/`), else the
country's average growth of the ten years before. For the war also consumer prices, in the same way.

**Countries.** All with the figures, except the one where the shock began (US; Russia, Ukraine and Belarus) and those with fewer than one million people. Split by country (name `shocks`), the same split for all shocks.

**Rival.** "The same miss for all countries": every country misses its forecast by the average of the learning countries.

**Versions,** learned on the learning countries, one line per shock:

1. the average miss plus an effect in proportion to the exposure;
2. the same with the exposure cut off at the highest tenth, because ports and tax havens have huge figures;
3. as 2, plus the country's own growth expected before the shock (fast growers fall further);
4. as 2, but with one common effect for the three American shocks, learned together.

**Choice:** smallest average miss in the choosing countries over all four shocks, each shock counting the same. **Passed** if it is closer than the rival on the locked countries over all shocks together by more than one standard error (over shocks and
regions), and ranges hold.

**Shown as well, not counted:** each shock on its own; the effect learned on earlier shocks used for the later ones, which is what a real forecast would have to do; Germany.
