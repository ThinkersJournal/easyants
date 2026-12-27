# Ticket: mutation testing per file for the registry and check-excerpts code (pm-ants row 3, 2026-12-27)

Listed from `git ls-files` at claims-census-2, `src/lib tools`; line counts by `wc -l` (wc total 613 over the 8 files).

| File | Lines | In `stryker.conf.json` `mutate` (`src/lib/*.ts`) | Tests that kill its mutants | State |
|---|---|---|---|---|
| src/lib/card.ts | 162 | yes | card-rules, hub | mutated in earlier runs (record in the #24 PR text) |
| src/lib/registry.ts | 88 | yes | card-rules, hub | same |
| src/lib/load.ts | 87 | yes | hub, card-rules | same; the load.ts:85 "killed" claim was withdrawn |
| src/lib/sources.ts | 101 | yes | hub, card-rules | same |
| src/lib/wire.ts | 25 | yes | wire | same |
| src/lib/ants.ts | 5 | yes | wire | same |
| tools/check-excerpts.mjs | 73 | NO | none (`--self-test` needs cargo, minutes per case) | not mutated |
| tools/break-wire.mjs | 45 | NO | none; it is itself the known-bad tool for wire.spec | not mutated |

## Measured run (2026-12-27, Stryker 10.2.0, baseline commit 15b6e1a8, run in a build slot)

Tool lines, as printed: `got one of 4 build slots after 2032 s`; `Instrumented 6 source file(s) with 770 mutant(s)`; `Initial test run succeeded. Ran 1 tests in 59 seconds`; `Done in 79 minutes and 45 seconds`. Stryker's own summary: `All files | 99.09 | 99.09 | 762 killed | 1 timeout | 7 survived | 0 no cov | 0 errors`. Counts below are read from the same run's `mutation.json` (kept outside the repo), and the sums are checked: 356+85+191+128+10 = 770 = 762+1+7.

| File | N mutants | killed | timeout | survived | unviable (compile errors) | no coverage | score % |
|---|---|---|---|---|---|---|---|
| card.ts | 356 | 351 | 1 | 4 | 0 | 0 | 98.88 |
| load.ts | 85 | 83 | 0 | 2 | 0 | 0 | 97.65 |
| registry.ts | 191 | 191 | 0 | 0 | 0 | 0 | 100.00 |
| sources.ts | 128 | 127 | 0 | 1 | 0 | 0 | 99.22 |
| wire.ts | 10 | 10 | 0 | 0 | 0 | 0 | 100.00 |
| ants.ts | not in the report | | | | | | |

Controls: load.ts (known survivors) reports N=85>0, so the zero rule held for every file except ants.ts. ants.ts is in the `mutate` glob but Stryker reported no mutants for it (its report lists five files, though it says it found 6 files to mutate); the file is an import plus one destructuring line. I did not test why Stryker generated none, so read ants.ts as "no mutants generated", not as "all killed".

Baseline: the run was at 15b6e1a8, which is behind `feat/claims-census-2`; it measures `src/lib` as of that commit, and `git diff 15b6e1a8 origin/feat/claims-census-2 -- src/lib` is empty (read at 8803459d), so the numbers hold for it.

The 7 survivors (card.ts:114, :131 and two more, load.ts:81, :84, sources.ts:24) are listed in the run log. They are not triaged here. `tools/check-excerpts.mjs` and `tools/break-wire.mjs` are not mutated: they are outside the `mutate` glob, and their only oracle is `cargo` (minutes per case), so a number would be invented.

Proposal for pm-ants to accept or refuse: (a) run the existing config once with `reports/mutation.json` kept and read N per file from it (zero new code); (b) leave `tools/check-excerpts.mjs` out of Stryker: its only oracle is `cargo`, so a mutant would cost minutes and mostly Timeout; instead give it a small unit test of `addCommands` (the pure function it exports) and mutate that file once that test exists. Not started; owner decision.
