# Trial of the standards

Throwaway versions of the rules in [STANDARDS.md](../../STANDARDS.md), with typical mistakes planted on purpose. They show that the rules can be
checked by a machine. They are not the real packages; those come in step 0 of the [plan](../../PLAN.md).

| File | What it tries | Result on 25 December 2026 |
| --- | --- | --- |
| `money.ts`, `values.ts`, `mistakes.ts` | labels for amounts; run `tsc -p .` | all 7 mistakes are refused by the compiler |
| `obvious.ts` | the same with the obvious way to write "add" | 0 of 4 refused: euros plus dollars gets through |
| `run.ts` | data check, dates, structure of the code, tests on a whole model; run `node run.ts` | 15 of 15 refused |
| `ledger.ts` | figures with two dates, corrections, which runs are affected; run `node ledger.ts` | 6 of 6 refused, 5 of 5 answers right |
| `add_only.sh` | old entries cannot be changed; run `sh add_only.sh` | 5 of 5 refused |
| `store.mjs` | results as a column file or in a database; run `node store.mjs` | 8 against 22 MB and 0.5 against 235 ms per million numbers |
