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

N per file (mutants generated) is NOT measured here: it needs a Stryker run, and the ticket rule is no new Stryker or build runs without pm-ants. Control for "N>0" when it is run: a file with known survivors from the earlier record (load.ts, whose survivors are listed in the #24 PR text) must report N>0; a file with N=0 is a configuration error, not a clean bill.

Proposal for pm-ants to accept or refuse: (a) run the existing config once with `reports/mutation.json` kept and read N per file from it (zero new code); (b) leave `tools/check-excerpts.mjs` out of Stryker: its only oracle is `cargo`, so a mutant would cost minutes and mostly Timeout; instead give it a small unit test of `addCommands` (the pure function it exports) and mutate that file once that test exists. Not started; owner decision.
