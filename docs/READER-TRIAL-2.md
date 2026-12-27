# Reader trial 2: the built landing page with real cards

Built 2026-12-27 from feat/claims-census (cd69f9b + one docs commit) with `GITHUB_TOKEN` against the real repositories: `[easyants] 19 Ants from their own repositories`, 8 `<details>` cards ready. Reader: one fresh Sonnet subagent (`model: sonnet`), given only the page text (133 numbered lines, tags stripped, link targets kept), nothing else. Round 1 of N; edits not yet made, so no re-read.

## Round 1: 15 entries (recounted 2026-12-27 from the reader's report; the first draft said 13 and 6 Ant-owned), classified by kind (verified against the page text, same file the reader had)

| Kind | Entries | Verdict |
|---|---|---|
| Reader artefact (text extraction cannot show `<details>` opening) | line 3 "nothing visibly expands" | not a page gap |
| Hub copy gap, ours to fix | `Excerpt from <owner>/<repo>/<file> @ <sha>` is never explained (who maintains it, that it is the tested file at that commit); "Name reserved, not released" (l.116) vs "Not released yet, nothing to install" (l.112) differ with no explanation; AntSpawn "build it from the repository" (l.132) has no link; group names appear after each coming card but not on ready cards | verified true on the page: 4 |
| Ant-owned content (card sentence or example; owner = that Ant's lane) | ConfigurAnt: TOML schema unexplained (l.5-18), example is defaults only (l.13); PersistAnt: `capability`, `Durability::Volatile` undefined (l.19-32); CapAnt: relation to PersistAnt unstated (l.33-46); SecretAnt: "example only" KDF params, no threat model (l.47-60); SemanticAnt: `packs`, "negation cues" undefined, output not shown (l.61-73); SageAnt: MemoryStore vs "durable", `chunk`, `tombstone` (l.74-86); HTTPAnt: "on the web library you choose" names no backend (l.87-100); ReleaseAnt: what it adds over `cargo publish`, "dry run" comment (l.101-108) | verified present on the page: 9 entries over 8 cards |
| By design | no getting-started path (l.133 "front door") | a choice for pm-ants/CireSnave, not a defect: 1 |

Reader's one-sentence summary: "a catalog of small, separate Rust crates for common jobs, some released, many planned" — matches the intent. Its next step: pick an Ant, `cargo add`, open the GitHub page for real docs.

Stop rule: not met (verified count is 4, not 0). Round 2 follows the hub-copy edits; until then: round 1 of N, not converged.

## Hub-copy edits after round 1 (feat/claims-census)

1. Caption: one line under "Available now" says each example is a file from the Ant's own repository as it was at the commit named under it (site.spec.ts, new test).
2. AntSpawn "no link": the coming row dropped the card's `docs` link (`docs` was loaded and never rendered). A coming card now shows "<name> project page" when its card names one; the status and group labels stay plain text (site.spec.ts coming-row test rewritten: no buttons, one project-page link on the EarlyAnt fixture, none inside .status or .group). Full suite 80 passed.
3. "Name reserved, not released" (WebHostAnt) vs "Not released yet, nothing to install": the wording is each Ant's own `status_label`, read from its card (WebHostAnt `easyants-card.toml` at origin/main), not hub copy: reclassified Ant-owned (WebHostAnt, with AntSpawn's long label). Not edited here.
4. Groups printed after coming cards only: not changed in round 1 (a ready card has no group line today); decide in round 2 by whether the reader still trips on it.
