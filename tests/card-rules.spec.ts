import { test, expect } from '@playwright/test';
import { parseCardFile, pickExample, langOf, cratesNamed, checkPublished, CARD_FILE, MAX_SENTENCE, MAX_EXAMPLE_LINES } from '../src/lib/card';
import { parseRegistry } from '../src/lib/registry';
import { githubSource, dirSource } from '../src/lib/sources';
import { loadCards } from '../src/lib/load';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Each rule parseCardFile states, driven directly, one assertion per rule. Every case is paired with
// a control (the same card minus the fault parses), so a refusal is the fault's doing, not the fixture's.
const READY = `name = "DemoAnt"
sentence = "Does one thing."
status = "ready"
install_url = "https://crates.io/crates/demo"
docs = "https://example.com/demo"
example_path = "examples/hello.rs"
`;
const NOT_READY = `name = "DemoAnt"
sentence = "Does one thing."
status = "not-ready"
status_label = "Early release"
`;
const refuses = (text: string, why: RegExp) => expect(() => parseCardFile(text, 'w')).toThrow(why);

test('controls: the base ready and not-ready cards parse', () => {
  expect(parseCardFile(READY, 'w').status).toBe('ready');
  expect(parseCardFile(NOT_READY, 'w').status).toBe('not-ready');
});

test('ready card: every required field and every format rule is enforced', () => {
  refuses(READY.replace('name = "DemoAnt"\n', ''), /`name`/);
  refuses(READY.replace('sentence = "Does one thing."\n', ''), /`sentence`/);
  refuses(READY.replace('Does one thing.', '   '), /`sentence`/);
  refuses(READY.replace('install_url = "https://crates.io/crates/demo"\n', ''), /`install_url`/);
  refuses(READY.replace('example_path = "examples/hello.rs"\n', ''), /`example_path`/);
  refuses(READY.replace('Does one thing.', 'one\\ntwo'), /one line/);
  refuses(READY.replace('Does one thing.', 'x'.repeat(MAX_SENTENCE + 1)), /limit is 160/);
  expect(parseCardFile(READY.replace('Does one thing.', 'x'.repeat(MAX_SENTENCE)), 'w').status).toBe('ready');
  refuses(READY.replace('examples/hello.rs', 'examples/has space.rs'), /under examples\/ or tests\//);
  refuses(READY.replace('examples/hello.rs', 'tests'), /under examples\/ or tests\//);
  refuses(READY + 'install_snippet = "a\\nb"\n', /one line/);
  refuses(READY + 'install_snippet = ""\n', /install_snippet/);
  expect(parseCardFile(READY + 'install_snippet = "cargo add demo"\n', 'w')).toMatchObject({ installSnippet: 'cargo add demo' });
  refuses(READY.replace('https://example.com/demo', 'ftp://example.com/demo'), /docs.*https/);
  refuses(READY.replace('https://example.com/demo', 'https://exa mple.com'), /docs.*https/);
});

test('example_lines: shape, type, bounds and order are each checked', () => {
  for (const bad of ['[1]', '[1, 2, 3]', '[0, 2]', '[1.5, 2]', '["1", 2]', '[-1, 2]', '[3, 2]', '"1-2"', '"ab"']) {
    refuses(READY + `example_lines = ${bad}\n`, /example_lines/);
  }
  expect(parseCardFile(READY + 'example_lines = [2, 2]\n', 'w')).toMatchObject({ exampleLines: [2, 2] });
});

test('not-ready card: its own rules, including each field a ready card carries', () => {
  refuses(NOT_READY.replace('status_label = "Early release"\n', ''), /status_label/);
  refuses(NOT_READY.replace('Early release', ' '), /status_label/);
  for (const f of ['install_url = "https://x.io"', 'install_snippet = "x"', 'example_path = "examples/a.rs"', 'example_lines = [1, 2]']) {
    refuses(NOT_READY + f + '\n', /not-ready card must not have/);
  }
  refuses(NOT_READY + 'docs = "http://x.io"\n', /docs.*https/);
  expect(parseCardFile(NOT_READY + 'docs = "https://x.io"\n', 'w')).toMatchObject({ docs: 'https://x.io' });
});

test('pickExample: range end, emptiness, script tag, CRLF and excerpt flag', () => {
  expect(() => pickExample('a\nb\n', [1, 3], 'w')).toThrow(/file has 2 lines/);
  expect(() => pickExample('   \n\t\n', undefined, 'w')).toThrow(/empty/);
  expect(() => pickExample('a\n< SCRIPT>x\n', undefined, 'w')).toThrow(/script/);
  expect(pickExample('a\r\nb\r\n', undefined, 'w')).toEqual({ code: 'a\nb', excerpt: false });
  expect(pickExample('a\nb\nc\n', [2, 3], 'w')).toEqual({ code: 'b\nc', excerpt: true });
  expect(pickExample('a\nb\n', [1, 2], 'w').excerpt).toBe(false);
});

// Mutation check (2026-12-16): each check in src/lib/card.ts was disabled in turn; 26 of 27 mutants fail this file
// plus hub.spec.ts. The survivor, `picked.length === 0` in pickExample, is equivalent: [] is also caught by the
// `every blank` test beside it, and an empty range is refused earlier by the range-end check.

// Widened 2026-12-23: a workspace member's examples/ and tests/ count, one level under crates/.
const at = (path: string) => READY.replace('examples/hello.rs', path);

test('example_path: a workspace member\'s examples/ and tests/ are accepted', () => {
  for (const ok of ['crates/demo-client/examples/hello.rs', 'crates/demo_core/tests/smoke.rs']) {
    expect(parseCardFile(at(ok), 'w')).toMatchObject({ examplePath: ok });
  }
});

test('example_path: anything else under or beside crates/ is refused', () => {
  for (const bad of ['crates/demo/src/lib.rs', 'crates/demo/src/examples/x.rs', 'crates/a/b/examples/x.rs', 'crates/examples/x.rs.d/y', 'crates/x.rs', 'other/demo/examples/x.rs', 'reference/demo/tests/x.rs', '/crates/demo/examples/x.rs']) {
    refuses(at(bad), /under examples\/ or tests\//);
  }
});

test('example_path: a `..` cannot escape the allowed folders', () => {
  for (const bad of ['../examples/x.rs', 'crates/../examples/x.rs', 'examples/../src/lib.rs', 'crates/demo/examples/../src/lib.rs', 'crates/demo/tests/../../../x.rs']) {
    refuses(at(bad), /under examples\/ or tests\//);
  }
});

// Added 2026-12-24 for Stryker survivors: rules no assertion reached.
test('https fields must START with https://, and surrounding spaces are trimmed', () => {
  refuses(READY.replace('https://example.com/demo', 'http://a.example/https://b'), /docs.*https/);
  expect(parseCardFile(READY.replace('"DemoAnt"', '" DemoAnt "'), 'w').name).toBe('DemoAnt');
});

test('pickExample: a blank line among code is kept, and all trailing newlines are dropped', () => {
  expect(pickExample('a\n\nb\n\n\n', undefined, 'w')).toEqual({ code: 'a\n\nb', excerpt: false });
});

test('langOf: each known extension, and text for anything else', () => {
  expect(['a.rs', 'a.toml', 'a.sh', 'a.py', 'a.js', 'a.ts', 'a.zz', 'Makefile'].map(langOf)).toEqual(
    ['rust', 'toml', 'shell', 'python', 'javascript', 'typescript', 'text', 'text']);
});

const GROUP = '[[group]]\nid = "g"\ntitle = "G"\n';
const ANT = '[[ant]]\nslug = "demo"\nname = "DemoAnt"\ngroup = "g"\nrepo = "o/demo"\ncard = "required"\n';

test('registry: group, slug, name, repo, ref and pending-text rules, each with the base as control', () => {
  const bad = (text: string, why: RegExp) => expect(() => parseRegistry(text)).toThrow(why);
  expect(parseRegistry(GROUP + ANT).ants).toHaveLength(1);
  bad(GROUP, /at least one \[\[ant\]\]/);
  for (const id of ['"g x"', '"g-"', '"-g"', '1']) bad(GROUP.replace('"g"', id) + ANT, /group #1: `id`/);
  for (const t of ['" "', '1']) bad(GROUP.replace('"G"', t) + ANT, /`title`/);
  bad(GROUP + GROUP + ANT, /duplicate group id g/);
  for (const sl of ['"demo "', '"-demo"', '1']) bad(GROUP + ANT.replace('"demo"', sl), /ant #1: `slug`/);
  for (const n of ['" "', '1']) bad(GROUP + ANT.replace('"DemoAnt"', n), /`name`/);
  bad(GROUP + ANT.replace('group = "g"', 'group = 1'), /`group`/);
  for (const r of ['"o/demo/x"', '"x y/o/demo"', '"o/demo x"', '1']) bad(GROUP + ANT.replace('"o/demo"', r), /owner\/name/);
  bad(GROUP + ANT + 'ref = 1\n', /`ref` must be/);
  const pending = GROUP + ANT.replace('required', 'pending');
  expect(parseRegistry(pending + 'ref = "v1"\nsentence = "s"\nstatus_label = "l"\n').ants[0].ref).toBe('v1');
  bad(pending + 'sentence = " "\nstatus_label = "l"\n', /needs `sentence`/);
  bad(pending + 'sentence = "s"\nstatus_label = 1\n', /needs `status_label`/);
});

test('githubSource: only an exact 40-hex answer is a commit SHA; HTTP 500 is retried once', async () => {
  const sha = 'a'.repeat(40);
  const answering = (statuses: number[], body: string) => {
    let n = 0;
    return githubSource({ fetchImpl: async () => { const status = statuses[Math.min(n++, statuses.length - 1)]; return { status, ok: status < 300, text: async () => body }; } });
  };
  expect(await answering([200], sha).resolve('o/r', 'HEAD')).toBe(sha); // control
  for (const body of ['x' + sha, sha + 'x', sha + 'a']) await expect(answering([200], body).resolve('o/r', 'HEAD')).rejects.toThrow(/not a commit SHA/);
  expect(await answering([500, 200], 'ok').file('o/r', sha, 'x')).toBe('ok');
});

// ---- what a card installs (cratesNamed, checkPublished) --------------------------------------------------
const URL_ = 'https://example.com/get';
const named = (snippet: string, url = URL_) => cratesNamed(url, snippet, 'w').map((c) => (c.version ? `${c.name}@${c.version}` : c.name));

test('the card file has the documented name', () => expect(CARD_FILE).toBe('easyants-card.toml'));

test('cratesNamed: a flag that takes a value never has that value read as a crate', () => {
  for (const f of ['--features', '-F', '--rename', '--package', '-p', '--target', '--registry', '--manifest-path', '--root', '--bin', '--example', '--profile', '--jobs', '-j']) {
    expect(named(`cargo add ${f} val demo`), f).toEqual(['demo']);
    expect(named(`cargo add ${f}=val demo`), `${f}=`).toEqual(['demo']);
  }
  expect(named('cargo add --dev demo other')).toEqual(['demo', 'other']);
});

test('cratesNamed: only cargo add and cargo install count, with or without a +toolchain', () => {
  expect(named('cargo +stable add demo')).toEqual(['demo']);
  expect(named('cargo install demo; cargo add other')).toEqual(['demo', 'other']);
  for (const other of ['cargo run demo', 'pip install demo', 'npm add demo', 'echo cargo add demo', '']) expect(named(other), other).toEqual([]);
  expect(cratesNamed(URL_, undefined, 'w')).toEqual([]);
});

test('cratesNamed: the install_url counts only when it is a crates.io page', () => {
  expect(named('', 'https://crates.io/crates/demo')).toEqual(['demo']);
  expect(named('', 'https://crates.io/crates/demo/1.0.0')).toEqual(['demo@1.0.0']);
  expect(named('', 'https://example.com/?u=https://crates.io/crates/demo')).toEqual([]);
});

test('cratesNamed: versions, and the arguments it refuses', () => {
  expect(named('cargo install demo --vers 1.0.0')).toEqual(['demo@1.0.0']);
  expect(() => named('cargo add demo --path ../demo')).toThrow(/not use --path/);
  for (const bad of ['demo/x', '!demo', 'demo!', 'demo@']) expect(() => named(`cargo add ${bad}`), bad).toThrow(/not a crate name/);
});

test('checkPublished: a leading ^ = or ~ is ignored, and nothing else is', () => {
  for (const ok of ['^1.2', '=1.2.3', '~1.2']) expect(() => checkPublished({ name: 'd', version: ok }, ['1.2.3'], 'w'), ok).not.toThrow();
  expect(() => checkPublished({ name: 'd', version: '1.2^' }, ['1.2.3'], 'w')).toThrow(/not a published version/);
});

test('registry: a `repo` written as a list is refused', () => {
  expect(() => parseRegistry(GROUP + ANT.replace('"o/demo"', '["o/demo"]'))).toThrow(/owner\/name/);
});

test('loader: a card carries its group title, and an error names the commit it read', async () => {
  const source = { resolve: async () => 'abcdef0123'.repeat(4), file: async () => null, versions: async () => null };
  const reg = parseRegistry(GROUP + ANT.replace('required', 'pending') + 'sentence = "s"\nstatus_label = "l"\n');
  expect((await loadCards(reg, source)).cards[0].groupTitle).toBe('G');
  await expect(loadCards(parseRegistry(GROUP + ANT), source)).rejects.toThrow('o/demo/easyants-card.toml @ abcdef0: missing');
});

test('githubSource: sends the headers GitHub needs, and no Authorization without a token', async () => {
  const seen: (Record<string, string> | undefined)[] = [];
  const src = githubSource({ fetchImpl: async (_u, i) => { seen.push(i?.headers); return { status: 200, ok: true, text: async () => 'a'.repeat(40) }; } });
  await src.resolve('o/r', 'HEAD');
  await src.file('o/r', 'a'.repeat(40), 'x');
  expect(seen[0]).toEqual({ Accept: 'application/vnd.github.sha', 'User-Agent': 'easyants-hub' });
  expect(seen[1]).toEqual({ 'User-Agent': 'easyants-hub' });
});

test('dirSource: reads the fixture layout; missing is null, any other read error throws', async ({}, testInfo) => {
  const root = testInfo.outputPath('repos');
  mkdirSync(join(root, 'o', 'r', 'files', 'adir'), { recursive: true });
  mkdirSync(join(root, '_index', 'adir'), { recursive: true });
  writeFileSync(join(root, 'o', 'r', 'SHA'), 'abc\n');
  writeFileSync(join(root, 'o', 'r', 'files', 'a.txt'), 'hi');
  writeFileSync(join(root, '_index', 'demo'), '1.0.0\n\n1.1.0\n');
  const src = dirSource(root);
  expect(await src.resolve('o/r', 'HEAD')).toBe('abc');
  await expect(src.resolve('o/none', 'HEAD')).rejects.toThrow(/fixture repository o\/none does not exist/);
  expect(await src.file('o/r', 'abc', 'a.txt')).toBe('hi');
  expect(await src.file('o/r', 'abc', 'none')).toBeNull();
  await expect(src.file('o/r', 'abc', 'adir')).rejects.toThrow(/EISDIR/);
  expect(await src.versions('demo')).toEqual(['1.0.0', '1.1.0']);
  expect(await src.versions('none')).toBeNull();
  await expect(src.versions('adir')).rejects.toThrow(/EISDIR/);
  rmSync(root, { recursive: true });
});

test('cratesNamed and friends: repeated spaces, `--version=`, a padded group title, and the index request header', async () => {
  expect(named('cargo  add   demo')).toEqual(['demo']);
  expect(named('cargo install demo --version=1.0.0')).toEqual(['demo@1.0.0']);
  expect(parseRegistry(GROUP.replace('"G"', '" G "') + ANT).groups[0].title).toBe('G');
  let headers: Record<string, string> | undefined;
  await githubSource({ fetchImpl: async (_u, i) => { headers = i?.headers; return { status: 404, ok: false, text: async () => '' }; } }).versions('demo');
  expect(headers).toEqual({ 'User-Agent': 'easyants-hub' });
});

// ---- Stryker run 10 (2026-12-25, tree 7ea0c85, `card-rules` + `hub` specs only): 768 mutants, 749 killed, 1 timeout, 18 survived ----
// Run 7's claim that load.ts:85 is killed was WRONG and is withdrawn: run 10 left it alive. Cards reach the sort in registry
// order and the sort is stable, so the ant-rank key (load.ts:84-85) adds nothing; the test below pins the group key only.
// EQUIVALENT, reasoned not proven: card.ts:76 (`undefined` coerces to "undefined", no newline), card.ts:114 (with no
// `lines`, picked is all, so `picked.length < all.length` is false anyway), card.ts:118 and :131 (the fallback is never
// matched), load.ts:81 (a failed source throws before this line), load.ts:84 and :85 (above), registry.ts:57 (a non-string
// group is not in the id set, so it still fails), sources.ts:24 (`last` is set before it is read), sources.ts:94 (empty
// pieces are filtered). card.ts:141 `i--` times out (an infinite loop), which counts as detected only because the
// unmutated suite does not hang.
// NOT COVERED: ants.ts:12 (the `token` option) and ants.ts:15-16 (two build log lines) run only when the module loads in
// `astro build`, which imports `registry.toml?raw` and cannot be loaded from a Playwright spec; the build and site specs
// cover the path with fixtures, but Stryker's command does not run them. The log lines are not a claim.
// The message tests below pin the user-facing wording Stryker found unpinned (card.ts:110, registry.ts:31 and :55).

test('messages: the example-too-long hint appears only when no lines were chosen, and the TOML and ant-name errors say where', () => {
  const long = Array.from({ length: MAX_EXAMPLE_LINES + 1 }, (_, i) => `line ${i}`).join('\n');
  expect(() => pickExample(long, undefined, 'w')).toThrow(`the example is ${MAX_EXAMPLE_LINES + 1} lines, the limit is ${MAX_EXAMPLE_LINES} (set \`example_lines\` to show part of the file)`);
  expect(() => pickExample(long, [1, MAX_EXAMPLE_LINES + 1], 'w')).toThrow(new RegExp(`the limit is ${MAX_EXAMPLE_LINES}$`));
  expect(() => parseRegistry('not = [valid')).toThrow(/not valid TOML \(.{2,}\)/);
  refuses('not = [valid', /not valid TOML \(.{2,}\)/); // card.ts:52, the first line of the parser message, not its first character
  expect(() => parseRegistry(GROUP + ANT.replace('"DemoAnt"', '" "'))).toThrow(/registry: ant demo: `name` must be a non-empty string/);
});

test('loader: the page order is group by group, each in registry order, even when the registry interleaves the groups', async () => {
  const source = { resolve: async () => 'abcdef0123'.repeat(4), file: async () => null, versions: async () => null };
  const ant = (slug: string, group: string) => `[[ant]]\nslug = "${slug}"\nname = "${slug}Ant"\ngroup = "${group}"\nrepo = "o/${slug}"\ncard = "pending"\nsentence = "s"\nstatus_label = "l"\n`;
  const groups = '[[group]]\nid = "g1"\ntitle = "One"\n[[group]]\nid = "g2"\ntitle = "Two"\n';
  // Interleaved on purpose: only the group key moves anything, the order inside a group is the registry's.
  const reg = parseRegistry(groups + ant('c', 'g1') + ant('b', 'g2') + ant('a', 'g1') + ant('e', 'g2') + ant('d', 'g1'));
  expect((await loadCards(reg, source)).cards.map((c) => c.slug)).toEqual(['c', 'a', 'd', 'b', 'e']);
});

test('githubSource: with no fetchImpl it uses the global fetch, and a failed file read names a 7-character commit', async () => {
  const real = globalThis.fetch;
  const sha = 'abcdef0123'.repeat(4);
  let asked = '';
  globalThis.fetch = (async (u: string) => { asked = String(u); return { status: 403, ok: false, text: async () => '' }; }) as unknown as typeof fetch;
  try {
    await expect(githubSource().file('o/r', sha, 'x')).rejects.toThrow('o/r/x @ abcdef0 could not be read (HTTP 403)');
    expect(asked).toBe(`https://raw.githubusercontent.com/o/r/${sha}/x`);
  } finally {
    globalThis.fetch = real;
  }
});

// Stryker run 12 survivors that a test can kill (card.ts:55, load.ts:79, sources.ts:47): each is a message
// detail that only shows with two items, or with an answer longer than a SHA.
test('messages: several unknown fields are listed comma-separated', () => {
  refuses(READY + 'foo = 1\nbar = 2\n', /unknown field\(s\): foo, bar/);
});

test('loader: several failing Ants are each listed on their own line', async () => {
  const source = { resolve: async () => 'abcdef0123'.repeat(4), file: async () => null, versions: async () => null };
  const reg = parseRegistry(GROUP + ANT + ANT.replace('"demo"', '"demo2"').replace('o/demo', 'o/demo2'));
  await expect(loadCards(reg, source)).rejects.toThrow(/2 of 2 Ant source\(s\) failed[^]*\n - demo: o\/demo\/easyants-card\.toml @ abcdef0: missing[^]*\n - demo2: o\/demo2\//);
});

test('githubSource: a wrong answer is quoted only up to 40 characters', async () => {
  const body = 'a'.repeat(40) + 'TAIL';
  const src = githubSource({ fetchImpl: async () => ({ status: 200, ok: true, text: async () => body }) });
  await expect(src.resolve('o/r', 'HEAD')).rejects.toThrow(`GitHub answered ${JSON.stringify('a'.repeat(40))}, not a commit SHA`);
});

// ---- docs agree: a not-ready card may be a crate that is not published yet (pm-ants ruling 2026-12-27) ---------------
test('the format file and the README both say a not-ready card covers a crate that is not published yet', () => {
  const format = readFileSync(join(process.cwd(), 'docs', 'CARD-FORMAT.md'), 'utf8').replace(/\s+/g, ' ');
  const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8').replace(/\s+/g, ' ');
  expect(format).toContain('published or not');
  expect(readme).toContain('not published yet');
  // control: the old wording that limited not-ready to published crates is gone from the format file
  expect(format).not.toContain('(a published crate that is not ready for developer use)');
  // and the loader agrees with the words: a not-ready card never asks crates.io anything
  expect(() => parseCardFile('name = "X"\nsentence = "s"\nstatus = "not-ready"\nstatus_label = "Not released yet"\n', 'w')).not.toThrow();
});
