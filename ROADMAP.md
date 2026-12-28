# Roadmap

1. Scaffold: Astro static site (zero JavaScript, strict CSP, accessibility test), CI and protection from the first PR.
   DONE in the first PR except protection: CI jobs exist (Linux and Windows); the PM turns on branch protection requiring them once they have run on `main`.
2. Card data pulled from each Ant's own repository (CireSnave 2026-10-28): format, fetch, validation, fixtures, daily rebuild.
   DONE in the first PR (`docs/CARD-FORMAT.md`, `src/lib/`, `.github/workflows/live-build.yml`). Every Ant is `pending` until it adds `easyants-card.toml`.
3. Ants add their card files: configurant and persistant first (PM asks them once the format merges); then flip each registry entry to `required`.
   PARTLY DONE (2026-11-19): HTTPAnt, ConfigurAnt, PersistAnt and CapAnt carry `easyants-card.toml` and are `required` (live build passes, 17 Ants). UPDATE 2026-12-15: SecretAnt, WebHostAnt, ReleaseAnt, SemanticAnt and AntSpawn (not-ready card) are `required`; SageAnt followed on 2026-12-16; ML-ConvertAnt on 2026-12-28. UPDATE 2026-12-28: RedactAnt and AuditAnt are public and published (`redactant` 0.1.25, `auditant` 0.7.1) with no card yet (RedactAnt draft in `docs/card-drafts/`; the AuditAnt lane is writing its own card). SortAnt, MCPAnt and SurfaceAnt still carry no card. SemanticAnt's card example needs `packs/`, which its published crates do not ship (the Ant's to fix). Still held: WebServant (PM ruling B: no flip until G4 has a real domain run); the rest have no public repository yet.
4. Point easyants.dev at the site (Cloudflare), staged per-Ant vanity domains redirect here; add the deploy step after the live build. Not started; the PM and CireSnave run any Cloudflare step.

5. List the public Ant repositories that are not in the registry (pm-ants TASK 2026-12-23). Read at each repository's
   `main` and on crates.io on 2026-12-23 (control: `serde` 1.0.230). "Draft" means `docs/card-drafts/<slug>.toml`.

| Ant | `main` | crates.io max version | Purpose, from its README | State |
|---|---|---|---|---|
| SortAnt (`sortant`) | 1d08ae9 (0.2.17, merged) | `sortant` 0.2.14 (published) | rank fusion of ranked or scored lists | draft, ready |
| ML-ConvertAnt (`ml-convertant`) | 76ed425 (0.2.2, merged) | `ml-convertant` 0.1.31 (published) | model data conversions with measured error | draft, ready |
| MCPAnt (`mcpant`) | b89eeef (0.2.2, merged) | `mcpant` 0.2.0 (published) | host layer over `rmcp` for MCP servers | draft, ready |
| SurfaceAnt (`surfaceant`) | c083891 (0.3.4, merged) | `surfaceant-client` 0.3.2 (published; `surfaceant` is a 0.0.0 placeholder) | reach a local program without opening a port | draft, ready |
| AnalysAnt (`analysant`) | 1678d9f (0.4.6, merged) | `analysant` 0.3.4 (published) | text analysis of plans, specs and code | draft, not-ready (README: experimental beyond a narrow job) |
| AlarmAnt (`AlarmAnt`) | e6bb106 | `alarmant` 0.5.4 | emergency alert with escalation | draft, not-ready (README: not yet run live end to end) |
| EpistemologicAnt (`epistemologicant`) | 5d8b1a1 (0.0.20, merged) | `epistemologicant` 0.0.8 (published) | tool libraries for epistemology | draft, not-ready (README: early). Its README says eight crates exist; there are nine, and `-revision` is not on crates.io |
| EditAnt (`editant`) | 14ae0df | `editant` 0.0.0 (placeholder) | section-addressed editing of Markdown | no card: unreleased |
| OntologicAnt (`ontologicant`) | 33c88f1 (#16 merged; v0.1.1 tag has the same tree) | all 8 crates at 0.1.1 on crates.io (checked 2026-12-25) | tool libraries for ontology | draft now `ready` (pm-ants TASK 27c): `crates/ontologicant-kinds/examples/quickstart.rs` lines 14-23, snippet `cargo add ontologicant-kinds ontologicant-graph`. Lines 14-23 start after the entities are made (tabby, cat, animal), so the shown lines name them without defining them: reads thin on its own, the ant lane may prefer a wider range with a shorter file. Whole-file compile against the published crates NOT run by this lane (queue); the Ant's own CI builds the example |
| SemanticAnt (`semanticant`) | 2a14c6d (0.1.9, merged) | `semanticant-value`, `-pack`, `-core` 0.1.2 (published; `semanticant` is 0.0.0) | semantics tools with a reason on every result | card committed by the lane, `ready`, registry `required` |

Versions read 2026-12-24 from each repository's `origin/main` `Cargo.toml` (merged) and crates.io (published; control `serde` 1.0.230). A card promises only the published version.

What each of the three needs before its card can say `ready` (read 2026-12-23; not built or run here). Each can commit its
`not-ready` draft today. Every one also lacks `easyants-card.toml`. A `ready` card needs an example (at most 10 shown
lines) under `examples/` or `tests/`, at the root or in `crates/<name>/`, that its CI compiles.

| Ant (`main`) | Missing for `ready` |
|---|---|
| AnalysAnt (dc7aa17) | Answered by the lane 2026-12-24 (via pm-ants). (1) Publish is the PM's (main 0.4.5, crates.io 0.3.4); no card says 0.4.5 before crates.io does. (2) Ruling: nothing is ready to promise as accurate; round 5 of the narrow check found 0 findings on 3 public projects, so precision and recall are unmeasured (GATE-B-REPORT run 5). Measured and ready: the deterministic claim model, the ledger file format (conformance kit), the findings CLI, byte-identical runs, Gate A reproducing the reference lists. Card sentence: "Reads a git tree and lists unticked plan boxes that name a file or symbol the tree no longer has; deterministic and read-only; no accuracy is claimed." The retired contradiction lens with no off switch is a gap row the lane adds in its next PR. (3) Example: the trial is done. A cold reader ran `ledger_writer.rs` (exit 0, 6 lines as its header says) and judged it a good first use for a ledger-writer author but not for the narrow check; the card's try-it line is the README "Install and try it" block (`analysant findings . --plan ...`), with no example excerpt. The reader also guessed at ledger and claim, output location, revision numbers, which mode is the real path, the `canonical.jsonl` location and the git-checkout need; the lane fixes the example header and README in its next PR and repeats the cold read. Quote neither until that lands. Open: the card stays not-ready until the publish and the repeat read. |
| AlarmAnt (e6bb106) | (1) A live run end to end: its README says nothing has run against a real Firebase project or phone; ROADMAP rows A2 (sender) and A8 (CI, signing) are open. (2) Publish: `main` is 0.5.9, crates.io 0.5.4. (3) Stale text: the README says crates.io has only 0.0.0; the Cargo `description` says the Android app and senders are not built. (4) A developer quickstart and root example (none today; the root is a package, so `examples/hello.rs` is compiled by its `--all-targets` CI). (5) A decision whether a failed daily self-test that is only logged is acceptable for `ready`. |
| EpistemologicAnt (f70b92a) | Answered by the lane 2026-12-24 (via pm-ants). (1) Ruling: 0.0.x is ready for trying, not for depending on in production. The card may promise eight crates published (umbrella plus seven, at 0.0.8, crates.io read 2026-12-23), each README program compiled, tests, a mutation record; it must not promise API stability ("early, expect breaking changes" stays). (2) The umbrella README's "revision is opt-in" is true only on main (0.0.19); the lane rewords it in its own PR, and `main` is now 0.0.20, which the PM is publishing. (3) Nine crates in the repo, eight on crates.io, `-revision` not. (4) Excerpt: `crates/epistemologicant-credence/examples/combine.rs` lines 5-16 (checked against origin/main of epistemologicant 2026-12-24); CI builds and runs it. Open: the card stays not-ready until the PM publishes 0.0.20 and the README reword lands. |

SurfaceAnt's draft path needs no change: the card format now accepts `crates/<name>/examples/` (2026-12-23), so its draft can be
committed. Its CI builds and runs that example (`cargo test --workspace --all-features`, then
`cargo run -p surfaceant-client --example hello`, read at `f2feb57`).

The four ready drafts, checked against their published crates, read 2026-12-24T11:14Z (control `serde` 1.0.230):
`sortant` 0.2.14, `ml-convertant` 0.1.31, `mcpant` 0.2.0, `surfaceant-client` 0.3.2. Each draft's excerpt is identical in the
published crate and at the repository's `main`. The `mcpant` and `surfaceant-client` examples did not build with the drafts'
one-crate `cargo add`, so both snippets now add the other crates the shown lines need. Check again when a card is committed.
**Refreshed 2026-12-27** (read after `git fetch`; crates.io unchanged since 12-24, control `serde` 1.0.230): `sortant` 0.2.14 (main d57a5ee), `ml-convertant` 0.1.31 (76ed425), `mcpant` 0.2.0 (5362f66), `surfaceant-client` 0.3.2 (b361377). Each excerpt and whole example file is byte-identical in the published crate and at `origin/main`; `tools/check-excerpts.mjs` compiled each whole file against the published crate with the draft's own `cargo add` line, green for all four, after its self-test showed known-good green and known-bad red. Main having moved past the crate (for example sortant main at 0.2.20) does not change a card: it promises the published version.

6. TypeScript stays on 6 (pm-ants ruling 2026-12-24; read the same day). The newest 6.x is 6.0.3 (`npm view typescript versions`, control
   5.9.3 listed); 7.1.2 is latest. `@astrojs/check` 0.9.12 (latest) has peer `typescript ^5.0.0 || ^6.0.0`, and with `typescript@7.1.2`
   installed (`--legacy-peer-deps`, not saved) `astro check` stops with "astro check does not currently support TypeScript 7.0". Not
   swapping to the experimental `@astrojs/ts-content-mapper`. Re-read when `@astrojs/check` ships a peer range that includes 7.

7. Landing-page cold read (pm-ants 2026-12-24). Read 2026-12-24 by one fresh Sonnet reader, one guess per line over the 32 visible lines of a FIXTURE
   build (`dist/` at `60ffcb3`, test cards), so only the site's own copy counted: four guesses. Fixed on `feat/fragment-deps`: the stray full stop
   after "Source on GitHub"; the card now says "Command: ..." for the snippet and "<Ant> install page" for the link; the "Name reserved, not released"
   label (9 registry entries) is now "Not released yet, nothing to install" (and the fixture's "Card not published yet" is "Repository exists, no card
   yet"). DONE (2026-12-28): the cold read on a build with real published cards is `docs/READER-TRIAL-2.md`, the narrow Haiku check is `docs/HAIKU-CHECK.md`.
