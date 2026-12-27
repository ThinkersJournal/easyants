# docs/CARD-FORMAT.md claims: what is mapped and what is not (pm-ants 12-27: ten per hour)

Read at claims-census-2 54b559fc, 2026-12-27. "Test" names the file and test title, mapped by reading titles, not by a fresh run (the full suite passed 81 at 8d73586 plus the registry line). A title that names a behaviour is not proof the assertion is tight. Claims are counted as separate checkable statements in the file; the count is mine, one reader, one pass.

**Population: 24 claims in docs/CARD-FORMAT.md. Mapped in this batch: 10. Not yet mapped: 14 (listed below, by number, so the next batch takes them in order).**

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

Next batch: claims 11-20, an hour after this push.
