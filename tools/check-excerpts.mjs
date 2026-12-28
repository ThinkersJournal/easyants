#!/usr/bin/env node
// Compile each READY card's example file against the PUBLISHED crate, in a scratch project.
// Usage: node tools/check-excerpts.mjs [card.toml ...]   (default: every docs/card-drafts/*.toml with status "ready")
//        node tools/check-excerpts.mjs --self-test       (known-bad: calls a method that does not exist; must FAIL)
// The whole example file is compiled (the shown lines are a range of it), with the card's own `install_snippet` adding
// the dependencies. Fetches the file from the repo in `docs` with `gh api`; set EXAMPLE_REF to read a ref other than the
// default branch. Cargo runs through tools/build-slot.py. A card whose file needs something the snippet does not add
// FAILS, which is the point: the card must tell a developer everything the shown lines need.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'smol-toml';

const SLOT = process.env.BUILD_SLOT ?? 'C:/Projects/tools/build-slot.py';
const cargo = (cwd, args) => spawnSync('python', [SLOT, '--', 'cargo', ...args], { cwd, encoding: 'utf8' });

// `install_snippet` may chain `cargo add` commands with `&&` (for example a `cargo add --dev ...` for what the whole
// example file also uses); each is run in order. Returns one argument list per command, the leading `cargo` dropped.
export function addCommands(snippet) {
  return snippet.split('&&').map((c) => {
    const words = c.trim().split(/\s+/);
    if (words[0] !== 'cargo' || words[1] !== 'add') throw new Error(`install_snippet is not a chain of \`cargo add\`: ${snippet}`);
    return words.slice(1);
  });
}

function check(label, source, snippet) {
  const dir = mkdtempSync(join(tmpdir(), 'ant-excerpt-'));
  try {
    const init = spawnSync('cargo', ['init', '--bin', '--name', 'excerpt', '--quiet', dir], { encoding: 'utf8' });
    if (init.status !== 0) return { label, ok: false, why: `cargo init: ${init.stderr}` };
    // As an EXAMPLE, so `cargo add --dev` crates are visible to it as they are in the Ant's own repository.
    mkdirSync(join(dir, 'examples'));
    writeFileSync(join(dir, 'examples', 'excerpt.rs'), source);
    for (const args of addCommands(snippet)) {
      const add = cargo(dir, args);
      if (add.status !== 0) return { label, ok: false, why: `cargo ${args.join(' ')} (published crate): ${add.stderr || add.stdout}` };
    }
    const build = cargo(dir, ['check', '--examples', '--quiet']);
    return { label, ok: build.status === 0, why: build.status === 0 ? '' : build.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function fetchExample(card) {
  const m = /github\.com\/([^/]+\/[^/]+?)\/?$/.exec(card.docs ?? '');
  if (!m) throw new Error(`cannot read the repo from docs=${card.docs}`);
  const ref = process.env.EXAMPLE_REF ? `?ref=${process.env.EXAMPLE_REF}` : '';
  return execFileSync('gh', ['api', '-H', 'Accept: application/vnd.github.raw', `repos/${m[1]}/contents/${card.example_path}${ref}`], { encoding: 'utf8' });
}

// Only when run as a script: a test importing `addCommands` must not start cargo.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--self-test') {
    // Positive control first (compiles), then the known-bad (must not).
    const good = check('control: known-good', 'fn main() { println!("{}", serde_json::json!({"a": 1})); }', 'cargo add serde_json');
    const bad = check('known-bad: nonexistent method', 'fn main() { println!("{}", serde_json::json!({"a": 1}).no_such_method_here()); }', 'cargo add serde_json');
    console.log(`control ok=${good.ok} (want true); known-bad ok=${bad.ok} (want false)`);
    process.exit(good.ok && !bad.ok ? 0 : 1);
  }

  const files = process.argv.slice(2).length
    ? process.argv.slice(2)
    : readdirSync('docs/card-drafts').filter((f) => f.endsWith('.toml')).map((f) => join('docs/card-drafts', f));
  let failed = 0, ran = 0;
  for (const f of files) {
    const card = parse(readFileSync(f, 'utf8'));
    if (card.status !== 'ready') { console.log(`skip  ${f} (${card.status})`); continue; }
    ran++;
    const r = check(card.name, fetchExample(card), card.install_snippet);
    console.log(`${r.ok ? 'ok   ' : 'FAIL '} ${card.name} ${card.example_path}`);
    if (!r.ok) { failed++; console.log(r.why.split('\n').slice(0, 25).join('\n')); }
  }
  console.log(`${ran} ready card(s) compiled, ${failed} failed (of ${files.length} file(s))`);
  process.exit(failed ? 1 : 0);
}
