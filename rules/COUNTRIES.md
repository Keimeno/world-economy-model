# Adding a country: contract

First Austria, the Netherlands, France, Sweden and Denmark. One agent per country writes, a second one attacks. The question: the same people under the rules of other countries.

**Done for a country when** the gross pension of an average earner with a full career is within 2 points of the OECD's figure (`data/facts/oecd-pensions/`, with its assumptions), for reasons that can be named; the
country's own official examples are met; and no block and no package had to learn the name of the country.

| File | What it holds |
| --- | --- |
| `rules/<cc>/pension/law.json` | every number of the law as dated data: `what, from, to, value, unit, moves, paragraph, source, page, note`. `moves` says how it goes on: with prices, with pay, by decision, not at all |
| `rules/<cc>/pension/*.ts` | the law as pure functions in the country's own terms, translated once in a comment. May import only its own country, `packages/money` and `packages/lives` |
| `rules/<cc>/pension/examples.json`, `*.test.ts` | official worked examples (the pension office, the ministry), with document and page, met to the last unit the office prints |
| `cases/<cc>/country.ts` | exports `country: Country` (type in `packages/lives`), and nothing else needs to know how the law works inside |
| `cases/<cc>/country.test.ts` | the OECD test, and impossible lives refused |
| `cases/<cc>/README.md` | the system in ten plain sentences; what is left out; the OECD's figure next to ours for half, one and two times average pay, with the reason for every gap above one point |

- Law as of 25 December 2026, with changes already passed for later years. What a law leaves to a yearly decision goes on as `moves` says.
- Included: all compulsory schemes, and schemes by collective agreement that nearly every employee is in (Netherlands, Sweden, Denmark, France). Say which, and with which contribution rate. Voluntary savings are left out.
- Amounts are in the country's own currency and in money of the year. Nothing is converted inside a country.
- No amounts in code, no country name outside its own folders. Lines up to 160 characters.
- Numbers come from the law or the office's own publication, opened, with page. The OECD's description may help to find them; it is not the source of a number of the law, unless marked so.
- Meet the OECD's figure for the right reasons. If the law as written gives another result, leave the gap and explain it. Never bend a number to close it.
