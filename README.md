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

Run `npm ci` once first (Node 22.23.4 or newer, from `.nvmrc`). Two changes, in this order, and your crate must already be published on crates.io before the first. The full rules are in [docs/CARD-FORMAT.md](docs/CARD-FORMAT.md). The second is a pull
request to this repository (from a fork or a branch, against `main`), reviewed and merged by its maintainers; leave the version number to them.

**1. In the Ant's repository** (public), with the crate you name already published on crates.io (a `ready` card is refused otherwise), merge to the default branch a file named exactly `easyants-card.toml` at the
root, and the example it names (any small program or test your CI already builds and runs, for example one that makes the call you want shown; a workflow step running `cargo test` over it is enough). Merge both before part 2, because the hub reads the default branch:

```toml
name = "WidgetAnt"                 # the project's own spelling; must equal the registry's `name` (any non-empty text; no suffix is required)
sentence = "One line, at most 160 characters, saying what it does."
status = "ready"                   # ready: a developer can use the published crate today. Otherwise not-ready (this includes a crate not published yet).
install_url = "https://crates.io/crates/widgetant"
install_snippet = "cargo add widgetant"   # optional, one line
docs = "https://github.com/ThinkersJournal/widgetant"   # the Ant's own page
example_path = "examples/hello.rs" # under examples/ or tests/, at the root or in crates/<name>/; your own CI must build it (the hub cannot see your CI: whoever writes the card checks that); see [docs/CARD-FORMAT.md](docs/CARD-FORMAT.md)
example_lines = [3, 12]            # optional: first and last line, 1-based, inclusive
```

The card shows those lines of `example_path` itself, never a retyped copy: at most 10 lines, not empty, no `<script`.
Without `example_lines` the whole file is shown, so a longer file needs a range. A range is an excerpt: it does not have to compile on its own, so pick lines that read well. A `not-ready` card has `name`,
`sentence`, `status`, `status_label` (for example `"Early release, not ready"`) and optionally `docs`, and none of the
`install_*` or `example_*` fields. Unknown fields are refused.

A `not-ready` card, in full:

```toml
name = "WidgetAnt"
sentence = "One line, at most 160 characters."
status = "not-ready"
status_label = "Early release, not ready"
docs = "https://github.com/ThinkersJournal/widgetant"   # optional
```

**2. In this repository**, add one entry to `src/data/registry.toml`:

```toml
[[ant]]
slug = "widgetant"                 # lowercase, unique
name = "WidgetAnt"
group = "web"                      # the group id: foundations, web or running (titles: Foundations, Web and APIs, Running and shipping); pick the closest, the maintainers may regroup it when they review
repo = "ThinkersJournal/widgetant" # owner/name, any public GitHub owner; needed for `card = "required"`; omit only while there is no public repository (then the entry is `pending`)
card = "required"                  # the card file is on the default branch
# ref = "v0.1.0"                   # optional branch, tag or commit; default: the default branch
```

Ants show in the order listed within their group, so put yours after the last entry of its group in the file. If the Ant has no card file yet, use `card = "pending"` and add
`sentence = "..."` and `status_label = "..."` to the entry; with `card = "required"` those two are refused here.

The hub does not read your CI. On each build it asks GitHub for `easyants-card.toml` and the example file at one commit, and the crates.io index for each crate the install line names, and for nothing else; so nothing the hub checks depends on your having CI. It also does not run or compile the example (`tools/check-excerpts.mjs` compiles one against the published crate when someone runs it by hand; it is not part of CI).

A group is only the heading an Ant is listed under. The page lists Ants by group, then in the order they appear in the file, and a coming card prints its group's title after its status. The groups are the `[[group]]` tables at the top of `src/data/registry.toml` (Foundations, Web and APIs, Running and shipping), written there as a first proposal that may be renamed or regrouped; an entry's `group` must be one of their ids.

The hub lists the Ant suite; anyone may ask for a listing by opening an issue, and CireSnave decides each one. A card is the project's own claim and the hub's live build checks it after it lands; a dispute goes to an issue on the hub repo and the PM decides, naming CireSnave only for a case that needs a ruling.

In the same pull request, add one line naming the Ant (for example `Added WidgetAnt to the hub.`) under `## Unreleased` in `CHANGELOG.md` (add that heading above the
newest version if it is not there). If the Ant has a draft in `docs/card-drafts/` (a file named `<slug>.toml`), delete the draft and update its row
in the table under item 5 of [ROADMAP.md](ROADMAP.md) (only if you can find a draft with your Ant's name; most new Ants have none).

Then run `npm run build` (reads the real repositories and the network; it fails until step 1 is merged, so before that use
"Preview a card before merging it" below instead) and `npm test`. `npm test` builds
from the fixtures in `tests/fixtures`, so it does not check your card; `npm run build` does. One test in
`tests/hub.spec.ts` ("the real registry parses") names every `required` Ant in an array of slugs (`const required = ...` / `expect(required).toEqual([...])`): add the new slug to that array, in alphabetical order, or it fails (only `card = "required"` Ants are listed there; a `pending` one needs no change).

### Preview a card before merging it

Run `npm ci` first; after that, no network is needed. Make a folder `preview` in the repository root, laid out like this (`<owner>/<name>` is your entry's `repo`, for example `ThinkersJournal/widgetant`):

```
preview/registry.toml
preview/repos/ThinkersJournal/widgetant/SHA
preview/repos/ThinkersJournal/widgetant/files/easyants-card.toml
preview/repos/ThinkersJournal/widgetant/files/examples/hello.rs
preview/repos/_index/widgetant
```

holding:

- `registry.toml`: the `[[group]]` tables from `src/data/registry.toml` and your `[[ant]]` entry only;
- `repos/<owner>/<name>/SHA`: one line, any 40 hexadecimal characters (it stands in for the commit);
- `repos/<owner>/<name>/files/`: `easyants-card.toml` and the example, at the paths they have in your repository;
- `repos/_index/<crate>`: only for a `ready` card (a not-ready card has no install, so needs none): for each crate it installs, a file named after the crate on crates.io (not the registry slug) holding its published versions, one per line (for example `0.1.0`). It stands in for the crates.io index, so the preview needs no network; without it the build says the crate is not published.

The names only have to match between the registry and the folders; no real repository or token is used. Run `EASYANTS_FIXTURES=preview npm run build` (PowerShell:
`$env:EASYANTS_FIXTURES="preview"; npm run build`, then `Remove-Item Env:EASYANTS_FIXTURES`) and `npm run preview` to
open the page at the address it prints (it printed `http://localhost:4321` when the README steps were run, 2026-12-25). (`EASYANTS_FIXTURES` is a folder relative to the repository root. The build writes `dist/`, which git ignores; run a plain `npm run build` afterwards to get the real site back.) Do not commit the folder (`preview/` is in `.gitignore`).

## Build and test

Needs Node 22.23.4 or newer (`.nvmrc`).

```
npm ci
npx playwright install chromium   # once, for npm test
npm run dev        # local site (reads the real repositories, so it needs the network, unless EASYANTS_FIXTURES is set)
npm run build      # reads every Ant's own repository (needs the network)
npm test           # builds from fixture repositories, then Playwright: CSP and zero-script, axe, source validation
```

`npm test` uses a server that is already listening on port 4321, such as your own `npm run preview` or another
project's, and then tests that page instead. Stop it first (Ctrl+C in its terminal), or, if you would rather be told, set `CI=1`: the run then stops with a "port already used" error instead of silently testing that page.

Licence: MIT OR Apache-2.0.
