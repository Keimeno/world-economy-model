# Timeline of decisions and events

What was decided, when, by how much, and what people expected. It delivers the cases for replays: put the engine back to that day and compare.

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
Events of other countries: US tariffs after 9 April 2025 (country rates suspended, new rates, end on 20 February 2026) and the later step of the third China list, loans to Ireland, Portugal, Spain and Cyprus, sanctions
against Russia, EU emissions trading before 2018 beyond its start, a possible later start of the EU market for heating and road fuel. Where later decisions are missing, the entry says `followed_until` and the lookup gives no
value after that day. The forecasts of the shocks compare two editions of the same forecast, so other news of those months is in the difference, too.

## The world: what is there

| Layer | Coverage | Made by |
| --- | --- | --- |
| Places | 250 countries, 228 with regions, 51 with districts or counties: 9,141 places | script |
| Figures | 217 countries by year since 1960 (30 measures), districts in 36 European countries, 3,144 US counties, regions of 20 more countries | script ([data](../data/README.md)) |
| Central bank rates | 49 countries since 1946, to the day | script |
| Company tax, highest income tax | 145 countries since 2000 | script |
| Minimum wage | 35 countries | script |
| Armed conflicts | 628 in 120 countries, 1946 to 2025 | script |
| Elections and governments | 37 countries, 1945 to 2023 | script |
| **Events with their own entry** | Germany 133; the EU and the ECB 21; worldwide shocks and decisions of others 19, among them two oil crises, 2008, the pandemic, Ukraine, US tariffs and Iran 2026. **No other country has its own events yet** | agents, with a second reader |

`node tools/timeline.mjs country JP` shows everything there is about a country.

**What the scripts cannot give:** what was decided, why, and what people expected. That needs sources read one by one, as for Germany. Years in the rate lists are when a new rate was first seen, not the day of the decision.
Official data have gaps of their own: Romania 2011 and Portugal 2022 do not match their regions by 6% and 2%, Norway's and Denmark's oil belongs to no region.

## Order

1. **Trial:** ten German events. Done.
2. **All of Germany,** in parallel, with second readers. Done on 25 December 2026, with the gaps above.
3. **The world.** Places, figures, rates and lists: done on 25 December 2026. Events of the EU and worldwide shocks: done on 26 December 2026 (37 entries, 39 mistakes found by second readers, 13 of them serious). Events of single countries: still to come. How: [PARALLEL.md](PARALLEL.md).
