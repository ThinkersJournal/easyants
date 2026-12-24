# Roadmap

1. Scaffold: Astro static site (zero JavaScript, strict CSP, accessibility test), CI and protection from the first PR.
   DONE in the first PR except protection: CI jobs exist (Linux and Windows); the PM turns on branch protection requiring them once they have run on `main`.
2. Card data pulled from each Ant's own repository (CireSnave 2026-10-28): format, fetch, validation, fixtures, daily rebuild.
   DONE in the first PR (`docs/CARD-FORMAT.md`, `src/lib/`, `.github/workflows/live-build.yml`). Every Ant is `pending` until it adds `easyants-card.toml`.
3. Ants add their card files: configurant and persistant first (PM asks them once the format merges); then flip each registry entry to `required`.
   PARTLY DONE (2026-11-19): HTTPAnt, ConfigurAnt, PersistAnt and CapAnt carry `easyants-card.toml` and are `required` (live build passes, 17 Ants). UPDATE 2026-12-15: SecretAnt, WebHostAnt, ReleaseAnt, SemanticAnt and AntSpawn (not-ready card) are `required`; SageAnt followed on 2026-12-16. Still held: WebServant (PM ruling B: no flip until G4 has a real domain run); the rest have no public repository yet.
4. Point easyants.dev at the site (Cloudflare), staged per-Ant vanity domains redirect here; add the deploy step after the live build. Not started; the PM and CireSnave run any Cloudflare step.

5. List the public Ant repositories that are not in the registry (pm-ants TASK 2026-12-23). Read at each repository's
   `main` and on crates.io on 2026-12-23 (control: `serde` 1.0.230). "Draft" means `docs/card-drafts/<slug>.toml`.

| Ant | `main` | crates.io max version | Purpose, from its README | State |
|---|---|---|---|---|
| SortAnt (`sortant`) | 673f1b1 | `sortant` 0.2.14 | rank fusion of ranked or scored lists | draft, ready |
| ML-ConvertAnt (`ml-convertant`) | 76ed425 | `ml-convertant` 0.1.31 | model data conversions with measured error | draft, ready |
| MCPAnt (`mcpant`) | b89eeef | `mcpant` 0.2.0 | host layer over `rmcp` for MCP servers | draft, ready |
| SurfaceAnt (`surfaceant`) | f2feb57 | `surfaceant-client` 0.3.2 (`surfaceant` is a 0.0.0 placeholder) | reach a local program without opening a port | draft, ready |
| AnalysAnt (`analysant`) | dc7aa17 | `analysant` 0.3.4 | text analysis of plans, specs and code | draft, not-ready (README: experimental beyond a narrow job) |
| AlarmAnt (`AlarmAnt`) | e6bb106 | `alarmant` 0.5.4 | emergency alert with escalation | draft, not-ready (README: not yet run live end to end) |
| EpistemologicAnt (`epistemologicant`) | f70b92a | `epistemologicant` 0.0.8 | tool libraries for epistemology | draft, not-ready (README: early). Its README says eight crates exist; there are nine, and `-revision` is not on crates.io |
| EditAnt (`editant`) | 14ae0df | `editant` 0.0.0 (placeholder) | section-addressed editing of Markdown | no card: unreleased |
| OntologicAnt (`ontologicant`) | 8fd022d | none published | tool libraries for ontology | no card: unreleased |

What each of the three needs before its card can say `ready` (read 2026-12-23; not built or run here). Each can commit its
`not-ready` draft today. Every one also lacks `easyants-card.toml`. A `ready` card needs an example (at most 10 shown
lines) under `examples/` or `tests/`, at the root or in `crates/<name>/`, that its CI compiles.

| Ant (`main`) | Missing for `ready` |
|---|---|
| AnalysAnt (dc7aa17) | (1) Publish: `main` is 0.4.5 and its README describes 0.4.x; crates.io has 0.3.4. (2) The lane's ruling that the narrow job is ready for developer use: the README says "experimental beyond it", only `absent_artifact` has a measured result, the retired contradiction lens still runs with no off switch, and several lens crates are placeholders. The card sentence must promise only the ready part. (3) A short first-use example: `permille_pilot.rs` and `ledger_writer.rs` exist under `crates/` and CI builds them, but neither was judged as one. |
| AlarmAnt (e6bb106) | (1) A live run end to end: its README says nothing has run against a real Firebase project or phone; ROADMAP rows A2 (sender) and A8 (CI, signing) are open. (2) Publish: `main` is 0.5.9, crates.io 0.5.4. (3) Stale text: the README says crates.io has only 0.0.0; the Cargo `description` says the Android app and senders are not built. (4) A developer quickstart and root example (none today; the root is a package, so `examples/hello.rs` is compiled by its `--all-targets` CI). (5) A decision whether a failed daily self-test that is only logged is acceptable for `ready`. |
| EpistemologicAnt (f70b92a) | Answered by the lane 2026-12-24 (via pm-ants). (1) Ruling: 0.0.x is ready for trying, not for depending on in production. The card may promise eight crates published (umbrella plus seven, at 0.0.8, crates.io read 2026-12-23), each README program compiled, tests, a mutation record; it must not promise API stability ("early, expect breaking changes" stays). (2) The umbrella README's "revision is opt-in" is true only on main (0.0.19); the lane rewords it in its own PR, and publishing 0.0.19 is the PM's. (3) Nine crates in the repo, eight on crates.io, `-revision` not. (4) Excerpt: `crates/epistemologicant-credence/examples/combine.rs` lines 5-16 (checked against origin/main of epistemologicant 2026-12-24); CI builds and runs it. Open: the card stays not-ready until the publish and README reword land. |

SurfaceAnt needs no change: the card format now accepts `crates/<name>/examples/` (2026-12-23), so its draft can be
committed as written. Its CI builds and runs that example (`cargo test --workspace --all-features`, then
`cargo run -p surfaceant-client --example hello`, read at `f2feb57`).
