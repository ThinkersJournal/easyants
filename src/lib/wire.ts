import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { parseRegistry } from './registry';
import { loadCards, type Loaded } from './load';
import { dirSource, githubSource } from './sources';

type Io = { log: (m: string) => void; warn: (m: string) => void; github: typeof githubSource };

// EASYANTS_FIXTURES=<dir> reads <dir>/registry.toml and fixture repositories from <dir>/repos instead of
// GitHub, so the page tests are hermetic. Without it the build reads every listed Ant's own repository,
// with GITHUB_TOKEN if one is set. Split out of ants.ts, which imports the registry as a Vite `?raw` string and so
// cannot be loaded from a test.
export async function loadFromEnvironment(
  env: Record<string, string | undefined>,
  bundledRegistry: string,
  io: Io = { log: console.log, warn: console.warn, github: githubSource },
): Promise<Loaded> {
  const fixtures = env.EASYANTS_FIXTURES;
  const registry = parseRegistry(fixtures ? readFileSync(join(fixtures, 'registry.toml'), 'utf8') : bundledRegistry);
  const source = fixtures ? dirSource(join(fixtures, 'repos')) : io.github({ token: env.GITHUB_TOKEN });
  const loaded = await loadCards(registry, source);
  for (const w of loaded.warnings) io.warn(`[easyants] ${w}`);
  io.log(`[easyants] ${loaded.cards.length} Ants from ${fixtures ? `fixtures in ${fixtures}` : 'their own repositories'}`);
  return loaded;
}
