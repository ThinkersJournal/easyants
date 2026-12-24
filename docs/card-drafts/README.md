# Card drafts

Drafts of `easyants-card.toml` for Ants that have no card yet (pm-ants TASK, 2026-12-23). The hub does not read this folder.
Each Ant's own lane checks its draft, decides `ready` or `not-ready`, and commits it to the Ant's repository as
`easyants-card.toml`. Facts and blockers are in [ROADMAP.md](../../ROADMAP.md) row 5.

- `ready` means a developer can use the published crate today; anything else is `not-ready`.
- Before saying `ready`, check that `install_snippet` pulls in everything the shown lines need (for example `tokio` for
  `#[tokio::main]`), and that the excerpt reads well on its own. Change the draft's lines if it does not.
- Committing the card is step 1. The Ant is listed by step 2, a pull request to this repository ([README](../../README.md),
  "Adding an Ant"), where `slug` is the draft's file name. Proposed groups, which this repository's maintainers may change:
  `foundations` for AnalysAnt, EpistemologicAnt, ML-ConvertAnt and SortAnt; `web` for MCPAnt and SurfaceAnt; `running` for AlarmAnt.

- `surfaceant.toml` names an example in a workspace member, which [CARD-FORMAT.md](../CARD-FORMAT.md) allows; SurfaceAnt's
  CI builds it (`cargo test --workspace --all-features`) and runs it.
