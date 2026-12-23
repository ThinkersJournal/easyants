# Roadmap

1. Scaffold: Astro static site (zero JavaScript, strict CSP, accessibility test), CI and protection from the first PR.
   DONE in the first PR except protection: CI jobs exist (Linux and Windows); the PM turns on branch protection requiring them once they have run on `main`.
2. Card data pulled from each Ant's own repository (CireSnave 2026-10-28): format, fetch, validation, fixtures, daily rebuild.
   DONE in the first PR (`docs/CARD-FORMAT.md`, `src/lib/`, `.github/workflows/live-build.yml`). Every Ant is `pending` until it adds `easyants-card.toml`.
3. Ants add their card files: configurant and persistant first (PM asks them once the format merges); then flip each registry entry to `required`.
   PARTLY DONE (2026-11-19): HTTPAnt, ConfigurAnt, PersistAnt and CapAnt carry `easyants-card.toml` and are `required` (live build passes, 17 Ants). UPDATE 2026-12-15: SecretAnt, WebHostAnt, ReleaseAnt, SemanticAnt and AntSpawn (not-ready card) are `required`. Still held: WebServant (PM ruling B: no flip until G4 has a real domain run); the rest have no public repository yet.
4. Point easyants.dev at the site (Cloudflare), staged per-Ant vanity domains redirect here; add the deploy step after the live build. Not started; the PM and CireSnave run any Cloudflare step.

5. List the public Ant repositories that are not in the registry (pm-ants TASK 2026-12-23). Read at each repository's
   `main` and on crates.io on 2026-12-23 (control: `serde` 1.0.230). "Draft" means `docs/card-drafts/<slug>.toml`.

| Ant | `main` | crates.io max version | Purpose, from its README | State |
|---|---|---|---|---|
| SortAnt (`sortant`) | 673f1b1 | `sortant` 0.2.14 | rank fusion of ranked or scored lists | draft, ready |
| ML-ConvertAnt (`ml-convertant`) | 76ed425 | `ml-convertant` 0.1.31 | model data conversions with measured error | draft, ready |
| MCPAnt (`mcpant`) | b89eeef | `mcpant` 0.2.0 | host layer over `rmcp` for MCP servers | draft, ready |
| SurfaceAnt (`surfaceant`) | f2feb57 | `surfaceant-client` 0.3.2 (`surfaceant` is a 0.0.0 placeholder) | reach a local program without opening a port | draft; blocked: the example is not under a root `examples/` or `tests/` |
| AnalysAnt (`analysant`) | dc7aa17 | `analysant` 0.3.4 | text analysis of plans, specs and code | draft, not-ready (README: experimental beyond a narrow job) |
| AlarmAnt (`AlarmAnt`) | e6bb106 | `alarmant` 0.5.4 | emergency alert with escalation | draft, not-ready (README: not yet run live end to end) |
| EpistemologicAnt (`epistemologicant`) | f70b92a | `epistemologicant` 0.0.8 | tool libraries for epistemology | draft, not-ready (README: early). Its README says all eight crates are published; `epistemologicant-revision` is not on crates.io |
| EditAnt (`editant`) | 14ae0df | `editant` 0.0.0 (placeholder) | section-addressed editing of Markdown | no card: unreleased |
| OntologicAnt (`ontologicant`) | 8fd022d | none published | tool libraries for ontology | no card: unreleased |

SurfaceAnt fix (for its lane, read at `f2feb57`; not built or run here). In `ThinkersJournal/surfaceant`:

- Move `crates/surfaceant-client/examples/hello.rs`, unchanged, to `examples/hello.rs` (the root `surfaceant` package, `publish = false`).
- In the root `Cargo.toml` add `[dev-dependencies]`: `surfaceant-client = { version = "0.3.3", path = "crates/surfaceant-client" }` (the version then in the workspace), `futures-util = { version = "0.3.34", default-features = false, features = ["sink"] }`, `tokio = { version = "1", features = ["rt-multi-thread", "macros", "time", "net", "io-util", "sync"] }`, `tokio-tungstenite = "0.30.0"`.
- Change `-p surfaceant-client --example hello` to `-p surfaceant --example hello` in `.github/workflows/ci.yml`, `crates/surfaceant-client/README.md` and `docs/FIRST-RELEASE.md`. Leave `CHANGELOG.md` and the trial record as history.
- Then commit `docs/card-drafts/surfaceant.toml` as `easyants-card.toml` with `example_path = "examples/hello.rs"`; `example_lines = [88, 92]` stays.
