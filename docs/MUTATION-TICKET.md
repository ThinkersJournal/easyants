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

Controls: load.ts (known survivors) reports N=85>0, so the zero rule held for every file except ants.ts. ants.ts is in the `mutate` glob but Stryker reported no mutants for it (its report lists five files, though it says it found 6 files to mutate); the file is two imports plus one destructuring line (read in full, below). I did not test why Stryker generated none, so read ants.ts as "no mutants generated", not as "all killed".

Baseline: the run was at 15b6e1a8, which is behind `feat/claims-census-2`; it measures `src/lib` as of that commit, and `git diff 15b6e1a8 origin/feat/claims-census-2 -- src/lib` is empty (read at 8803459d), so the numbers hold for it.

Timeout (counts as detected only if the baseline never hangs): in-slot baseline 59.158 s (Stryker's dry run, same slot, "Ran 1 tests in 59 seconds"); limit = timeoutMS 600000 + 1.5 x 59.158 s = 688.7 s; the one timeout (card.ts:141, `i++` to `i--` in the flag loop) ran 689.2 s, i.e. it hit the limit, 11.6 x the baseline. Reading the code: the mutated `i--` sits where a flag that takes a value skips it, and the loop's own `i++` then returns to the same index, so the loop never ends. That is a hang by construction, not a slow test; it is a reasoned reading, I did not re-run that mutant alone. Three in-slot baselines (same worktree, same command `node tools/stryker-test.mjs`, all exit 0): 59.158 s (Stryker's dry run), 118.655 s and 21.535 s (two runs in one later slot, 2026-12-27T19:00:47Z and 19:01:09Z). The slowest is 118.7 s, so the 688.7 s limit is 5.8 x the slowest baseline and 32 x the fastest; no baseline hung, and the spread (5.5 x between the cold and the warm run) is the largest slowdown seen, well under the limit. The timeout is therefore counted as detected: 762 killed + 1 timeout + 7 survived, the timeout detected by a hang by construction (reasoned; that mutant not re-run alone).

Survivors (7 of 770; run at 15b6e1a8, same `src/lib` at the branch head):

| # | file:line | mutation | verdict |
|---|---|---|---|
| 1 | card.ts:52 | `.split('\n')[0]` to `.split("")[0]` (error shows the first character, not the first line) | NOT equivalent: killed now by a new assertion in `card-rules.spec.ts` (`not valid TOML (.{2,})` for a card; the registry already had it). Checked by hand: mutant applied, test red; reverted, green |
| 2 | card.ts:76 | `snippet !== undefined` to `true` | equivalent, reasoned, not proven: for undefined the regex tests the string "undefined", which has no newline |
| 3 | card.ts:114 | `lines !== undefined` to `true` | equivalent, reasoned, not proven: with no `lines`, `picked` is `all`, so `picked.length < all.length` is already false |
| 4 | card.ts:131 | `(snippet ?? '')` to `(snippet ?? "Stryker was here!")` | equivalent, reasoned, not proven: the text splits to one command whose first word is not `cargo`, so `continue`, the same as for an empty one |
| 5 | load.ts:81 | `r.ok ? [r.card] : []` else-branch to `["Stryker was here"]` | equivalent, reasoned, not proven: the line above throws if any result is not ok, so the else-branch is unreachable |
| 6 | load.ts:84 | `[a.slug, i]` to `[]` | equivalent, reasoned, not proven: the rank lookup then gives NaN, the comparator treats it as 0, and a stable sort keeps the input order, which is already registry order (`Promise.all` keeps order) |
| 7 | sources.ts:24 | `let last = ''` to a non-empty string | equivalent, reasoned, not proven: each of the two attempts sets `last` before the throw can read it |

ants.ts: read in full (two imports and one `export const { cards, warnings } = await loadFromEnvironment(...)`); it has no operator, condition, literal or block for Stryker to change, which fits 0 mutants. Not tested beyond that reading.

`tools/check-excerpts.mjs` and `tools/break-wire.mjs` are not mutated: they are outside the `mutate` glob, and their only oracle is `cargo` (minutes per case, and `--self-test` needs it), so a number would be invented.

Proposal for pm-ants to accept or refuse: (a) run the existing config once with `reports/mutation.json` kept and read N per file from it (zero new code); (b) leave `tools/check-excerpts.mjs` out of Stryker: its only oracle is `cargo`, so a mutant would cost minutes and mostly Timeout; instead give it a small unit test of `addCommands` (the pure function it exports) and mutate that file once that test exists. Not started; owner decision.

## `addCommands` (2026-12-28, pm-ants yes)

Stryker 10.3.0 on `tools/check-excerpts.mjs:21-27` only (the pure function), command `npx playwright test --config playwright.unit.config.ts excerpts`: 17 mutants, 17 killed, 0 survived. The rest of the file is not mutated (its oracle is `cargo`). The script part now runs only when the file is run directly, so the test can import it without starting `cargo`.
