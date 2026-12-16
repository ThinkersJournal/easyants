# Fresh-eyes trial of the hub, 2026-12-16

One Sonnet subagent read the live-built `dist/index.html` (real registry, main 640fa16) as a first-time visitor. It read
the HTML and two source files; it did not open the page in a browser or check links (the live checks do that). One
reader, so these are leads, not measurements. The catch line and card design are CireSnave's, so none of the page-copy
items are changed here; they are for him or the PM to take or leave.

## Owned by an Ant's own card (that Ant's lane fixes its `easyants-card.toml` / example)

- AntSpawn, CapAnt `status_label`: "Early release, not ready: crates.io holds only a 0.0.0 placeholder" and
  "...fresh-eyes trial passed but unpublished fixes pending" read as internal jargon, sit under "Coming" yet say "Early release".
- SemanticAnt example begins "Run from the repository root: cargo run -p semanticant-examples ..."; it does not work from the
  `cargo add` line beside it.
- SecretAnt example has no `use`/`fn main` (excerpt without saying so); its install snippet pins `@0.2.1`, the others do not.
- ConfigurAnt example excerpt ends at an `assert_eq!` with no closing brace.
- ReleaseAnt's snippet is `cargo install` (a CLI) while the others are `cargo add`; fine, but unexplained.

## Page copy and layout (CireSnave's design; a decision, not a defect)

1. Intro does not define "Ants" or say what to do first ("pick one, open its card, `cargo add`").
2. "Coming" mixes "name reserved, nothing to install" with real early releases; "Name reserved, not released" may read as vapourware.
3. "Install X" link beside a `cargo add` snippet looks redundant; "X on crates.io" would say where it goes.
4. Card source caption `owner/repo/path @ sha` shows inconsistent owners (ThinkersJournal vs ciresnave) and a hash that means
   nothing to a newcomer; it could link to the file.
5. Group labels appear only on Coming cards; the "Available now" order has no visible logic.
6. Collapsed `<details>` have no stated affordance beyond "Open a card to see a short example".

Not found: factual contradictions in the page beyond the two status labels above.
