import { defineConfig } from '@playwright/test';

// Mutation testing (Stryker) runs several workers at once; tools/stryker-test.mjs sets EASYANTS_PORT to a free port
// for each run so a worker never fails with "already used" (which a mutation run would count as a kill).
const port = Number(process.env.EASYANTS_PORT ?? 4321);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}` },
  // Test the built output through `astro preview`, not `astro dev`: it is what a host
  // serves, so it is the more faithful gate. The page is built from FIXTURE repositories
  // (tests/fixtures), so these tests need no network and do not depend on any real Ant;
  // the live build (.github/workflows/live-build.yml) reads the real ones.
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: process.env.EASYANTS_PORT ? 480_000 : 120_000,
    env: { EASYANTS_FIXTURES: 'tests/fixtures' },
  },
});
