// Known-bad checks for tests/wire.spec.ts: each break makes ONE edit to src/lib/wire.ts that a pin in that spec must
// notice, runs the spec, and requires it RED by test name; the file is restored after every break (also on a crash) and
// the script ends by requiring `git status` of src/ to be clean. Usage (one ticket): node tools/break-wire.mjs
// Runs the spec through playwright.unit.config.ts (no web server), so a break that stops `astro build` cannot hide the pin.
// Run it from a build slot: python C:/Projects/tools/build-slot.py -- node tools/break-wire.mjs
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'src/lib/wire.ts';
const NAME = 'build wiring: the token reaches GitHub';
const ALL = [
  ['token dropped', "io.github({ token: env.GITHUB_TOKEN })", 'io.github({ token: undefined })'],
  ['warning prefix dropped', 'io.warn(`[easyants] ${w}`)', 'io.warn(w)'],
  ['count line says "their own repositories" wrongly', "'their own repositories'", "'GitHub'"],
  ['fixtures log text dropped', '`fixtures in ${fixtures}`', "'fixtures'"],
  ['fixtures no longer bypass GitHub', 'fixtures ? dirSource(join(fixtures, \'repos\')) : io.github', 'false ? dirSource(join(fixtures, \'repos\')) : io.github'],
];
// BREAK_ONLY=<part of a label> runs just the matching breaks.
const BREAKS = process.env.BREAK_ONLY ? ALL.filter(([l]) => l.includes(process.env.BREAK_ONLY)) : ALL;
if (BREAKS.length === 0) throw new Error('BREAK_ONLY matched no break');
const sha = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const freePort = () => new Promise((r) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
const orig = readFileSync(FILE, 'utf8');
let allRed = true;
try {
  for (const [label, from, to] of BREAKS) {
    const n = orig.split(from).length - 1;
    if (n !== 1) throw new Error(`anchor for "${label}" matches ${n} times, want 1`);
    writeFileSync(FILE, orig.replace(from, to));
    const r = spawnSync('npx.cmd', ['playwright', 'test', '--config', 'playwright.unit.config.ts', 'wire', '--reporter=list'], { encoding: 'utf8', shell: true, env: { ...process.env, CI: '1', EASYANTS_PORT: String(await freePort()) } });
    const out = `${r.stdout}\n${r.stderr}`;
    const red = r.status === 1 && out.includes(NAME) && /\b1 failed\b/.test(out);
    allRed &&= red;
    console.log(`${red ? 'RED (good)' : 'NOT RED (gap)'}  ${label}  exit=${r.status}  @ ${sha} + one edit`);
    // The assertion line Playwright marks with `>`: which expect failed, so a red is not taken for the right one unseen.
    console.log(`    failed at: ${(out.split('\n').find((l) => /^\s*>\s*\d+ \|/.test(l)) ?? '(no assertion line: thrown before an expect)').trim()}`);
    if (!red) console.log(out.split('\n').slice(-15).join('\n'));
  }
} finally {
  writeFileSync(FILE, orig);
}
const clean = spawnSync('git', ['status', '--porcelain', '--', 'src'], { encoding: 'utf8' }).stdout === '';
console.log(`restored: ${clean ? 'src clean' : 'SRC DIRTY'}; all breaks red: ${allRed}`);
process.exit(allRed && clean ? 0 : 1);
