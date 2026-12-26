# What was forecast for Germany early in 2009

For [replays/downturn-2009](../../../replays/downturn-2009/RULES.md). Record format: [BUILD.md](../../../BUILD.md). Everything was read on 26 December 2026.

| Document | What is taken from it |
| --- | --- |
| `report-2009-01` | yearly economic report of the government, 21 January 2009: 2009 only |
| `institutes-2009-04` | joint forecast of the institutes, 23 April 2009: 2009 and 2010 |
| `spring-2009-04` | spring projection of the government, 29 April 2009: 2009 and 2010 |
| `social-report-2009`, `budget-plan-2009` | later papers of the Bundestag that print parts of the spring projection again; for checking only |
| `bas-contributions-2007` | contributions of 2007, in all and for the unemployed |
| `law-2009-03-02` | the shared rate of health insurance from 1 July 2009 |

- **The spring projection** itself was not found. It was read in the ministry's own monthly paper of June 2009, in the Internet Archive. After the first download the archive refused (status 429) and was not
  asked again. SHA-256 of the file read: `5bba42aaf9bb64a62a3fd8b794ca98c41fcebe7b147d607cb75b8ced731dbe17`. The two Bundestag papers give the same figures where they print them: pay, employees and wages of
  2009, the rise of the unemployed of both years. Pay and employees of 2010 stand in the ministry's paper alone; together they give its own fall of all wages (-1.8%), which the finance ministry printed too
  (monthly report of May 2009, page 43).
- **Day of the joint forecast:** the special issue of the Halle institute says it was finished on 21 April 2009; a report of Wednesday 22 April (ngo-online.de) says it would be presented on Thursday.
- **Unemployed of 2008:** the yearly economic report gives 3.13 million on page 77. The institutes print that number (3,132) for those without work by the international count, and 3,268 for the registered. The
  rise of 250,000 on page 75 is about the registered. No level of the January report is stored.
- **Contributions of 2007** are monthly figures added up before the accounts were closed. The same sheet for 2008 (5,015 of 179,089 million euros) was made in December 2009, after both days, and is not used.
- **`variant`** is `forecast` for everything that a forecast prints, also for its figure of 2008.
- `extract/check.mjs` looks up every figure on the page it names: 39 of 39 were there, with a copy of the ministry's paper at hand; without it 29 of 29. It ignores signs and takes the number
  from anywhere on the page, so on 26 December 2026 a second agent compared all 39 by eye, signs included: all agree (the ministry's paper from the first reader's copy).
