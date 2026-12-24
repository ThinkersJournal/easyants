// The card file every Ant carries at the root of its own repository (docs/CARD-FORMAT.md). This
// module is pure (no Astro, no filesystem, no network) so tests/hub.spec.ts can drive it directly.
// A file that breaks the format throws with where it came from and why; the loader collects every
// such failure and fails the build, it never substitutes a copy.
import { parse } from 'smol-toml';

export const CARD_FILE = 'easyants-card.toml';
export const MAX_EXAMPLE_LINES = 10;
export const MAX_SENTENCE = 160;
// An example comes from a file the Ant's own CI compiles or runs: `cargo test` builds everything under
// examples/ and tests/, and `cargo test --workspace` does the same for each member in crates/<name>/.
// A path elsewhere is refused, so the text cannot be retyped prose. The hub cannot see the Ant's CI:
// whoever adds the card checks that it compiles that path (docs/CARD-FORMAT.md).
export const EXAMPLE_PATH = /^(crates\/[A-Za-z0-9_-]+\/)?(examples|tests)\/[A-Za-z0-9._\/-]+$/;

export type CardFile =
  | {
      status: 'ready';
      name: string;
      sentence: string;
      installUrl: string;
      installSnippet?: string;
      docs: string;
      examplePath: string;
      exampleLines?: [number, number];
    }
  | { status: 'not-ready'; name: string; sentence: string; statusLabel: string; docs?: string };

const fail = (where: string, why: string): never => {
  throw new Error(`${where}: ${why}`);
};

function str(t: Record<string, unknown>, key: string, where: string): string {
  const v = t[key];
  if (typeof v !== 'string' || v.trim() === '') fail(where, `\`${key}\` must be a non-empty string`);
  return (v as string).trim();
}

function https(t: Record<string, unknown>, key: string, where: string): string {
  const v = str(t, key, where);
  if (!/^https:\/\/[^\s]+$/.test(v)) fail(where, `\`${key}\` must be an https URL, got ${JSON.stringify(v)}`);
  return v;
}

const KNOWN = ['name', 'sentence', 'status', 'status_label', 'install_url', 'install_snippet', 'docs', 'example_path', 'example_lines'];

export function parseCardFile(text: string, where: string): CardFile {
  let t: Record<string, unknown>;
  try {
    t = parse(text);
  } catch (e) {
    return fail(where, `not valid TOML (${(e as Error).message.split('\n')[0]})`);
  }
  const unknown = Object.keys(t).filter((k) => !KNOWN.includes(k));
  if (unknown.length > 0) fail(where, `unknown field(s): ${unknown.join(', ')}`);
  const name = str(t, 'name', where);
  const sentence = str(t, 'sentence', where);
  if (sentence.length > MAX_SENTENCE) fail(where, `\`sentence\` is ${sentence.length} characters, the limit is ${MAX_SENTENCE}`);
  if (/\n/.test(sentence)) fail(where, '`sentence` must be one line');

  if (t.status === 'ready') {
    for (const k of ['status_label']) if (t[k] !== undefined) fail(where, `a ready card must not have \`${k}\``);
    const examplePath = str(t, 'example_path', where);
    if (!EXAMPLE_PATH.test(examplePath) || examplePath.includes('..')) {
      fail(where, `\`example_path\` must be a file under examples/ or tests/, or crates/<name>/examples/ or crates/<name>/tests/ (what the Ant's CI compiles), got ${JSON.stringify(examplePath)}`);
    }
    let exampleLines: [number, number] | undefined;
    if (t.example_lines !== undefined) {
      const l = t.example_lines;
      if (!Array.isArray(l) || l.length !== 2 || !l.every((n) => Number.isInteger(n) && n >= 1) || (l[0] as number) > (l[1] as number)) {
        fail(where, '`example_lines` must be [first, last], 1-based, inclusive, first <= last');
      }
      exampleLines = [(l as number[])[0], (l as number[])[1]];
    }
    const snippet = t.install_snippet === undefined ? undefined : str(t, 'install_snippet', where);
    if (snippet !== undefined && /\n/.test(snippet)) fail(where, '`install_snippet` must be one line');
    return {
      status: 'ready',
      name,
      sentence,
      installUrl: https(t, 'install_url', where),
      installSnippet: snippet,
      docs: https(t, 'docs', where),
      examplePath,
      exampleLines,
    };
  }
  if (t.status === 'not-ready') {
    for (const k of ['install_url', 'install_snippet', 'example_path', 'example_lines']) {
      if (t[k] !== undefined) fail(where, `a not-ready card must not have \`${k}\``);
    }
    return {
      status: 'not-ready',
      name,
      sentence,
      statusLabel: str(t, 'status_label', where),
      docs: t.docs === undefined ? undefined : https(t, 'docs', where),
    };
  }
  return fail(where, '`status` must be "ready" or "not-ready"');
}

// The text shown on a card, taken from the example file. With `lines`, only that inclusive range.
export function pickExample(text: string, lines: [number, number] | undefined, where: string): { code: string; excerpt: boolean } {
  const all = text.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n');
  const picked = lines ? all.slice(lines[0] - 1, lines[1]) : all;
  if (lines && lines[1] > all.length) fail(where, `\`example_lines\` ends at ${lines[1]} but the file has ${all.length} lines`);
  if (picked.length === 0 || picked.every((l) => l.trim() === '')) fail(where, 'the example is empty');
  if (picked.length > MAX_EXAMPLE_LINES) {
    fail(where, `the example is ${picked.length} lines, the limit is ${MAX_EXAMPLE_LINES}${lines ? '' : ' (set `example_lines` to show part of the file)'}`);
  }
  const code = picked.join('\n');
  if (/<\s*script/i.test(code)) fail(where, 'the example must not contain a script tag');
  return { code, excerpt: lines !== undefined && picked.length < all.length };
}

const LANGS: Record<string, string> = { rs: 'rust', toml: 'toml', sh: 'shell', py: 'python', js: 'javascript', ts: 'typescript' };
export const langOf = (path: string): string => LANGS[path.split('.').pop() ?? ''] ?? 'text';

// The crates a ready card tells a developer to install: the crate behind a crates.io `install_url`, and every
// crate a `cargo add` / `cargo install` in `install_snippet` names, with the version if it pins one. The loader
// checks each against the registry, so a card cannot promise something that is not published.
export type CrateRef = { name: string; version?: string };

const TAKES_VALUE = ['--features', '-F', '--rename', '--package', '-p', '--target', '--registry', '--manifest-path', '--root', '--bin', '--example', '--profile', '--jobs', '-j'];

export function cratesNamed(installUrl: string, snippet: string | undefined, where: string): CrateRef[] {
  const refs: CrateRef[] = [];
  const page = /^https:\/\/crates\.io\/crates\/([A-Za-z0-9_-]+)(?:\/([^/?#]+))?/.exec(installUrl);
  if (page) refs.push({ name: page[1], version: page[2] });
  for (const command of (snippet ?? '').split(/&&|;/)) {
    const [cargo, ...rest] = command.trim().split(/\s+/);
    const args = rest[0]?.startsWith('+') ? rest.slice(1) : rest;
    if (cargo !== 'cargo' || (args[0] !== 'add' && args[0] !== 'install')) continue;
    const named: CrateRef[] = [];
    let version: string | undefined;
    for (let i = 1; i < args.length; i++) {
      const [flag, inline] = args[i].split(/=(.*)/);
      if (flag === '--git' || flag === '--path') fail(where, `\`install_snippet\` must install a published crate, not use ${flag}`);
      else if (flag === '--version' || flag === '--vers') version = inline ?? args[++i];
      else if (TAKES_VALUE.includes(flag)) { if (inline === undefined) i++; }
      else if (!flag.startsWith('-')) {
        const spec = /^([A-Za-z0-9_-]+)(?:@(.+))?$/.exec(args[i]);
        if (!spec) fail(where, `\`install_snippet\` names ${JSON.stringify(args[i])}, which is not a crate name`);
        named.push({ name: (spec as RegExpExecArray)[1], version: (spec as RegExpExecArray)[2] });
      }
    }
    refs.push(...named.map((c) => ({ name: c.name, version: c.version ?? version })));
  }
  return refs;
}

// `published` is the crate's non-yanked versions, or null when the registry has no such crate. A lone 0.0.0 is a
// name reservation, not a release. A pinned `1.2` matches any published 1.2.x.
export function checkPublished(ref: CrateRef, published: string[] | null, where: string): void {
  const real = (published ?? []).filter((v) => v !== '0.0.0');
  if (real.length === 0) fail(where, `the card installs \`${ref.name}\`, which is not published on crates.io`);
  const want = ref.version?.replace(/^[\^=~]/, '');
  if (want !== undefined && !real.some((v) => v === want || v.startsWith(`${want}.`))) {
    fail(where, `the card installs \`${ref.name}\` ${ref.version}, which is not a published version on crates.io`);
  }
}
