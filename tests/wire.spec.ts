import { test, expect } from '@playwright/test';
import { loadFromEnvironment } from '../src/lib/wire';
import { dirSource } from '../src/lib/sources';

// src/lib/wire.ts is what ants.ts runs at build: which registry and source to read, and what to log. ants.ts itself cannot be
// loaded from a test (it imports registry.toml as a Vite `?raw` string), which left these lines unpinned in Stryker run 10.

test('build wiring: the token reaches GitHub, fixtures replace it, and warnings and the Ant count are logged', async () => {
  const pendingWithCard = '[[group]]\nid = "g"\ntitle = "G"\n[[ant]]\nslug = "demo"\nname = "DemoAnt"\ngroup = "g"\nrepo = "o/demo"\ncard = "pending"\nsentence = "s"\nstatus_label = "l"\n';
  const notReadyCard = 'name = "DemoAnt"\nsentence = "Does one thing."\nstatus = "not-ready"\nstatus_label = "Early"\n';
  const source = { resolve: async () => 'abcdef0123'.repeat(4), file: async () => notReadyCard, versions: async () => null };
  const out: string[] = [], warned: string[] = [];
  const seen: unknown[] = [];
  const io = { log: (m: string) => out.push(m), warn: (m: string) => warned.push(m), github: ((o: unknown) => { seen.push(o); return source; }) as never };
  const loaded = await loadFromEnvironment({ GITHUB_TOKEN: 'tok' }, pendingWithCard, io);
  expect(seen).toEqual([{ token: 'tok' }]);
  expect(loaded.cards.map((c) => c.slug)).toEqual(['demo']);
  expect(warned).toEqual(['[easyants] demo: o/demo now carries easyants-card.toml; set card = "required" in the registry so it can never silently go missing']);
  expect(out).toEqual(['[easyants] 1 Ants from their own repositories']);
  // with fixtures: the registry and repositories come from the directory, GitHub is never asked
  const out2: string[] = [];
  seen.length = 0;
  const fx = await loadFromEnvironment({ EASYANTS_FIXTURES: 'tests/fixtures', GITHUB_TOKEN: 'tok' }, 'not even toml [', { ...io, log: (m) => out2.push(m), github: ((o: unknown) => { seen.push(o); return dirSource('tests/fixtures/repos'); }) as never });
  expect(seen).toEqual([]);
  expect(out2).toEqual([`[easyants] ${fx.cards.length} Ants from fixtures in tests/fixtures`]);
  expect(fx.cards.length).toBe(5);
});
