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

## Round 2 (readme2, claims-census-2 dc898257, fresh Sonnet, same prompt, same role)

Re-read of round 1's five edits (name spelling, who checks CI, group choice, `ref` placement, draft file name): the reader no longer asks about name spelling, `ref` placement or the draft file; still asks about "no CI" and group meanings (below). The unpublished-crate `pending` vs `not-ready` entry (round 1 #5) was not edited (no source for a single rule: WebHostAnt and AntSpawn run `not-ready` while unpublished) and was not raised again.

19 entries, by kind, each checked against the text the reader had: 9 already answered in the text (clone/fork l.20, two changes l.19-21, example file l.22-23, name, `not-ready` string, pending, draft skip l.56-58, playwright "once, for npm test", install_snippet is a string); 1 repeat of the ordering (publish first, clause in l.22); 1 partly answered (build before the card merges, l.60-63); **4 true silences ours to fix**: a separate not-ready example block (l.36-39), `repo` is required for a `required` entry (l.48), the preview address (l.85), "push a tag first" before `ref` (l.160); **4 not fixable from a source**: the no-CI case (a policy for each Ant, not the hub's), what each group means (only proposed titles exist), the preview folder is hand-made (a tooling choice), a concrete `required-features` example.

Edits made after round 2: `repo` required (hub.spec.ts "required with a repo"), the address (`http://localhost:4321`, executed 2026-12-25, README-CLAIMS row 21), tag first. Not made: the not-ready block (README l.36 already names the rule; a block is layout), and the four not-fixable entries.

Stop rule: verified fixable 6 -> 4 (not equal, not 0). **Stopped at round 2, not converged; the three edits after round 2 not re-read.**

## Round 3 (readme3 of 876b777d, fresh Sonnet, same prompt and role)

Re-read of round 2's four edits (`repo` required, preview address, tag before `ref`, the not-ready block): none is raised again; the `ref` entry returns in a finer form (the tag must exist before the PR and hold the card and example), counted below.

21 entries, by kind, each checked against the text the reader had: 3 fine by the reader's own word; 7 already answered (preview l.5, GitHub only, groups contiguous, `GITHUB_TOKEN` only lifts the limit at CARD-FORMAT l.213, the file path named, why a plain build follows a preview build, "nothing deploys yet"); 4 repeats of round 2's not-fixable-from-a-source set (the CI snippet and who verifies CI, what "closest" group means, the hand-made preview folder); **4 fixable from a source**: the Node version sits at l.100, after `npm ci` (source `.nvmrc`, package.json `engines`); "publish first, then merge the card" is a clause, not step 0; the `ref` tag must be pushed and hold the card and example (source: files are read at the resolved SHA, hub.spec.ts); CARD-FORMAT "Adding or changing an Ant" puts the hub step first while the README says "in this order"; 3 not from any source in this repository (can an outsider list a non-"Ant" crate, who decides when `ready` is disputed, the CireSnave quote at the top of CARD-FORMAT is background).

Edits made (b44290a5): Node version and "publish the crate, then merge the card" at the top of the steps; the `ref` sentence; CARD-FORMAT step 2 reconciled with the README order. Suite 82 passed.

Stop rule: not met (fixable 4, then 4 different items; verified 0 not reached). **Stopped at round 3, not converged; last 4 edits not re-read by a reader** (pm-ants does not accept the two 4s as equal counts: they are different items). Re-read against the files by this lane at e4e42b46: Node `22.23.4` = `.nvmrc` and `engines.node >=22.23.4`; the `ref` sentence = hub.spec.ts "`ref` is what gets resolved ... files are read at the SHA it resolved to"; the `pending` sentence = hub.spec.ts "a pending Ant that now carries the file is shown from the file, with a warning"; one defect found in my own edit: "Two changes, in this order: publish the crate, then merge the card" read as if publishing were one of the two changes, against "The second is a pull request": reworded to "Two changes, in this order, and your crate must already be published on crates.io before the first". The not-from-a-source entries (outsider listing, disputes, CI snippet, group meanings) are decisions for pm-ants / CireSnave.
