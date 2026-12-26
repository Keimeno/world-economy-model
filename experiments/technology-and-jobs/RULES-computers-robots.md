# Additions, 26 December 2026, after the data was collected and before any result

For the waves "computers" and "robots" of [RULES.md](RULES.md). Nothing in RULES.md changes. None of these choices used an outcome. Sources:
[SOURCES-computers-robots.md](SOURCES-computers-robots.md).

## Both waves

1. **A case is ten years long.** Use rises in the first five years, jobs are counted over the next five. The "five years before" of the rival are therefore
   the same years in which use rises.
2. **Cases do not overlap in what they forecast.** The first starts in the first year of the wave, the next five years later, as long as ten years fit.
3. **Richer half:** output per person at purchasing power in the first year of the wave (World Bank). The halves are formed over all countries of the wave.
4. **Codes for the draw** are those of three letters (DEU, USA). The names are `computers` and `robots`, as fixed.

## Computers

5. **Countries: 18.** All that EU KLEMS (November 2009) gives with computers by industry.
   - learn (9): AUT BEL DEU DNK FIN FRA HUN JPN USA
   - choose (5): AUS CZE ESP IRL SVN
   - locked (4): GBR ITA NLD SWE
6. **Years: one case per country and industry.** Rise 1995 to 2000, jobs 2000 to 2005. The years 2006 and 2007 are not used: a second case from 2000 would
   need 2010.
7. **Industries: 30,** the finest that do not overlap. Private households have no figures on computers and are left out. All 540 cases are complete.
8. **Use** is the yearly service of computers, software and communication equipment per hour worked, at prices of 1995, turned into dollars of the same
   purchasing power of 1995. The rise is the difference in dollars per hour (`rise`), because the rules ask for use per hour, not for its growth. The growth
   in logs is in the table too, for description only.
9. **Industries that trade across borders** (version 2): farming, mining and the 13 factory industries. IT cannot be one of them: this edition has it only
   inside "business services" (K71_K74), which counts as "all others".
10. **Pay per hour** (second outcome): pay of employees divided by their hours, in own currency, not corrected for prices.
11. **Error:** all cases share the same years, so there is no error over years. The standard error is worked out over countries instead. With four locked
    countries it will be wide, and the result has to say so.

## Robots

12. **Countries: 111.** All with trade reports, people at work and output per person for at least one case. No list was chosen by hand.
    - learn (56): ALB AUT BGD BGR BHS BIH BRA BWA CAN CHE CHL COL CYP CZE DZA ECU ESP ETH GEO GRC GTM HKG HRV HUN IND ITA JPN KHM KOR LTU MAC MAR MDA MEX MNE
      MNG NAM NIC PAK PAN PER PRT ROU SEN SLB SRB SVK SVN TUR UKR USA VEN VNM WSM YEM ZAF
    - choose (28): AGO ARM AUS BOL BTN DEU EST FIN FJI FRA KAZ KGZ LUX LVA MDG MYS NLD POL PSE RUS SGP SLV SWE TGO THA TTO ZMB ZWE
    - locked (27): ARG AZE BEL BRB CRI DNK DOM GBR GHA HND IDN IRL ISL ISR JAM LKA MKD MLT MUS NOR NZL PHL PRY QAT TUN TZA URY
13. **Years: up to three cases per country.** Jobs from 2001 to 2006 (57 countries), 2006 to 2011 (95) and 2011 to 2016 (105). The years 2017 to 2019 are not
    used, a fourth case would need 2021.
14. **Use** is robots bought less robots sold abroad in the five years after the start, in dollars of the year, per 1,000 factory workers of the first year of
    the case. All five years have to be reported in a customs list that has the code. A year that was reported without a line for robots counts as zero.
15. **Countries that make robots themselves cannot be measured this way.** In 37 of the 257 cases a country sells more than it buys (Japan, Sweden, Germany,
    Austria, Finland and others), so its "use" would be negative. **Rule: a case with a negative rise is not in the test** (column `sells_more_than_it_buys`).
    It leaves 113 cases to learn, 47 to choose and 60 locked. The result is also shown with these cases. Countries that make some robots but buy more are too
    low as well, and that cannot be mended.
16. **People at work** are the ILO's yearly estimates, one source for all countries. They start in 1991, not 1990. A case counts only if the country reported
    a survey of factory workers within two years of each of its three years. This leaves out China, whose surveys are too few. Taiwan is not in the trade
    figures.
17. **OECD national accounts** would be better for rich countries, but the service refused the script. So there is **no pay per hour** for robots.
18. **Two outcomes, each scored on its own:** factory workers (first) and all jobs (second). "All other industries in the same country" are all jobs less
    factory workers; for all jobs this part falls away.
19. **Version 2 is the same as version 1 here,** since factories trade across borders and no other industry is measured. It is shown as "not applicable", not
    as a second try.
20. **Error:** over the three periods, as the rules for all experiments ask. Three is few, so the error over countries is shown next to it.

## Seen before the draw

While the ILO's service was being tried out, factory workers and all jobs of Germany for 1995 and 1996 were on the screen (and all jobs by large sector for
1995). Germany is a choosing country for robots and a learning country for computers, so no locked figure was seen.
