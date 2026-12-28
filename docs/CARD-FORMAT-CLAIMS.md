# docs/CARD-FORMAT.md claims: what is mapped and what is not (pm-ants 12-27: ten per hour)

Read at claims-census-2 54b559fc, 2026-12-27. "Test" names the file and test title, mapped by reading titles, not by a fresh run (the full suite passed 81 at 8d73586 plus the registry line). A title that names a behaviour is not proof the assertion is tight. Claims are counted as separate checkable statements in the file; the count is mine, one reader, one pass.

**Population: 24 claims in docs/CARD-FORMAT.md. Batch 1 mapped 10; batch 2 (below) mapped 10 more; 4 remain.**

## Batch 1 (claims 1-10)

| # | Claim | Test or run | State |
|---|---|---|---|
| 1 | The card file is named exactly `easyants-card.toml` | card-rules.spec.ts: "the card file has the documented name" | test |
| 2 | `sentence` is at most 160 characters | card-rules.spec.ts: "ready card: every required field and every format rule is enforced" (imports `MAX_SENTENCE`) | test (title level) |
| 3 | Unknown fields are refused | card-rules.spec.ts: "messages: several unknown fields are listed comma-separated" | test |
| 4 | A `not-ready` card carries `status_label` and none of the install or example fields | card-rules.spec.ts: "not-ready card: its own rules, including each field a ready card carries" | test |
| 5 | An example is at most 10 lines, not empty, no `<script` (whole file when no `example_lines`) | card-rules.spec.ts "pickExample: range end, emptiness, script tag, CRLF and excerpt flag"; hub.spec.ts "the example limit is inclusive: exactly ten lines is accepted" | test |
| 6 | The build fails when a crate has no release (a lone `0.0.0` does not count) or a pinned version is unpublished | hub.spec.ts: "the build FAILS on a ready card naming a crate or version that is not on crates.io"; build.spec.ts: "astro build exits non-zero ... on a card naming an unpublished version" (fixture `0.0.0`, with the untouched-fixture control build) | test |
| 7 | It fails when the snippet uses `--git` or `--path` | card-rules.spec.ts: "cratesNamed: versions, and the arguments it refuses" | test (title level) |
| 8 | `sentence` and `status_label` are refused on a `required` entry | hub.spec.ts: "the registry refuses a malformed `ref`, a `ref` with no repo, and `status_label` on a required entry" | test |
| 9 | A `pending` Ant whose card file appears is shown from the file, with a warning to make it `required` | hub.spec.ts: "a pending Ant that now carries the file is shown from the file, with a warning to make it required" | test |
| 10 | `live-build.yml` runs on push to `main`, daily at 05:17 UTC and on manual dispatch | Hand: `.github/workflows/live-build.yml` lines 15-18 read at 54b559fc (`cron: '17 5 * * *'`, `workflow_dispatch`, `push: branches: [main]`); no test; whether the schedule actually fired is not read here | hand |

## Not yet mapped (14), in file order

11 a missing file is `null` only when the repository answered, and a network error, rate limit or server error is retried once then fails; 12 `GITHUB_TOKEN` only lifts the rate limit; 13 one Ant is read at one commit (the SHA resolved from `ref` or the default branch); 14 the build collects every failing Ant and names each, never falls back, never renders a partial page; 15 a `name` that disagrees with the registry fails; 16 `install_url` and `docs` must be https; 17 an `example_path` outside examples/ or tests/ (or a workspace member's) is refused; 18 `example_lines` is 1-based inclusive and bounded; 19 the page prints `From ...` or `Excerpt from ...` with the short SHA; 20 the card's "Install" and "project page" links go to `install_url` and `docs`; 21 the default branch may be ahead of crates.io and `ref` pins a tag; 22 a root `examples/` folder in a workspace with no root package is not compiled by anything; 23 `ci.yml` builds from the fixtures with no network and `tests/hub.spec.ts` carries one negative control per rule; 24 GitHub pauses scheduled workflows after 60 days of no activity.

Next batch: claims 11-20 (taken at once, below).

## Batch 2 (claims 11-20), read 2026-12-27 at claims-census-2

| # | Claim | Test or run | State |
|---|---|---|---|
| 11 | A missing file is `null` only when the repository answered; any other failure throws and a blip is retried once | hub.spec.ts: "githubSource: 404 on a file is null; every other failure throws, and a blip is retried once" | test |
| 12 | `GITHUB_TOKEN`, when set, only lifts the rate limit | card-rules.spec.ts: "githubSource: sends the headers GitHub needs, and no Authorization without a token"; wire.spec.ts: "the token reaches GitHub". "Only" is a policy about what the code does with it, read, not asserted | test + policy |
| 13 | One Ant is read at one commit: the ref is resolved to a SHA and the files read at that SHA | hub.spec.ts: "githubSource resolves a ref to a SHA, then reads files at that SHA from raw.githubusercontent.com"; "`ref` is what gets resolved (default: HEAD), and the files are read at the SHA it resolved to" | test |
| 14 | The build collects and names every failing Ant, never falls back, never renders a partial page | hub.spec.ts: "one bad Ant fails the whole build and every failing Ant is listed; no partial page"; card-rules.spec.ts: "loader: several failing Ants are each listed on their own line" | test |
| 15 | A `name` that disagrees with the registry fails | hub.spec.ts line 145: `fails(withCard(READY_CARD.replace('name = "DemoAnt"', 'name = "OtherAnt"')), /registry calls this Ant/)`, in "the build FAILS, with the Ant named, on every missing, invalid or unreachable source" | test |
| 16 | Fields `install_url` and `docs` must be https | card-rules.spec.ts: "https fields must START with https://, and surrounding spaces are trimmed" | test |
| 17 | `example_path` must be under examples/ or tests/ at the root, or a workspace member's, with no `..` escape | card-rules.spec.ts: "example_path: a workspace member's examples/ and tests/ are accepted", "... anything else under or beside crates/ is refused", "... a `..` cannot escape the allowed folders" | test |
| 18 | `example_lines` is first and last line, 1-based and inclusive, with bounds checked | card-rules.spec.ts: "example_lines: shape, type, bounds and order are each checked"; hub.spec.ts: "example_lines shows only that range, and says it is an excerpt" | test |
| 19 | The page prints `From <source> @ <sha>` for a whole file and `Excerpt from ...` for a range | site.spec.ts line 46 (`From fixture-org/second-ant/examples/tiny.rs @ bbbbbbb`) and line 41 (`Excerpt from fixture-org/ready-ant/examples/hello.rs @ aaaaaaa`) | test |
| 20 | The card's install and project-page links go to `install_url` and `docs` | site.spec.ts: "a card links to its own install_url and docs, and the two are not swapped" | test |

Population: 24 claims. Mapped after batch 2: 20 (19 by test title, 1 hand). Not yet mapped: 4 (21 `ref` pins a tag when the default branch is ahead of crates.io; 22 a root `examples/` folder in a workspace with no root package is compiled by nothing; 23 `ci.yml` builds from fixtures with no network and one negative control per rule; 24 GitHub pauses scheduled workflows after 60 days of no activity). Mapped by reading titles, not a fresh run of each.

## Batch 3 (claims 21-24), read 2026-12-27 at claims-census-2

| # | Claim | Test or run | State |
|---|---|---|---|
| 21 | `ref` names a branch, tag or commit and is what gets resolved (default: the default branch), so a tag pins what the card shows when the default branch is ahead of crates.io | hub.spec.ts: "`ref` is what gets resolved (default: HEAD), and the files are read at the SHA it resolved to"; "the registry refuses a malformed `ref`..." The clause "the default branch may be ahead of crates.io" is a fact about each Ant, true on 2026-12-27 for sortant (main 0.2.20, crate 0.2.14) | test + read |
| 22 | A root `examples/` folder in a workspace with no root package is compiled by nothing | Hand: a statement about Cargo, not read from Cargo's documentation here; the hub's own rule (`EXAMPLE_PATH`, src/lib/card.ts:14) accepts a root `examples/` path either way | Read 2026-12-27 (haiku reader, Cargo Book cargo-targets + workspaces pages): the book is SILENT on `examples/` in a virtual workspace root; it says targets belong to packages and a virtual manifest has no `[package]`, so the claim is an inference from that, not a quote | UNTESTED (inferred, not stated by the book) |
| 23 | `ci.yml` builds and tests from `tests/fixtures` with no network, and `tests/hub.spec.ts` carries one negative control per rule | `.github/workflows/ci.yml` sets `EASYANTS_FIXTURES: tests/fixtures` (line 81, read); "one negative control per rule" was not counted rule by rule here | read (fixtures); "one per rule" UNTESTED |
| 24 | GitHub pauses scheduled workflows after 60 days without activity | Hand: an external GitHub behaviour, not read from GitHub's documentation here | Read 2026-12-27 (docs.github.com, Disabling and enabling a workflow): "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days." The claim as written omits "public"; reword to say public repositories | read (claim needs `public` added) |

Population 24 claims: 24 now carry a state; 20 by test title (19 + #21), 1 hand (10), 1 read + untested (23), 2 untested external facts (22, 24). A test title that names a behaviour is not proof the assertion is tight.
