import { defineConfig } from '@playwright/test';

// Checks on the page built from the REAL registry (every Ant's own repository), not the fixtures.
// Needs the network; run by .github/workflows/live-build.yml and by hand with `npm run test:live`.
// Port 4322 so it never reuses the fixture server of the ordinary suite on 4321.
export default defineConfig({
  testDir: './live-tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4322' },
  webServer: {
    command: 'npm run build && npx astro preview --port 4322',
    url: 'http://localhost:4322',
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
