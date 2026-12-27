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

## Round 2 (page2, built from 37abcb8's sources with real cards, 134 lines, fresh Sonnet reader, same prompt)

Re-read of round 1's edits: the AntSpawn "no link" entry is gone (the card now shows its project page); the caption entry persists in a smaller form (the reader now asks whether the examples are tested, not what the line means); the group-labels entry persists (l.112-133 "available Ants have no categories"); "Name reserved" (l.116) persists and is WebHostAnt's own `status_label`.

New entries, checked against the page text: the page is silent on these, so each is a true gap, but each is an addition to the page, not a fix to wrong text, and none is the hub's to answer alone: (a) what "Available now" means (published on crates.io); (b) who maintains the repositories and why two owners appear (ThinkersJournal, ciresnave); (c) minimum Rust version and stability per Ant (no card field carries either; 1 hit for a version number on the page); (d) no ETA or order for "Coming"; (e) how the Ants relate and whether they combine; (f) whether the shown examples are tested in CI. Ant-owned again: ConfigurAnt/PersistAnt/SemanticAnt/SageAnt/HTTPAnt/ReleaseAnt terms and examples (same cards as round 1, plus SemanticAnt `packs/en/number-words` source and SageAnt CLI install line, both new and card-owned).

Stop rule: verified hub-copy count 4 -> 6 (different kinds: round 2's are additions the page never promised). Not converged. **Stopped at round 2, not converged; round 2's own edits (none made after reading it) not re-read.** pm-ants to pick which of (a)-(f) go on the page; (f) needs a fact the hub does not hold (each Ant's CI), so it should not be claimed without a card field.

## Round 3 (page3, built from the sources of bd4488d, real cards, 134 lines, fresh Sonnet reader, same prompt)

Edits after round 2 were re-read: (a) "A card is here only if every crate it names was found on crates.io when this page was built": the reader took it as "published and installable", which is the intended meaning, so no entry remains on it. The AntSpawn link and caption edits from round 1 stay closed (no entry on the link; the caption entry is again only "are the examples tested", which is (f)).

Every other entry, checked against page3 and the pm-ants pick of 2026-12-27:

| Kind | Entries | Disposition |
|---|---|---|
| Declined by pm-ants pick | examples tested (f, no verified per-card fact; docs/README-CLAIMS.md P2); how Ants fit together (e, none found; P3); dates for Coming (d); version, stability, maintainers (b, c); getting started (by design) | not on the page |
| Ant-owned (already sent as FINDING) | jargon and example gaps on ConfigurAnt, PersistAnt, CapAnt, SecretAnt, SemanticAnt, SageAnt, HTTPAnt, ReleaseAnt; "Name reserved" and AntSpawn "(Windows)" wording (WebHostAnt, AntSpawn status_label) | routed |
| Hub copy, newly verified and fixable | 0 | |

Stop rule met: verified new hub-copy gaps 0, and round 2 and round 3 carry the same entries by kind (declined or Ant-owned, nothing the hub can fix and read from a source). Reader's one sentence again matches the intent. Converged for hub copy; the two named UNTESTED rows (O2, O3, and P2) stay open.
