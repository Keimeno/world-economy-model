---
id: nasa-grades-its-simulations
title: NASA grades every important simulation on eleven separate points and warns against adding them up
topic: other-fields
questions: [build, accuracy]
level: [world]
places: [US]
kind: method
result: The 2024 standard grades five points of how a model was built and six of how it was used, for example from 0 to 4, and every result must come with best estimate, uncertainty, grades, caveats and risks.
meaning: Attach a short grade sheet to every answer of our engine (origin of data, code checks, backtest, uncertainty, sensitivity, fit for this question, outside review) and never hide a weak point in one overall score.
trust: A
trust_why: Official NASA technical standard in its third version; it sets rules and offers no figures on accidents avoided.
read: part
source: NASA, NASA-STD-7009B Standard for models and simulations
year: 2024
url: https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf
checked: 2026-12-25
tags: [verification, validation, credibility, standards, digital-twin, safety]
---

## What they did

The standard says what must be recorded and shown before the result of a simulation may support an important decision.

## What they found

- **How it was built:** origin of the data, verification (is the code right), validation (does it match reality), outside
  review, orderly development.
- **How it was used:** is this use within the limits it was made for, origin of the inputs, uncertainty, sensitivity,
  review, orderly work.
- For the match with reality 0 means no evidence, 1 a sound idea only, 2 some important results match on a similar
  system, 3 all important results over much of the range, 4 all results over the whole range in real use.
- The standard sets no minimum. It demands that the grades are known and shown to the person who decides.
- Each model needs a list of permitted uses. A new question is first checked against that list.

## Limits

Rules, not proof of effect. By this scale a new economic model starts at 1.

Related: "digital twins" are models fed all the time by data from the real thing, which they in turn help to steer. The US
[National Academies](https://nap.nationalacademies.org/resource/26894/briefing-slides-digital-twins.pdf) (2023) found that
publicity runs ahead of proven success and that checking must never stop. An economy model that nobody steers by is not a
digital twin, so we should not call it one.

## Numbers

| measure | value | unit | low | high | place | period | note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| points graded | 11 | points |  |  | US | 2024 | 5 for building, 6 for use |
| grades per point | 5 | levels | 0 | 4 | US | 2024 | example scale in the standard |
