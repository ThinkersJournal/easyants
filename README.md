# EasyAnts

The front door to the Ants: small Rust building blocks that make
common jobs easy. Site: https://easyants.dev (domain registered 2026-10-28; not wired to a host yet).

> Great software shouldn't be hard to build.

A static, script-free page of collapsed cards (Astro, no JavaScript, strict CSP). Each card is a name and one sentence;
opened, it shows a usage example of ten lines or fewer, an install link and a link to that Ant's own page. Released
Ants get full cards; Ants that are still placeholders sit in a "coming" row with a status label and no example.

Every card is read from the Ant's own repository on each build (`easyants-card.toml` format: [docs/CARD-FORMAT.md](docs/CARD-FORMAT.md)); this
hub keeps only the list of repositories and their grouping (`src/data/registry.toml`). A missing, invalid or unreachable
source fails the build. Plan: [ROADMAP.md](ROADMAP.md).

## Adding an Ant

Two changes, in this order. The full rules are in [docs/CARD-FORMAT.md](docs/CARD-FORMAT.md). The second is a pull
request to this repository, reviewed and merged by its maintainers; leave the version number to them.

**1. In the Ant's repository** (public), merge to the default branch a file named exactly `easyants-card.toml` at the
root, and the example it names:

```toml
name = "WidgetAnt"                 # must equal the registry's `name`
sentence = "One line, at most 160 characters, saying what it does."
status = "ready"                   # ready: a developer can use it today. Otherwise not-ready.
install_url = "https://crates.io/crates/widgetant"
install_snippet = "cargo add widgetant"   # optional, one line
docs = "https://github.com/ThinkersJournal/widgetant"   # the Ant's own page
example_path = "examples/hello.rs" # under examples/ or tests/, at the root or in crates/<name>/; your CI must build it
example_lines = [3, 12]            # optional: first and last line, 1-based, inclusive
```

The card shows those lines of `example_path` itself, never a retyped copy: at most 10 lines, not empty, no `<script`.
Without `example_lines` the whole file is shown, so a longer file needs a range. A range is an excerpt: it does not have to compile on its own, so pick lines that read well. A `not-ready` card has `name`,
`sentence`, `status`, `status_label` (for example `"Early release, not ready"`) and optionally `docs`, and none of the
`install_*` or `example_*` fields. Unknown fields are refused.

**2. In this repository**, add one entry to `src/data/registry.toml`:

```toml
[[ant]]
slug = "widgetant"                 # lowercase, unique
name = "WidgetAnt"
group = "web"                      # foundations, web (Web and APIs) or running (Running and shipping)
repo = "ThinkersJournal/widgetant" # owner/name; omit while there is no public repository
card = "required"                  # the card file is on the default branch
# ref = "v0.1.0"                   # optional branch, tag or commit; default: the default branch
```

Ants show in the order listed within their group. If the Ant has no card file yet, use `card = "pending"` and add
`sentence = "..."` and `status_label = "..."` to the entry; with `card = "required"` those two are refused here.

In the same pull request, add a line naming the Ant under `## Unreleased` in `CHANGELOG.md` (add that heading above the
newest version if it is not there). If the Ant has a draft in `docs/card-drafts/`, delete the draft and update its row
in [ROADMAP.md](ROADMAP.md) row 5.

Then run `npm run build` (reads the real repositories; step 1 must be merged first) and `npm test`. `npm test` builds
from the fixtures in `tests/fixtures`, so it does not check your card; `npm run build` does. One test in
`tests/hub.spec.ts` ("the real registry parses") names every `required` Ant: add the new slug to that list, in alphabetical order, or it fails.

### Preview a card before merging it

Run `npm ci` first; after that, no network is needed. Make a folder `preview` in the repository root holding:

- `registry.toml`: the `[[group]]` tables from `src/data/registry.toml` and your `[[ant]]` entry only;
- `repos/<owner>/<name>/SHA`: one line, any 40 hexadecimal characters (it stands in for the commit);
- `repos/<owner>/<name>/files/`: `easyants-card.toml` and the example, at the paths they have in your repository.

`<owner>/<name>` is the entry's `repo`. Then run `EASYANTS_FIXTURES=preview npm run build` (PowerShell:
`$env:EASYANTS_FIXTURES="preview"; npm run build`, then `Remove-Item Env:EASYANTS_FIXTURES`) and `npm run preview` to
open the page at the address it prints. Do not commit the folder.

## Build and test

Needs Node 22.23.4 or newer (`.nvmrc`).

```
npm ci
npm run dev        # local site
npm run build      # reads every Ant's own repository (needs the network)
npm test           # builds from fixture repositories, then Playwright: CSP and zero-script, axe, source validation
```

`npm test` uses a server that is already listening on port 4321, such as your own `npm run preview` or another
project's, and then tests that page instead. Stop it first, or set `CI=1` so the run refuses to start.

Licence: MIT OR Apache-2.0.
