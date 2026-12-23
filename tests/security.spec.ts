import { test, expect, type Page } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// public/_headers enforces `script-src 'self'; style-src 'self'`. That is only true of the
// site if the built HTML needs neither an inline script nor an inline style, and in fact has
// no script at all. This pins it.
const DIST = join(process.cwd(), 'dist');
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(DIST);
const pages = files.filter((p) => p.endsWith('.html'));

test('the CSP header file has no unsafe-inline and no unsafe-eval', () => {
  const h = readFileSync('public/_headers', 'utf8');
  const csp = h.split('\n').find((l) => /^\s*Content-Security-Policy:/.test(l)) ?? '';
  expect(csp).not.toBe('');
  expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/);
  expect(csp).toMatch(/script-src 'self'/);
});

test('the build produced pages and no JavaScript file (control for the checks below)', () => {
  expect(pages.length).toBeGreaterThanOrEqual(2);
  expect(files.filter((p) => /\.(m?js|cjs)$/.test(p))).toEqual([]);
});

for (const p of pages) {
  test(`${p.replace(DIST, '')} has no <script>, inline <style> or style attribute`, () => {
    const html = readFileSync(p, 'utf8');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<style\b/i);
    expect(html).not.toMatch(/\sstyle="/i);
    expect(html).not.toMatch(/\son[a-z]+="/i);
  });
}

// `astro preview` does not send public/_headers, so the policy has to be put on the responses here;
// without it the browser enforces nothing and the check below could never fail.
const POLICY = (readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? '').trim();

async function violations(page: Page, routes: string[], tamper: (html: string) => string = (h) => h): Promise<string[]> {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (/content security policy|refused to/i.test(m.text())) problems.push(m.text());
  });
  await page.route('**/*', async (route) => {
    const res = await route.fetch();
    const headers: Record<string, string> = { ...res.headers(), 'content-security-policy': POLICY };
    if (!(headers['content-type'] ?? '').includes('text/html')) return route.fulfill({ response: res, headers });
    return route.fulfill({ response: res, headers, body: tamper(await res.text()) });
  });
  for (const r of routes) await page.goto(r);
  return problems;
}

test('no CSP violation on any page with the policy from public/_headers enforced', async ({ page }) => {
  expect(POLICY).toContain("script-src 'self'");
  expect(await violations(page, ['/', '/no-such-page'])).toEqual([]);
});

test('control: under that policy an inline script and an inline style are both reported', async ({ page }) => {
  const bad = (h: string) => h.replace('</body>', '<script>window.x=1</script><p style="color:red">x</p></body>');
  const found = await violations(page, ['/'], bad);
  expect(found.join('\n')).toMatch(/script/i);
  expect(found.join('\n')).toMatch(/style/i);
});
