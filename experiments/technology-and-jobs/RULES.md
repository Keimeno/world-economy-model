# Technology and jobs: rules, fixed on 26 December 2026 before any data was loaded

Three waves, one question: where a technology is used more, does the number of jobs develop differently from what the trend would say? Each wave is a test of its own.

| Wave | Use | Jobs | Cases |
| --- | --- | --- | --- |
| Computers, 1995 to 2007 | computers, software and communication equipment per hour worked, by country and industry (EU KLEMS, open edition) | people at work, same source | country x industry |
| Robots, 1996 to 2019 | imports of industrial robots (customs code 8479.50) since 1996 per 1,000 factory workers of the first year, less exports (UN Comtrade); the count of the robot federation is not free | people at work in factories, and in all jobs | country |
| AI, 2021 to the newest year | share of firms with ten or more people that use AI, by country and industry (Eurostat) | people at work, by country and industry (Eurostat national accounts) | country x industry |

**Split.** By country, for each wave on its own (names `computers`, `robots`, `ai`). All industries of a country are in the same part.

**What is forecast.** Growth of the number of people at work over five years after a measured rise in use (computers and robots), over the longest time there is (AI). In logs, yearly.

**Rivals.** "No change" (growth of zero) and "the same trend" (growth of the five years before, of the same industry in the same country; for AI 2014 to 2019, so that the pandemic is not in it).

**Expected without the technology:** learned on the learning countries by least squares from the own trend, the average growth of the same industry in the other learning countries over the same years, and the average growth of all other
industries in the same country.

**Versions,** each adds the rise in use over the first half of the period (AI: use in 2021 and its rise until 2023):

1. the same effect in every industry;
2. one effect in industries that trade across borders (farming, mining, factories, IT), one in all others;
3. one effect in the richer half of the countries, one in the poorer half (output per person in the first year);
4. no effect of use at all: only the expectation above.

**Choice:** smallest average miss in the choosing countries, divided by "the same trend". If version 4 is chosen, the result is: **use of the technology does not help to forecast jobs in this wave.** That is an answer too, and it is scored
against both rivals in the same way.

**Shown as well:** the effect with its standard error; pay per hour as a second outcome where the source has it; for AI the jobs of people under 30 and of IT and office professions, if Eurostat prints them by country (description, not a test).
