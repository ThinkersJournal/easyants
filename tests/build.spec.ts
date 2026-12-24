import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// "A missing, invalid or unreachable source fails the build" (README): the loader's refusals are tested in
// hub.spec.ts; these run the real `astro build` and read its exit code, so a page that swallowed the error
// would be caught. The output goes to a temporary folder, never to dist/, which the other tests are reading.
// The folder is under test-results/ (git-ignored), on the same drive as the repo: Astro renames files between
// the two, and a system temp folder on another drive (the Windows runner) fails with EXDEV.
function build(breakIt: (dir: string) => void): { status: number | null; output: string } {
  // Same drive as the repo, never os.tmpdir(): Astro renames between the two, which fails with EXDEV across drives.
  const base = join(process.cwd(), 'test-results');
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, 'build-'));
  try {
    cpSync(join(process.cwd(), 'tests', 'fixtures'), dir, { recursive: true });
    breakIt(dir);
    const r = spawnSync(process.execPath, [join('node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', join(dir, 'out')], {
      env: { ...process.env, EASYANTS_FIXTURES: dir },
      encoding: 'utf8',
      timeout: 90_000,
    });
    return { status: r.status, output: `${r.stdout}${r.stderr}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const card = (dir: string) => join(dir, 'repos', 'fixture-org', 'ready-ant', 'files', 'easyants-card.toml');

test.describe.configure({ mode: 'serial', timeout: 120_000 });

test('control: astro build succeeds on the untouched fixtures', () => {
  const r = build(() => {});
  expect(r.status, r.output).toBe(0);
});

for (const [what, breakIt, why] of [
  ['an invalid card', (d: string) => writeFileSync(card(d), 'not = [valid'), /not valid TOML/],
  ['a missing required card', (d: string) => rmSync(card(d)), /missing, but the registry says/],
  ['a card naming an unpublished version', (d: string) => writeFileSync(join(d, 'repos', '_index', 'ready-ant'), '0.0.0\n'), /is not published on crates\.io/],
  ['an unreachable repository', (d: string) => rmSync(join(d, 'repos', 'fixture-org', 'ready-ant'), { recursive: true }), /does not exist under/],
] as const) {
  test(`astro build exits non-zero and names the Ant on ${what}`, () => {
    const r = build(breakIt);
    expect(r.status, r.output).not.toBe(0);
    expect(r.output).toMatch(why);
    expect(r.output).toContain('ready-ant');
  });
}
