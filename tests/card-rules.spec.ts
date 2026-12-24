import { test, expect } from '@playwright/test';
import { parseCardFile, pickExample, langOf, MAX_SENTENCE } from '../src/lib/card';
import { parseRegistry } from '../src/lib/registry';
import { githubSource } from '../src/lib/sources';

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
