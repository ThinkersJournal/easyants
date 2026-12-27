# Narrow Haiku check of the new wording (ROADMAP row 7, 2026-12-27)

One model (Haiku, `model: haiku`), one page (the built landing page of 2026-12-27, real cards, 134 numbered lines of text), four questions about four phrases: "Not released yet, nothing to install"; "A card is here only if every crate it names was found on crates.io when this page was built"; the caption line and its explaining sentence; the "project page" link under a Coming card. Narrow by design: it says nothing about the rest of the page or about other readers.

| Phrase | Reader's answer | Kind | Verified against the page text |
|---|---|---|---|
| "Not released yet, nothing to install" | read as the Ant's status: cannot be used today | no gap | the line follows the description on the page, as the reader said |
| "found on crates.io when this page was built" | each Available card names crates that existed at build time; says nothing about compiling or the current version | no gap (reads as intended) | true: the build's published-version check, docs/README-CLAIMS.md P1 |
| "Each example is a file ..." vs the caption "Excerpt from ..." | "the two sentences conflict: an excerpt, but also a file" | hub wording gap, verified: the caption says "Excerpt from" when only some lines are shown | fixed on this branch: "taken from a file in that Ant's own repository, as it was at the commit named under it"; site.spec.ts string updated |
| "project page" under a Coming card | goes to the GitHub repository; the page does not say what is there | not changed: the target is the card's own `docs` URL (any https link), so "GitHub" is not always true | open, by choice |
| "built" | the page gives no build date | not changed: a date is an addition, not a fix | open, by choice |
| two repository owners (ThinkersJournal, ciresnave) on captions | unexplained | declined earlier (pm-ants pick (b)) | not on the page |

Verified hub-wording gaps: 1, fixed. Re-read of the fix: not done (one model, one page, one pass, as asked); a second pass would be a new reader.
