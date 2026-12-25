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

## Order

1. **Trial:** ten German events, all German places, one district table. Done on 25 December 2026, to be reviewed.
2. **All of Germany,** in parallel: one agent per area and period, each writes only new files in `events/DE/`, checks them alone and reports the levers it needs. A second agent, who
   did not write the entry, compares every number with its source before the status becomes `checked`.
3. **The world,** once Germany is verified: per country first the place list, then rates, then events.
