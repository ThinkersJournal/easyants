# README and site-copy claims: each with a test, a named hand check, or UNTESTED

Read at feat/rows-4 (README.md at a03bc04). "Test" names the file and the test title; mapped by reading the titles and
the code they run, not by a fresh run of each. "Hand" says what was read and why no test fits. UNTESTED is a gap, not a pass.

## README.md

| # | Claim | Test or hand check | State |
|---|---|---|---|
| 1 | The page is static and script-free, with no JavaScript and a strict CSP | tests/security.spec.ts: "the build produced pages and no JavaScript file", "<page> has no <script>, inline <style> or style attribute", "the CSP header file has no unsafe-inline and no unsafe-eval", "no CSP violation on any page with the policy from public/_headers enforced" | test |
| 2 | Cards are collapsed (`details`/`summary`) | tests/site.spec.ts: "ready Ants are collapsed cards built on plain details/summary" | test |
| 3 | Opened, a card shows an example of 10 lines or fewer, an install link and a link to the Ant's page | site.spec.ts: "every opened card has an example of at most ten lines, an install link and a project link"; "a card links to its own install_url and docs, and the two are not swapped" | test |
| 4 | Released Ants get full cards; placeholders sit in a "coming" row with a status label and no example | site.spec.ts: "the coming row has a status label and no example, and the status comes from the right place" | test |
| 5 | Every card is read from the Ant's own repository on each build | hub.spec.ts: "a required Ant is read from its own repository: card file, then the example text from the named file"; wire.spec.ts (the build reads the source with the token, fixtures replace it) | test |
| 6 | The hub keeps only the repository list and grouping (`src/data/registry.toml`) | Hand: registry.toml holds `[[group]]` and `[[ant]]` tables only (read at 81e4d83); no test asserts "only" | hand |
| 7 | A missing, invalid or unreachable source fails the build | hub.spec.ts: "the build FAILS, with the Ant named, on every missing, invalid or unreachable source"; "one bad Ant fails the whole build and every failing Ant is listed; no partial page"; tests/build.spec.ts | test |
| 8 | Card fields and their rules (`name` equals the registry name, sentence at most 160 characters, `status` ready or not-ready, one-line optional `install_snippet`, `example_path` under examples/ or tests/ at the root or in crates/<name>/) | tests/card-rules.spec.ts: "ready card: every required field and every format rule is enforced", "example_path: a workspace member's examples/ and tests/ are accepted", "example_path: anything else under or beside crates/ is refused", "example_path: a `..` cannot escape the allowed folders" | test |
| 9 | "your CI must build it" (the example compiles) | Hand: a rule for each Ant's own CI, not behaviour of this site. `tools/check-excerpts.mjs` compiles a ready card's example against the published crate; ran green for SurfaceAnt (2026-12-25 15:42Z) and OntologicAnt (15:47Z) on feat/rows-4, not wired into CI | hand |
| 10 | The card shows those lines of `example_path` itself, at most 10 lines, not empty, no `<script` | hub.spec.ts: "example_lines shows only that range, and says it is an excerpt", "the example limit is inclusive: exactly ten lines is accepted"; card-rules.spec.ts: "pickExample: range end, emptiness, script tag, CRLF and excerpt flag" | test |
| 11 | Without `example_lines` the whole file is shown, so a longer file needs a range | card-rules.spec.ts: "messages: the example-too-long hint appears only when no lines were chosen..." | test |
| 12 | A range is an excerpt that need not compile alone | hub.spec.ts: "example_lines shows only that range, and says it is an excerpt" (the "need not compile" half is a policy, not behaviour) | test + policy |
| 13 | A `not-ready` card has name, sentence, status, `status_label`, optional `docs`, and none of the `install_*` or `example_*` fields | card-rules.spec.ts: "not-ready card: its own rules, including each field a ready card carries" | test |
| 14 | Unknown fields are refused | card-rules.spec.ts: "messages: several unknown fields are listed comma-separated" (and the field rules above) | test |
| 15 | Registry entry rules: slug lowercase and unique, group one of foundations/web/running, repo owner/name, `card` required or pending, optional `ref` | card-rules.spec.ts: "registry: group, slug, name, repo, ref and pending-text rules, each with the base as control"; hub.spec.ts: "the registry refuses each rule it states", "the registry refuses a malformed `ref`..." | test |
| 16 | Ants show in the order listed within their group | hub.spec.ts: "Ants show in registry order: by group, then in the order listed..."; card-rules.spec.ts: "loader: the page order is group by group..." | test |
| 17 | `card = "pending"` needs `sentence` and `status_label`; with `required` they are refused | hub.spec.ts: "the registry refuses a malformed `ref`, a `ref` with no repo, and `status_label` on a required entry"; "a pending Ant with no card file is a coming card with the registry text..." | test |
| 18 | Add a line under `## Unreleased` in CHANGELOG.md; delete the draft and update ROADMAP row 5 | Hand: contribution process, checked by the reviewer (CODEOWNERS: @ciresnave). CHANGELOG.md has no `## Unreleased` heading today, which the README allows ("add that heading ... if it is not there"). No test | hand |
| 19 | `npm test` builds from `tests/fixtures`; `npm run build` reads the real repositories | Hand: playwright.config.ts sets `EASYANTS_FIXTURES: 'tests/fixtures'` for the test server only; the wiring is tested by wire.spec.ts | hand + test |
| 20 | A test in tests/hub.spec.ts names every required Ant; add the new slug in alphabetical order or it fails | hub.spec.ts: "the real registry parses; every Ant is pending except the ones named here..." (compares the list after `.sort()`, so alphabetical order is required) | test |
| 21 | Preview a card with `EASYANTS_FIXTURES=preview npm run build`, using the `registry.toml` + `repos/<owner>/<name>/{SHA,files/}` + `repos/_index/<crate>` layout, then `npm run preview` | Executed 2026-12-25 (ticket submitted 23:45:46Z, a03bc04): the commands were taken out of README.md by script and run in a scratch copy: `npm ci` exit 0; preview build, bash form, exit 0 (dist/index.html holds WidgetAnt and its example line); same in PowerShell form exit 0; `npm run preview` printed http://localhost:4321 and the page held WidgetAnt; `npx playwright install chromium` exit 0; `npm test` with CI=1 exit 0 (79 passed). Not run: `npm run dev`, and `npm run build` against the real repositories. The preview folder was built by script from the README's own toml blocks, one run | executed (one run) |
| 22 | Needs Node 22.23.4 or newer (`.nvmrc`) | Hand: `.nvmrc` is `22.23.4` and package.json `engines.node` is `>=22.23.4` (read at 81e4d83); the CI Node version is not checked here | hand |
| 23 | `npm ci`, `dev`, `build`, `test` exist; `npm test` runs CSP, zero-script, axe and source validation | Hand: package.json scripts read; suites map to security.spec.ts, a11y.spec.ts, hub.spec.ts/card-rules.spec.ts | hand |
| 24 | `npm test` uses a server already on port 4321; `CI=1` makes it refuse to start | Hand: playwright.config.ts `reuseExistingServer: !process.env.CI`. Not run both ways | hand |
| 25 | Licence MIT OR Apache-2.0 | Hand: package.json `license`, LICENSE-MIT and LICENSE-APACHE present | hand |
| 26 | Site https://easyants.dev, domain registered 2026-10-28, not wired to a host | Hand: external fact, not testable here (docs/DEPLOY-DRAFT.md); the canonical link is tested (site.spec.ts home) | hand |
| 27 | `repo` may be any public GitHub owner/name, not only ThinkersJournal | Code: src/lib/registry.ts:23 `REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/` accepts any owner and src/lib/sources.ts builds the GitHub API URL from it; tests use owner `o` (card-rules.spec.ts `ANT` = `o/demo`, "githubSource: sends the headers..." `o/r`), so another owner is accepted and fetched in tests | test (incidental, not a test named for it) |
| 28 | In a preview, `repos/_index/<crate>` is needed only for a `ready` card and is named after the crate | Code: src/lib/load.ts:49 calls `checkPublished` for the crates a ready card names (cratesNamed); executed ticket 23:45:46Z used `_index/widgetant` for crate `widgetant`. A not-ready card has no `install_*` fields (card-rules.spec.ts "not-ready card...") so names no crate | test + executed |

## Site copy (src/pages/index.astro, 404.astro, AntCard.astro, BaseLayout.astro)

| # | Claim | Test or hand check | State |
|---|---|---|---|
| S1 | The catch line is the one h1; canonical is the apex | site.spec.ts: "home has the catch line as its one h1 and a canonical on the apex" | test |
| S2 | "Open a card to see a short example" | site.spec.ts: "opening a card shows the example text taken from the Ant's example file, with its source" | test |
| S3 | "Not ready to use yet. The labels say where each one stands; they are not links or filters." | site.spec.ts: "a coming card: status and group are separated in the text itself, and the page says the labels are not links" | test |
| S4 | A card says which is the command and which is the link | site.spec.ts: "a card says which is the command and which is the link; both show with an install_snippet, only the link without" | test |
| S5 | A coming card says what a visitor can do or wait for | site.spec.ts: "a coming card says what a visitor can do or wait for, not how the hub stores it" | test |
| S6 | Footer: the GitHub link ends the footer | site.spec.ts: "footer: the GitHub link ends the footer, with no stray full stop after it" | test |
| S7 | Unknown route serves the branded 404 ("That page is not here." and a link back) | site.spec.ts: "unknown route serves the branded 404" | test |
| S8 | No page loads anything from another origin | site.spec.ts: "no page loads anything from another origin" | test |
| S9 | Accessibility: no serious violations (light, dark, every card open, 404), heading order, no horizontal overflow on mobile | tests/a11y.spec.ts: all six tests above | test |
| S10 | "Available now" lists released Ants; "Coming" lists the others | site.spec.ts: "ready Ants are collapsed cards..." and "the coming row has a status label and no example..." | test |

Counts: 28 README rows = 17 test + 1 test-and-policy (12) + 1 hand-and-test (19) + 8 hand + 1 executed once (21); 10 site-copy rows, all test.
Row 21 (the README's preview steps) was executed once by script, see the row.
Mapped by reading, not by running: no test was run to write this file, and a test title that names a behaviour is not proof the assertion is tight (the mutation record for the loader code is in the PR text).

## Claims about SurfaceAnt and OntologicAnt (read-only check, 2026-12-27T02:5xZ)

Read with `git show origin/main:<path>` in each Ant's own checkout after `git fetch`: SurfaceAnt origin/main `b361377`, OntologicAnt origin/main `62ae090`; crates.io API for versions. Neither Ant's files were edited.

**Where the claims are.** No page, component or layout under `src/` names either Ant, and neither is in `src/data/registry.toml` (grep for both names over `src/` = 0 hits; the same grep finds `ConfigurAnt`, so the query works). The only statements the hub makes about them are in `docs/card-drafts/*.toml` (the hub does not read this folder) and `ROADMAP.md` rows. Neither Ant has an `easyants-card.toml` at its origin/main (`git show` fails: path does not exist), so nothing about them reaches a built page today.

| # | Claim (draft or ROADMAP) | Evidence | State |
|---|---|---|---|
| A1 | SurfaceAnt `example_lines = [88, 92]` of `crates/surfaceant-client/examples/hello.rs` is a whole statement group | origin/main b361377 lines 88-92 = `let why = run(cfg, ...{`, the closure body, `})`, `.await;`, `println!("client stopped...")`; file has 93 lines. It uses `cfg` and `run` from earlier lines, so it is an excerpt, as the card format says | test-free, read |
| A2 | SurfaceAnt `install_url` crate `surfaceant-client` is published | crates.io API: 0.3.2 | read |
| A3 | SurfaceAnt `install_snippet` brings in what the example needs (`tokio` macros and rt-multi-thread; dev: `tokio-tungstenite`, `futures-util`) | Cargo.toml at b361377 names tokio, tokio-tungstenite, futures-util; whether the 5 lines compile from the snippet alone is checked only by `tools/check-excerpts.mjs`, which ran green 2026-12-25 15:42Z, not re-run here | read + earlier run |
| A4 | SurfaceAnt sentence: "one outbound WebSocket to a relay", "without opening a port" | the crate description in Cargo.toml says "one outbound WebSocket to a SurfaceAnt relay" and "without opening a port" | read |
| O1 | OntologicAnt `example_lines = [14, 23]` of `crates/ontologicant-kinds/examples/quickstart.rs` | origin/main 62ae090 lines 14-23 = `RelationType::new("is-a")` through the `for reason in &verdict.reasons` loop (10 lines); uses `g`, `tabby`, `cat`, `animal` from lines above, so an excerpt | read |
| O2 | OntologicAnt `install_url` crate `ontologicant-kinds`, snippet adds `ontologicant-graph` | crates.io API: both 0.1.1; the excerpt uses `Taxonomy` and `g.add_relation`, which this check did not trace to a crate | partly read; crate of each symbol UNTESTED |
| O3 | OntologicAnt sentence: "graphs, taxonomy and parts, identity, constraints and alignment, with a reason on every result" | Cargo.toml of `ontologicant-kinds` says taxonomy closure and mereology; "identity, constraints and alignment" and "a reason on every result" not checked beyond the `verdict.reasons` loop in the excerpt | UNTESTED beyond kinds |

No claim contradicted either Ant's origin/main. Findings go to pm-ants, not into their READMEs.

## "Available now" and example-in-CI sentences (pm-ants pick, 2026-12-27)

Read at each Ant's `origin/main` after `git fetch` on 2026-12-27 (configurant 3309ea9, PersistAnt c20ed9f, capant 9e94575, secretant 865432e, semanticant f314d5a, sageant ff71c55, httpant 25aa47a, releaseant 493b89b), `.github/workflows/*.yml` and README.md read with `git show`; grep for `example|cargo test|all-targets|--workspace`.

| # | Sentence | Evidence | State |
|---|---|---|---|
| P1 | On the page: "A card is here only if every crate it names was found on crates.io when this page was built." | `loadOne` calls `checkPublished` for each crate named by `install_url`/`install_snippet`; a card naming an unpublished version fails the build (tests/build.spec.ts "astro build exits non-zero and names the Ant on a card naming an unpublished version", with the untouched-fixture control build); real build 2026-12-27 against crates.io passed with 8 ready cards | test |
| P2 | (f) "examples run in CI", per card | NOT put on the page. Workflows show examples are COMPILED (`--all-targets` or `cargo test` build examples) for every Ant listed, but a RUN of the shown example is not visible in a workflow for any of them (capant runs a different example, `capant_check`; releaseant runs a README test). Only the READMEs of configurant (line 19, "CI runs it") and PersistAnt (line 38, "CI builds and runs that") claim it; not traced to a step here | UNTESTED; page silent |
| P3 | (e) a combined example of several Ants | none found: no README or example read combines two Ants (the cross-references are feature flags, e.g. configurant's `persistant` feature); page silent | omitted |
