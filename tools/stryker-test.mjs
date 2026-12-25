// Stryker's test command. A mutant counts as killed when this exits non-zero, so a port collision must never look
// like a failing test: each run gets a free port (EASYANTS_PORT, read by playwright.config.ts); a collision is retried, and
// if it persists this hangs until Stryker's timeout, so it is reported as a Timeout, never as a kill.
// A mutant that breaks the build also makes the web server fail to start; that IS a kill and is not retried.
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { createServer } from 'node:net';

const log = (m) => { if (process.env.STRYKER_TEST_LOG) appendFileSync(process.env.STRYKER_TEST_LOG, `${new Date().toISOString()} ${m}\n`); };
const freePort = () => new Promise((resolve) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)); });
});
const COLLISION = /already used|EADDRINUSE/;

for (let attempt = 1; attempt <= 3; attempt++) {
  const port = await freePort();
  const r = spawnSync('npx', ['playwright', 'test', 'card-rules', 'hub', 'wire'], {
    encoding: 'utf8', shell: true, env: { ...process.env, CI: '1', EASYANTS_PORT: String(port) },
  });
  log(`attempt ${attempt} port=${port} status=${r.status}`);
  const out = `${r.stdout}\n${r.stderr}`;
  if (r.status === 0) process.exit(0);
  if (!COLLISION.test(out)) { process.stdout.write(out.slice(-2000)); process.exit(1); }
  console.error(`port collision on attempt ${attempt}, retrying`);
}
console.error('port collision persisted: hanging so Stryker reports a Timeout, not a kill');
setInterval(() => {}, 1 << 30);
