# Technology and jobs, wave "ai": additions to the rules

The rules are in [RULES.md](RULES.md) and stay as they are. Where the data come from is in [SOURCES-ai.md](SOURCES-ai.md).

## Additions, 26 December 2026, after the data was collected and before any result

**What there is**

1. **Cases.** 11 industries (sections of the European list NACE 2): C factories, D energy, E water and waste, F building, G trade, H transport, I hotels and
   restaurants, J information and
   communication, L real estate, M professional services, N other business services. A case needs the use of AI in 2021 and 2023 and people at work in 2014,
   2019, 2021 and 2025.
2. **Who takes part.** A country with at least 6 of the 11 cases. That was decided from which cells are filled, not from any figure. 30 countries, 297 cases.
   Drawn with the name `ai` and two-letter codes (Greece is `GR`):

   | Part | Countries | Cases |
   | --- | --- | --- |
   | learn | BE BG CY FR GR HR HU IE IT LT MT NL PL PT RO | 146 |
   | choose | AT DK ES LU LV RS SI SK | 81 |
   | locked | CZ DE EE FI ME NO SE | 70 |

   Left out: Bosnia (1 case), Albania, North Macedonia and Turkey (none).
3. **Years.** Use: 2021, 2023, 2024, 2025, 2026. Eurostat prints none for 2022. People, hours and pay: 2010 to 2025. The newest year is 2025 in all 30
   countries, for 12 of them marked as provisional or partly so.
4. **Files.** `ai-outcomes.csv` holds the learning and choosing countries, `ai-locked-outcomes.csv` the locked ones, with all years, not only those after
   2021. The raw files in `data/ai/` hold all countries: whoever tests must not open them.

**What the rules asked for and the data cannot give**

5. **Farming and mining** are not asked about AI. In version 2 "industries that trade across borders" are therefore only C (factories) and J (IT and
   communication).
6. **Finance (K), public services, health and education** are not in this survey either. They count in "all other industries of the country", but are no cases.
7. **Use in 2026** exists only in the new list of industries (NACE 2.1), jobs only in the old one. The rules need use in 2021 and 2023 alone, so 2026 is not
   used in the test.
8. **The locked part is small:** 7 countries, and all cases share one stretch of time, 2021 to 2025.

**What stands in, and rules that were left open**

9. **Outcome:** (ln people 2025 - ln people 2021) / 4. **Own trend:** (ln people 2019 - ln people 2014) / 5. People are all at work in the industry, employed
   or self-employed.
10. **Use** enters as two numbers, as the rules name them: the share of firms in 2021 and the rise from 2021 to 2023, both in percentage points. In versions 2
    and 3 each group has its own pair.
11. **The same industry elsewhere:** the plain average over the learning countries that have the case. A learning country is left out of its own average.
12. **All other industries of the country:** all people at work less those of the industry, 2021 to 2025. Not the average of single industries, because a few
    sections are empty (D and B in Malta, T in Bulgaria).
13. **Richer and poorer half:** output per person in 2021 at equal purchasing power (World Bank) over all 30 countries, 15 and 15. It is in `ai-countries.csv`.
14. **Errors** are worked out per country (average over its industries), then over countries, because there is only one stretch of time. The result has to say
    that it stands for this one period and no other.
15. **Breaks in the survey.** Eurostat marks a break in the use of AI in 2023 for France and Sweden. The Netherlands have one in 2025, which the test does not
    touch. Poland's jobs have one in 2019, inside its own trend.
    These cases stay in. The result is also shown without France, Sweden and Poland.
16. **Pay per hour** (second outcome): `pay_million_own_currency` / `employee_hours`, growth from 2021 to 2025, without taking out inflation, compared inside
    a country. Bulgaria prints no pay, Malta none for D.
17. **Detail.** 23 finer industries are in the tables (level `detail`). They are not cases, because they are parts of the sections and many cells are empty.

**What a reader has to know**

18. The expectation uses growth over 2021 to 2025 itself (points 11 and 12), as the rules say. It asks whether AI explains what is left, it is not a forecast
    that could have been made in 2021. The rivals do not have this help.
19. 2021 was still a pandemic year. Hotels, restaurants and transport grew back after it, with or without AI.
20. The share of firms says nothing about how much a firm uses AI. Firms with fewer than ten people are not asked, but their people are in the outcome.
21. Professions and young people (`ai-description.csv`) are for description only. Eurostat prints ages under 30 only for the ten large groups of professions,
    and only since 2021, not for programmers or office clerks alone.
