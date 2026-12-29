import { defineConfig } from '@playwright/test';

// The unit specs (no browser, no page) without the web server: `playwright.config.ts` builds the site and serves it first,
// so a break that makes the build fail stops every spec before it runs, and the pin that should catch it is never shown.
// Usage: npx playwright test --config playwright.unit.config.ts
export default defineConfig({
  testDir: './tests',
  testMatch: ['card-rules.spec.ts', 'hub.spec.ts', 'wire.spec.ts', 'excerpts.spec.ts'],
  fullyParallel: true,
  reporter: 'list',
});
