import { test, expect } from '@playwright/test';
import { parseCardFile, pickExample, MAX_SENTENCE } from '../src/lib/card';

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
