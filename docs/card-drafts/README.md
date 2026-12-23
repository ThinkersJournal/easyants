# Card drafts

Drafts of `easyants-card.toml` for Ants that have no card yet (pm-ants TASK, 2026-12-23). The hub does not read this folder.
Each Ant's own lane checks its draft, decides `ready` or `not-ready`, and commits it to the Ant's repository as
`easyants-card.toml`. Facts and blockers are in [ROADMAP.md](../../ROADMAP.md) row 5.

- `surfaceant.toml` cannot be used as written: `example_path` must start with `examples/` or `tests/`
  ([CARD-FORMAT.md](../CARD-FORMAT.md)), and SurfaceAnt's example is under `crates/surfaceant-client/examples/`. The exact fix is under [ROADMAP.md](../../ROADMAP.md) row 5.
