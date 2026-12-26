# Timeline of decisions and events

What was decided, when, by how much, and what people expected. It delivers the cases for replays: put the calculator back to that day and compare.

| Where | What | Made by |
| --- | --- | --- |
| [HOW-TO-ADD.md](HOW-TO-ADD.md) | the format | |
| `events/<country>/` | one file per decision or shock | read from sources, checked |
| `rates/<country>-<area>.csv` | legal rates over time that need no story | imported lists |
| `places/<country>.csv` | countries, states, districts, with old and new borders | script |
| `levers.csv` | everything a decision can change, with unit and limits | by hand |
| [built/TIMELINE.md](built/TIMELINE.md) | all events by year; next to it tables for code | `node tools/timeline.mjs build` |
| [../data](../data/README.md) | population, births, jobs and other figures | fetched by script |

```bash
node tools/timeline.mjs question DE-2024-12-income-tax-relief 2026 > /tmp/q.json && node views/what-if.ts /tmp/q.json 1   # 1: print only
```

```bash
node tools/timeline.mjs value unemployment_contribution_rate DE 2007-02-01 2006-07   # the rate of a day, as known on another day
node tools/timeline.mjs history DE                                                   # all legal rates over time
```

## Germany: what is there

136 events from 1957 to 2026, about 540 dated rates, checked on 25 December 2026.

| Check | Result |
| --- | --- |
| Second reader, who wrote none of the entries | 265 mistakes found and corrected in the first 98 entries, 47 of them serious (27 more entries were checked and corrected, but their mistakes were not counted) |
| Numbers looked up by machine in the source they name | rates: 536 of 538. Entries: 1,184 of 1,267; the rest stands in tables that are pictures, or is our own sum, and was read by eye |
| Twelve rows drawn at random, looked up by a third reader | 12 right |
| Ten elections against the handbook of the Bundestag | all shares, seats and days right |
| Pension values, ceilings and tax thresholds against two other collections | equal wherever they overlap |

**Known gaps.** Series that stop being kept up: payments for new solar and wind power after 2000, cash for asylum seekers after 2016, federal subsidy to health insurance after 2012, child tax allowance 2016 to 2019,
limit of the solidarity surcharge between 1995 and 2020. Events without an entry: Treuhand, federalism reform of
2006, health financing 2010 and 2014, care reforms of 2014 and 2015, stimulus of June 2020 beyond the VAT cut, court rulings on basic payments (2010, 2019), climate law and ruling of 2021, laws of the states apart
from their rates, later steps of the euro rescue and of the EU budget rules. Before 1990 only pensions and rates are covered.
Events of the EU: loans to Ireland, Portugal, Spain and Cyprus, sanctions
against Russia, EU emissions trading before 2018 beyond its start, a possible later start of the EU market for heating and road fuel. Where later decisions are missing, the entry says `followed_until` and the lookup gives no
value after that day. The forecasts of the shocks compare two editions of the same forecast, so other news of those months is in the difference, too.

## United States: what is there

47 events from 1935 to 2026 and 345 dated rates in `rates/US-*.csv`; 40 of the events were written and checked on 26 December 2026.

| Check | Result |
| --- | --- |
| Second reader, who wrote none of the entries | 904 rows compared, 82 mistakes found and corrected in 40 entries, 20 of them serious |
| Contributions for pensions and hospital insurance against the table of the actuaries, 1937 to 2026 | all 151 yearly rates right |
| The same rates as each of nine laws since 1961 had planned them, for every later year | all 821 right; before this check a replay would have missed the steps that earlier laws had planned |
| Twelve rows drawn at random, looked up by a third reader | 12 right |

**Known gaps.** Laws without an entry: pension laws of 1939, 1950, 1956 and 1961 and the one of January 2025 for people with a second pension; Clean Air Act of 1990; tax laws of 1964, 1997, 2003, 2010 and 2013 (their main rates are in
`rates/US-money.csv`); bank rules of 1999 and 2010; help of December 2020; bond purchases of 2020 to 2022; spending limits after 2012; quotas and visas after 1978 and 1990. States: only seven decisions; minimum wages
only for California and San Francisco. Tariffs: rates only for the EU, China, Japan, South Korea, India, Switzerland, Taiwan, Vietnam, Canada and Mexico, nothing on cars, copper, wood, medicines or the second and fourth list of Chinese goods. For some decisions no forecast
from before could be read: Oregon 2019 has none, Kansas 2012 only the cost for the budget. Four papers of the budget office were read in the web archive of a university library, because its own site refuses automated readers.
Amounts that rise with prices, such as the free amount for estates, are only right for the years that have a row.

## China: what is there

57 events from 1978 to 2025 and 455 dated rates in `rates/CN-*.csv`, written and checked on 26 December 2026; 333 cities and prefectures as places.

| Check | Result |
| --- | --- |
| Second reader, who wrote none of the entries | 736 rows compared, 129 mistakes found and corrected, 32 of them serious, above all missing steps of a rate and wrong first days |
| Interest on savings for one year | right at the end of all 35 years from 1990 to 2024 against the World Bank, and on all 38 days in the yearbook of Fujian. That yearbook is also the source of most of these rows |
| Twelve rows drawn at random and two scanned pages, looked up by a third reader | all right |

**Known gaps.** Nothing before 1978: no land reform, no Great Leap, no rules of 1958 on where people may live. Decisions without an entry: price reform of 1988, socialist market economy of 1993, law on joint ventures of 1979, foreign
investment law of 2019, budget law of 2014, limits on the debt of developers of 2020, deposit insurance of 2015, the free trade zone of Shanghai of 2013, village health insurance of 2003, Social Insurance Law of 2010. Rates with holes: down payments
for homes before 2023, minimum wage of Shanghai before 2003 (Beijing since 1994 and Shenzhen since 1992 are complete, but seven early steps of Shenzhen have the year only), minimum wages of all other provinces, exchange rate between 1994 and 2005, tariffs of August 2019 on US goods, low company tax in special
areas after 2012, taxes before 1994. Nine of the 57 entries have no forecast and ten only one: official texts name goals and costs, seldom what would happen without the decision.
Contribution rates are national rules; provinces may differ. Many older decisions were read in copies at Wikisource and compared with the printed gazette only where the entry says so. Newer reports of the IMF, the OECD and the health
commission could not be read by machine.

## The world: what is there

| Layer | Coverage | Made by |
| --- | --- | --- |
| Places | 250 countries, 228 with regions, 52 with districts, counties or cities: 9,475 places | script |
| Figures | 217 countries by year since 1960 (30 measures), districts in 36 European countries, 3,144 US counties, regions of 20 more countries | script ([data](../data/README.md)) |
| Central bank rates | 49 countries since 1946, to the day | script |
| Company tax, highest income tax | 145 countries since 2000 | script |
| Minimum wage | 35 countries | script |
| Armed conflicts | 628 in 120 countries, 1946 to 2025 | script |
| Elections and governments | 37 countries, 1945 to 2023 | script |
| **Events with their own entry** | Germany 133; United States 47, seven of them by states and cities; China 57, seven of them by or with provinces and cities; the EU and the ECB 21; worldwide shocks and decisions of others 12, among them two oil crises, 2008, the pandemic and Ukraine. **No other country has its own events yet** | agents, with a second reader |

`node tools/timeline.mjs country JP` shows everything there is about a country.

**What the scripts cannot give:** what was decided, why, and what people expected. That needs sources read one by one, as for Germany. Years in the rate lists are when a new rate was first seen, not the day of the decision.
Official data have gaps of their own: Romania 2011 and Portugal 2022 do not match their regions by 6% and 2%, Norway's and Denmark's oil belongs to no region.

## Order

1. **Trial:** ten German events. Done.
2. **All of Germany,** in parallel, with second readers. Done on 25 December 2026, with the gaps above.
3. **The world.** Places, figures, rates and lists: done on 25 December 2026. Events of the EU and worldwide shocks: done on 26 December 2026 (37 entries, 39 mistakes found by second readers, 13 of them serious). Events of single countries, largest economies first: United States and China done on 26 December 2026; next Japan, India, United Kingdom, France, Italy, Brazil, Canada. How: [PARALLEL.md](PARALLEL.md).
