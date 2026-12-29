# Changelog

Versions follow the portfolio rule: every pushed change bumps the version; pre-1.0 the second number is the
breaking-change number.

## 0.1.23 - 2026-12-29 (allocated by pm-assist; three cards and a test, not breaking)

Added AuditAnt, SurfaceAnt and MCPAnt as required cards.

Tests: `addCommands` in `tools/check-excerpts.mjs` has a unit test (mutation record in `docs/MUTATION-TICKET.md`); the tool runs only when invoked directly.

## 0.1.22 - 2026-12-28 (allocated by pm-assist; live build fix, docs and tests, not breaking)

Added ML-ConvertAnt as a required card. Docs: README and card-format claims (who decides a listing, what the hub does not check, what a group is, a not-ready card may name an unpublished crate), refreshed card drafts, a reader trial and a mutation-testing record. RedactAnt and AuditAnt are no longer labelled "nothing to install" (both are published), with card drafts for them; the live build's link test now matches the "install page" link, and a new live test checks that label against crates.io.

## 0.1.21 - 2026-12-28 (allocated by pm-assist; tests and docs, not breaking)

Docs: README setup and preview steps now say to run `npm ci` first, to add the `repos/_index/<crate>` file for a ready card (named after the crate), and to run `npx playwright install chromium` before `npm test`; a README claims map is in `docs/README-CLAIMS.md`.

## 0.1.20 - 2026-12-27 (allocated by pm-assist; site card rules and tests, not breaking)

Site: card fragment dependencies, card rules tests and excerpt checks.

## 0.1.19 - 2026-12-25 (allocated by pm-assist; docs and tests, not breaking)

Docs: ROADMAP row 5 and card drafts for public Ants not yet in the registry; how to add an Ant and preview a card locally.

Tests: build claims that had none are now tested (`astro build` fails on a bad source; page order; `ref`; a card's two links;
`status_label` on a required entry). The CSP browser test now enforces the policy from `public/_headers`: the old one could not
fail, because `astro preview` sends no policy.

Card format: `example_path` may also be under `crates/<name>/examples/` or `crates/<name>/tests/` (a workspace member). No change to the page.

Tests: axe also runs in the dark colour scheme; new tests for registry, card and commit-SHA rules that mutation testing
found unasserted.

Card rule: a ready card may only install published crates and versions (read from the crates.io index).

Card format: the guide now says what to put in each field, after a cold read.

## 0.1.18 - 2026-12-24 (allocated by pm-assist; docs and tests, not breaking)

- ROADMAP rows and draft cards for the ants, a card-format doc, and tests for card rules.

## 0.1.17 - 2026-12-23 (allocated by pm-assist; dependency security update, not breaking)

Dependencies: astro 7.5.3, @astrojs/sitemap 3.7.8, Playwright 1.66.1, @axe-core/playwright 4.14.1, @astrojs/check 0.9.12 and vite 8.4.5; `css-select` is overridden to ^7.0.0 so that `domutils` is 4.1.2. This clears a critical Vite advisory (GHSA-p4f5-76q4-ffq7) and the `domutils` advisories; `npm audit` reports nothing. TypeScript stays on 6 because `@astrojs/check` does not accept 7. No site change.

## 0.1.16 - 2026-12-16 (allocated by pm-assist)

The SageAnt card joins the hub: `sageant` is in the registry as a required card (foundations group), and the hub test expects it.

## 0.1.15 - 2026-12-16 (allocated by pm-assist)

Docs: a fresh-eyes trial note for the 2026-12-16 round (capant and configurant fixed; antspawn, secretant and semanticant open). No site change.

## 0.1.14 - 2026-12-16 (allocated by pm-assist)

Tests and docs: card-rule mutation tests, live checks against the real registry (`npm run test:live`, run by the live-build workflow), a deploy draft and a fresh-eyes trial note. No site change.

## 0.1.13 - 2026-12-16 (allocated by pm-assist)

Dependencies: `css-what` pinned to ^8.1.0 through an npm override and `semver` moved to 7.8.6; `npm audit` reports nothing. No site change.

## 0.1.12 - 2026-12-16 (allocated by pm-assist)

Hub registry: AntSpawn card set to required (a valid not-ready card is on its main); the hub test now expects it among the required Ants.

## 0.1.11 - 2026-11-26 (allocated by pm-assist; CI only: portfolio workflow pinned to coderipper 467fd259, 0.48.1; no code change; not breaking)

## 0.1.10 - 2026-11-25 (allocated by pm-assist)

WebHostAnt hub entry: card set to required (easyants#12, supersedes #6); astro 7.4.7 lock rider.

## 0.1.9 - 2026-11-21

Hub registry: SemanticAnt added as a required entry (group foundations; pm-ants confirmed). Number allocated by pm-assist.

## 0.1.8 - 2026-11-21

ReleaseAnt card = required; canonical Apache-2.0 LICENSE-APACHE. Number allocated by pm-assist.

## 0.1.7 - 2026-11-20

SecretAnt card required (secretant 0.2.1 has the card); registry + hub test. Number allocated by pm-assist.

## 0.1.6 - 2026-11-19

Registry rows 1-3 (src/data/registry.toml) and ROADMAP; data only. Number allocated by pm-assist.

## 0.1.5 - 2026-11-16

CI only; number provisional until the PM stamps it at the gate (no version files touched).

- CI workflow: the advisory CodeRipper `portfolio` job moves to the shared workflow at coderipper c72a6e0 (0.47.5). No `.coderipper.toml` or rule-name references here, so the rule-id migration changed nothing.

## 0.1.4 - 2026-11-03

- Docs: `docs/AGENT-FILES-DESIGN.md`, the design note for generated and checked `llms.txt` and `SKILL.md` files (CireSnave 2026-11-03: "Agreed. It should be auto-generated so it stays up to date."). Design only.

## 0.1.3 - 2026-10-31

- Registry: HTTPAnt is `card = "required"` with `repo = "ThinkersJournal/httpant"` (CireSnave 2026-10-31, board 350: A, flip it now). Its crates are on crates.io since 0.5.19; the card, the example and the install link are read from the Ant's own repo on every build, and the build fails if the card is missing or invalid.

## 0.1.2 - 2026-10-29

Number provisional until the PM confirms at the gate.

- CI: `.nvmrc` pins Node 22.23.4 (was `22`, which the Ubuntu runners resolved to 22.23.3, below Astro's minimum), and `engines.node` requires >=22.23.4. Type check and Build on Ubuntu failed on `main` for this reason.

## 0.1.1 - 2026-10-28

Number provisional until the PM confirms at the gate.

- Card data now comes from each Ant's own repository on every build (CireSnave 2026-10-28), replacing the hub-held data files of 0.1.0: `easyants-card.toml` at the Ant's root plus the example file it names, read at one commit. The hub keeps only `src/data/registry.toml` (repositories and grouping).
- A missing, invalid or unreachable source fails the build, listing every failing Ant; nothing falls back to an older copy (`docs/CARD-FORMAT.md`, `src/lib/`).
- Every Ant is `pending` (coming row, text from the registry) until it adds its card file; the build warns when one appears. CapAnt, ConfigurAnt and PersistAnt therefore all sit in the coming row for now.
- `live-build.yml`: builds from the real repositories daily, on dispatch and on push to `main`. `ci.yml` builds and tests from fixture repositories (`tests/fixtures`).
- `tests/hub.spec.ts` replaces `tests/card-format.spec.ts`: a negative control per rule, and the GitHub source against a fake fetch.

## 0.1.0 - 2026-10-28

First PR; number provisional until the PM confirms at the gate.

- Astro static site, one page: the catch line, collapsed `<details>` cards for ConfigurAnt and PersistAnt, and a "coming" row for fifteen names (CapAnt as "Early release 0.0.7, not ready").
- Card data format, one TOML file per Ant (`docs/CARD-FORMAT.md`), checked at build time by `src/lib/card.ts`.
- Zero JavaScript and an enforced CSP (`public/_headers`), pinned by `tests/security.spec.ts`; axe accessibility with every card open; card-format tests with a negative control per rule.
- CI on Linux and Windows: type check, build, Playwright + axe, plus the advisory CodeRipper portfolio job (pinned to 83585ae, 0.10.0).
