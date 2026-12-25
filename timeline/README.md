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
node tools/timeline.mjs question DE-2024-12-income-tax-relief 2026 > /tmp/q.json && node engine/run.mjs /tmp/q.json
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
limit of the solidarity surcharge between 1995 and 2020. Events without an entry: euro rescue 2010 to 2012, interest rate decisions of the ECB, EU emissions trading, Maastricht treaty, Treuhand, federalism reform of
2006, health financing 2010 and 2014, care reforms of 2014 and 2015, stimulus of June 2020 beyond the VAT cut, court rulings on basic payments (2010, 2019), climate law and ruling of 2021, laws of the states apart
from their rates, and the outside shocks themselves (war in Ukraine, pandemic, Fukushima). Before 1990 only pensions and rates are covered.

## Order

1. **Trial:** ten German events. Done.
2. **All of Germany,** in parallel, with second readers. Done on 25 December 2026, with the gaps above.
3. **The world,** once Germany is verified: per country first the place list, then rates, then events. How: [PARALLEL.md](PARALLEL.md).
