# Questions: "what would change it?"

A question is a data file. It says what changes, from what to what, from when, and where that is written. It holds no code. Every question runs twice on the same draws: today's law, and today's law with the changes.
The answer is the difference, with two ranges.

```bash
node views/what-if.ts questions/de/retirement-age-68.json          # one answer, written to views/what-if/ (with a 1 at the end: printed only)
node views/household.ts '{"adults":1,"pay":2100,"rent":520,"heating":90}' questions/de/programme-2025-spd.json   # one household of your own
node tools/timeline.mjs question DE-2014-05-pension-at-63          # turns an event of the timeline into a question
```

| Folder | What is in it |
| --- | --- |
| `de/` | 20 questions about pension law ([answers](../views/WHAT-IF.md)) and the seven programmes of 2025 as the institute ZEW read them (`programme-2025-*.json`, [answers](../views/HOUSEHOLDS.md)) |
| `programmes/` | the same seven programmes as our own readers read them: [rules](programmes/RULES.md), [form](programmes/FORM.md), readings, and the pension part as questions ([answers](../views/PROGRAMMES.md)) |

## The file

```json
{
  "format": 1,
  "id": "DE-retirement-age-68",
  "question": "What if the regular retirement age rose by one more year, to 68?",
  "made": "2026-12-26",
  "place": "DE",
  "known": "2026-12-25",
  "until": 2060,
  "changes": [
    { "lever": "retirement_age", "place": "DE", "from": 67, "to": 68, "unit": "years", "starts": "2032-01-01", "full from": "2044-01-01", "ends": "", "moves": "", "source": "commission" }
  ],
  "sources": { "commission": { "what": "Commission on old-age security, report, page 10", "published": "2026-06-24", "url": "https://..." } }
}
```

| Field | Meaning |
| --- | --- |
| `format` | version of this format. An older file stays valid as long as its version is known |
| `place` | the country whose calculator answers |
| `known` | the day whose law is the starting point, with the bills that the official report of the time counted. For Germany from 5 December 2024 on. Only the law is of that day: figures and forecasts are the newest |
| `until` | last year of the answer, at most 2070 |
| `changes` | rows with the columns of "Changes" in [timeline/HOW-TO-ADD.md](../timeline/HOW-TO-ADD.md): `lever, place, from, to, unit, starts, full from, ends, moves, source` |
| `sources` | by key: `what` (with page), `published`, `url`. A change may name `assumption: <reason>` instead of a key |

**Values.** A plain number, or `"none"` if there was or will be no such rule. `from` is what would hold without the change. Where a programme is vague, `to` is a reading: `{ "low": 1, "middle": 2, "high": 4, "reason": "..." }`,
with low as the smallest number. Draws go beyond low and high, but never beyond the limits of the lever. A yes or no has no reading.
A person decides readings; until then the answer carries the lowest grade.

**Steps.** Between `starts` and `full from` a number moves in a straight line from year to year; a yes or no holds from `starts`. For ages both days belong to the first and the last birth year concerned, as in the timeline.

## Refused, with the reason

1. unknown or missing fields, an unknown version, two changes with overlapping time on the same lever and place;
2. a lever that is not in `timeline/levers*.csv`, another unit, a value outside its limits, `"none"` for a rule that cannot be missing, `from` equal to `to`;
3. a lever that the calculator of this country cannot move: there is no file for it in `cases/<country>/levers/`. Also a second change of a lever that takes only one, or two levers that set the same thing;
4. days that are no days, `known` outside the days whose law the calculator has, `starts` before `known`, before the first year of the calculation (pensions: 2026) or after `until`, `full from` before `starts`, `ends` before either, a source
   published after `made`;
5. a `from` that is not what the law says for that day: the question rests on a wrong picture of today;
6. values that contradict each other after all changes, such as a lowest rate above the highest, or an earliest age above the regular one. Readings are tried in the middle, all low, all high, and every two at opposite ends;
7. a change without a source.

## What an answer names

Questions about pensions:

- **Contributors:** contribution rate, and euros a month for somebody with average pay (the employee's half).
- **Pensioners:** pension level, the pension after 45 years at average pay in euros a month, how many pensions (in points) are paid.
- **Federal budget:** all payments to the pension insurance, billion euros a year.
- **Typical lives** (born 1965, 1980, 1995 and 2010; average, half, one and a half times average pay, part time with children): when the pension starts, how high it is, what is paid in over life and what comes back.
- For each: today's law, with the change, the difference, its range with uncertain values drawn separately and moving together, and which uncertain value decides. Money in prices of today.

Questions about taxes and benefits (`cases/de/households.ts`): income after tax, contributions and benefits, in euros a year, for every year in which something new holds. The page of a question shows singles and couples
with one earner and without children, at four levels of pay each at which no benefit is due. **Benefits, children, single parents, two earners, low pay and pensioners are worked out too,** but for one household at a time:
`views/household.ts`. What it covers, what it refuses and the exam it did not pass: [households](../views/HOUSEHOLDS.md).
A range only if the question holds readings. A question with both kinds of levers gets both pages.

Both:

- What is **not** counted, and the grade: data, checks, replays, fit for this question.
