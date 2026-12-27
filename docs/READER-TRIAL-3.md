# Reader trial 3: the README and docs/CARD-FORMAT.md, read by a developer adding a crate (2026-12-27)

Reader: one fresh Sonnet (`model: sonnet`), given only README.md and docs/CARD-FORMAT.md of claims-census-2 54b559fc as one numbered text (225 lines), role "a Rust developer who owns a small published crate and wants it listed". Round 1 of N; no edits made after it, so none to re-read.

## Round 1: 18 entries, by kind, each checked against the same text the reader had

| Kind | Count | Entries |
|---|---|---|
| The text already answers it (reader missed or said so) | 6 | "not-ready" vs 0.x (CARD-FORMAT l.144 answers); range counting inclusive of blanks (l.151); the `tests/hub.spec.ts` path (named at l.63; the reader said "no path"; only the line inside the file is not given); a sample `_index` file (l.82 says one version per line, e.g. `0.1.0`); PowerShell vs bash (fine); `install_snippet` dependencies (l.146-148 is clear) |
| Correct inference, no gap | 2 | GitHub only (l.48 says "any public GitHub owner"); entries contiguous by group (l.53 says so) |
| True silence in the text, ours to fix | 6 | (1) who decides a crate's group, and whether to propose a new one; (2) the spelling rule for `name` (the reader guessed it must end in "Ant"); (3) `ref`: "ask for a `ref` ... in the registry" does not say it goes in your own registry entry in your own PR (l.160); (4) README never says who verifies that CI runs the example (CARD-FORMAT l.134 says the person writing the card does); (5) an unpublished crate: `pending` or `not-ready` is never stated in one place; (6) the one-line way to tell whether your Ant has a ROADMAP draft (l.56-58) |
| Ordering | 1 | "publish first, then merge the card" is in README l.22 as a clause, not as step 0 |
| Not an issue of this text | 3 | "src/ and README are not allowed" (stated as an allowed list, which excludes them); "no CI" case; the preview's `SHA` is a file without an extension (l.74 shows the layout) |

Reader's step list (9 steps) matches the intended path; its predicted first stuck point (step 7, finding the `required` array) is the one entry above the reader itself misread: the file is named, the line is not.

Stop rule: verified fixable gaps 6 (+1 ordering). Round 1, not converged. Next: the README edits for (1)-(6) with one source for each statement, then round 2 by a fresh reader; the edits are re-read in round 2.
