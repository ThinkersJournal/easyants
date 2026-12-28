import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRegistry } from '../src/lib/registry';

const reg = parseRegistry(readFileSync(join(process.cwd(), 'src', 'data', 'registry.toml'), 'utf8'));
const required = reg.ants.filter((a) => a.card === 'required');

test('the real page shows every registry Ant: cards for ready ones, the coming row for the rest (control: the registry is non-empty)', async ({ page }) => {
  expect(reg.ants.length).toBeGreaterThanOrEqual(17);
  await page.goto('/');
  const cards = await page.locator('details.card').count();
  const coming = await page.getByTestId('coming').locator('li').count();
  expect(cards + coming).toBe(reg.ants.length);
  expect(cards).toBeGreaterThan(0);
});

test('no serious accessibility violations on the real page, every card open', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('details.card');
  const n = await cards.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) await cards.nth(i).locator('summary').click();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')).map((v) => v.id)).toEqual([]);
});

test('every external link on the real page answers (control: a made-up path on a real host does not)', async ({ page, request }) => {
  await page.goto('/');
  const hrefs = [...new Set(await page.locator('a[href^="https://"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href)))];
  expect(hrefs.length).toBeGreaterThan(0);
  // crates.io serves its human pages (a single-page app) to bots as 403/404; the same crate is read from its API, which wants a User-Agent.
  const apiOf = (url: string) => url.replace(/^https:\/\/crates\.io\/crates\/([^/?#]+).*$/, 'https://crates.io/api/v1/crates/$1');
  const probe = async (url: string) =>
    (await request.get(apiOf(url), { timeout: 20_000, maxRedirects: 5, failOnStatusCode: false, headers: { 'User-Agent': 'easyants-link-check (github.com/ThinkersJournal/easyants)' } })).status();
  expect(await probe('https://crates.io/crates/no-such-crate-easyants-control-zz')).toBe(404);
  expect(await probe('https://github.com/ThinkersJournal/no-such-repo-easyants-control')).toBe(404);
  const bad: string[] = [];
  for (const url of hrefs) {
    let s = 0;
    try { s = await probe(url); } catch { s = await probe(url).catch(() => 0); }
    if (s < 200 || s >= 400) bad.push(`${s} ${url}`);
  }
  expect(bad, `${hrefs.length} links checked`).toEqual([]);
});

test('every opened card on the real page has at most ten example lines and an install page link and a project page link', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('details.card');
  for (let i = 0; i < (await cards.count()); i++) {
    const card = cards.nth(i);
    await card.locator('summary').click();
    const n = (await card.locator('pre code').innerText()).replace(/\n+$/, '').split('\n').length;
    expect(n).toBeLessThanOrEqual(10);
    await expect(card.getByRole('link', { name: / install page$/ })).toHaveAttribute('href', /^https:\/\//);
    await expect(card.getByRole('link', { name: / project page$/ })).toHaveAttribute('href', /^https:\/\//);
  }
});

test('no Ant labelled "nothing to install" has a release on crates.io (control: a published crate is seen as one)', async ({ request }) => {
  const released = async (crate: string) => {
    const res = await request.get(`https://crates.io/api/v1/crates/${crate}`, { failOnStatusCode: false, headers: { 'User-Agent': 'easyants-link-check (github.com/ThinkersJournal/easyants)' } });
    if (res.status() === 404) return false;
    expect(res.status(), crate).toBe(200);
    // A lone 0.0.0 is a name placeholder, not a release (docs/CARD-FORMAT.md).
    return (await res.json()).versions.some((v: { num: string; yanked: boolean }) => !v.yanked && v.num !== '0.0.0');
  };
  expect(await released('serde')).toBe(true);
  const labelled = reg.ants.filter((a) => a.card === 'pending' && /nothing to install/i.test(a.statusLabel ?? ''));
  expect(labelled.map((a) => a.slug)).toContain('communicant'); // control: the filter finds the labelled entries
  const wrong: string[] = [];
  for (const a of labelled) if (await released(a.slug)) wrong.push(a.slug);
  expect(wrong).toEqual([]);
});
