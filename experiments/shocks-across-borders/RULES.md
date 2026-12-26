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

## Additions, 26 December 2026, after the data was collected and before any result

1. **The list.** 160 countries have a million people or more (World Bank, 2025). In the list are the 156 with exposure, expectation and outcome for at least
   one shock. Out: North Korea, Puerto Rico, South Sudan, Kosovo. Taiwan has no figures at the World Bank. The US, Russia, Ukraine and Belarus are in the list
   and drawn like the others; each is left out only of the shock that began there.
2. **The draw,** made once by `outcomes.ts` with the name `shocks` and two-letter codes: 78 countries learn, 39 choose, 39 are locked (`countries.csv`).
   Germany is among the choosing countries.
3. **Complete cases** (exposure, expectation and every outcome year of the shock). Only these are used:

   | Shock | learn | choose | locked |
   | --- | --- | --- | --- |
   | 2001 and 2002 | 76 | 37 | 34 |
   | 2008 and 2009 | 75 | 38 | 37 |
   | war, growth 2022 and 2023 | 72 | 39 | 36 |
   | war, consumer prices 2022 and 2023 | 70 | 36 | 32 |
   | tariffs 2025 | 74 | 39 | 34 |

4. **Outcomes** are the World Bank's of 16 December 2026 for all years. For 2025 they cover all but seven countries, so nothing had to be filled from Eurostat
   or the IMF. Gaps stay gaps.
5. **Expected growth.** 2008 and 2009: IMF, April 2008. War: April 2021. Tariffs: April 2024. 2001 and 2002: average of 1991 to 2000. A country needs at least
   eight of the ten years; that leaves out Serbia (five) and Palestine (six). Two years are scored together as the average of the two gaps between outcome and
   expectation. The IMF and the World Bank do not always mean the same twelve months (India, Egypt, Pakistan and others); nothing is corrected.
6. **Exports to the US 2000 and 2007** are goods and services, as the rules ask. Goods come from CEPII, because UN Comtrade may not be passed on; services
   from the OECD and WTO, where many small countries' figures are filled in by a model. The year 2000 exists only in an older system of accounts than 2007, so
   the two years are not compared with each other. Where services are missing, the country is left out of that shock.
7. **Energy from Russia 2021.** One rule for all: (a) the International Energy Agency's figure where there is one (43 countries); (b) else the same from
   Eurostat (Albania, Bosnia, Georgia, Kosovo, Moldova, North Macedonia, Serbia); (c) else our own estimate from trade: tonnes of Russian oil, gas and coal
   times their heat, divided by all energy used. Where a country names no origin for more than a quarter of its gas or oil, the trade table fills up at most
   the unnamed part (Bulgaria's oil, Slovakia's and Georgia's gas). Austria names none for its gas, and the trade table has none either; there we take the 83%
   of the Austrian Court of Audit. Estimates of kind (c) also count oil that is only refined or passed on (Togo, Senegal), and they miss gas that a country
   keeps secret.
8. **Exports to Russia, Ukraine and Belarus 2021** are goods only. The war has two exposures. In versions 1 to 4 both enter side by side, each with its own
   effect; the cut at the highest tenth is made for each on its own.
9. **Rise of the US tariff** is the duty collected in August 2025 in % of that month's imports, minus the same for the whole of 2024 (US Census Bureau). It is
   what was really paid. It lies below the tariff by law, because goods already at sea were let in at the old rate and because buyers moved away from the
   goods hit hardest. India's extra tariff began only on 27 August. The tariff by law (CEPII) lies in `data/tariff-law-check.csv` for a remark, not for the
   choice or the score. The US does not list Palestine on its own; it is left out of this shock.
10. **The highest tenth** (version 2) is taken from the learning countries of that shock alone.
11. **Common effect** (version 4) puts together the shocks of 2001, 2008 and 2025. For 2025 the exposure is exports times tariff, in % of GDP, and so has
    another size than exports alone. Before the common line is drawn, each exposure is divided by its average over the learning countries of that shock.
12. **Consumer prices** in the war are scored and shown next to growth. They do not enter the choice over the four shocks, because the rules count four shocks
    and three of them have growth alone.
13. **Seen before the draw.** While the tables were tested, Germany's growth of 2021 to 2025 was on the screen, and a line of an IMF table with garbled growth
    figures for 2025 and later of rich Asian countries, among them Japan. Neither was used. After the draw Japan is locked. No outcome of a locked country was
    printed since.
