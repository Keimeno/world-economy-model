# How the rules are carried out

Written on 26 December 2026 before the program ran on a single real outcome. `RULES.md` leaves these points open; here they are settled. No version is added.

1. **A case** is one country in one shock. Its miss is growth that came minus growth expected, in points a year, averaged over the years of the shock. The
   distance of a forecast is the size of the difference between the miss it named and the miss that came.
2. **Average over all shocks.** First the average distance within each shock, then the plain average of the four. So a shock counts the same however many
   countries it has. The number that counts divides it by the rival's.
3. **Learning** is by ordinary least squares on the learning countries alone, also for the locked score. The choosing countries are not added later.
4. **The highest tenth** is the 90% point of the exposure among the learning countries, found with `rangeOf` of `packages/runner`. Larger exposures are set to
   that point, in every part.
5. **Version 3** takes the expected growth of the country itself, averaged over the years of the shock (for 2001 the ten-year average).
6. **Version 4** cuts each exposure first and then divides it by its average. Each shock keeps its own average miss; the effect is one for 2001, 2008 and 2025.
   The war is learned as in version 2.
7. **Ranges.** Every learning country is left out once, everything is learned again without it, and its miss is noted. The 10% and 90% points of these misses,
   shock by shock, are laid around the forecast. The rival gets its range in the same way.
8. **"More than one standard error, over shocks and regions."** For each case: distance of the rival minus distance of the version. Its average is weighted as
   in point 2. The error allows cases to hang together if they share a shock or a region: variance over shocks plus variance over regions minus variance over
   shock and region together. If one of the first two alone is larger, that one is used. With four shocks and seven regions this is a rough figure.
   Regions are the seven of the World Bank (`regions.csv`, read from api.worldbank.org/v2/country on 26 December 2026).
9. **Ranges hold** if 70 to 90% of all locked cases of the four shocks lie inside.
10. **Passed** = 8 and 9 for the one version that was chosen. If it is closer by less than one standard error, that is "closer, but within chance" and not passed.
    If no version beats the rival in the choosing countries, the best one is still taken to the locked countries, because the rules ask for it.
11. **Standard errors of the effects** allow for any spread of the misses and for a country that appears in several shocks (version 4). A second one groups by
    region.
12. **Earlier effect used for later shocks** (shown, not counted): 2001 for 2008; 2001 and 2008 for 2025, all in units of the average exposure as in version 4.
    Once with the average miss of the later shock known, once without, when also the average miss comes from the earlier shocks. For the war there is no
    earlier case.
13. **Consumer prices** (shown, not counted): the chosen version learned on them (version 2 if version 4 is chosen; in version 3 the country's own
    expectation is then expected inflation). Also without countries whose expected
    inflation was above 20%, because a single one of these can decide the average.
14. **Chance.** The whole procedure (learn, choose, score) runs on made-up outcomes: the real misses of learning and choosing countries, dealt out at random
    within each shock over all countries, with the real exposures. How often it passes there is the share of passes by luck. The same with an effect
    planted shows how large an effect has to be to be found.
15. **What is not published.** The IMF's old forecasts are read, not passed on. The misses by country, from which they could be worked out, stay in
    `data/`, which is not in git. The one exception is Germany's miss in `germany.md`, rounded to a tenth.

## Written after the rehearsal on the open countries, before any outcome of a locked country was read

16. **Growth alone.** In the rehearsal the gain of version 3 came from the country's own expected growth, not from the exposure. So its score is also shown with
    the exposures taken out. This is no version, could not be chosen and does not count. It says whether the shock or the old growth does the work.
17. **Honduras.** The World Bank gives it growth of 18.1% a year on average for 1991 to 2000 (read again at api.worldbank.org on 26 December 2026), while its
    GDP deflator hardly rises and its own consumer prices rise by 9 to 34% a year. That looks like a mistake of the bank: growth that still holds
    inflation. The rules say nothing is corrected, so the figure stays. Honduras is a learning country; the score is also shown without it, not counted.
    On the open countries the choice is the same with and without it.
18. **Errors of the effects.** The usual formula was too small for exposures with a long tail (in made-up worlds without any effect 10 of 60 effects lay beyond
    two errors). It was replaced by leaving out one country, or one region, at a time. This was found on made-up data, before real outcomes were read.
