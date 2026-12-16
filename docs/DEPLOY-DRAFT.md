# Deploy step: DRAFT (nothing here runs)

Status: a draft for the PM and CireSnave. ROADMAP row 4: they run every Cloudflare step (account, DNS, token, the
first deploy). This file changes nothing; the YAML below sits in a document, not in `.github/workflows/`.

## What it must guarantee

1. A deploy only follows a build that read every Ant fresh and passed the live checks (`npm run test:live`). So the
   step goes in the `live` job of `live-build.yml`, after "Live checks", never in `ci.yml` and never on a pull request.
2. The deployed files are exactly the `dist/` that job built; nothing is rebuilt on the host.
3. A failed Ant read, a failed live check or a missing secret deploys nothing and leaves the previous site up.
4. `public/_headers` (CSP, no inline script) ships with the site; `tests/security.spec.ts` already pins it.

## Decisions for CireSnave / the PM (not made here)

- Host form: Cloudflare Pages (direct upload) or Workers static assets. `_headers` works on both. Pick one.
- Token: an API token scoped to that one project only, stored as the repository secret `CLOUDFLARE_API_TOKEN`, with
  the account id as `CLOUDFLARE_ACCOUNT_ID`. The lane never holds either.
- Trigger: every green push to `main` plus the daily 05:17 UTC run, as today. A deploy on a schedule re-publishes
  an unchanged site; harmless, and it is how a changed Ant card reaches the page within a day.
- Protection: a GitHub `environment: production` with the PM as required reviewer would make the first deploys manual.

## Sketch (Pages direct upload; adjust to the chosen host form)

```yaml
      - name: Live checks (real registry)
        run: npm run test:live
        env: { GITHUB_TOKEN: '${{ github.token }}' }

      - name: Deploy dist/ to Cloudflare
        if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
        run: npx wrangler pages deploy dist --project-name easyants --branch main
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

Pin `wrangler` as a devDependency (not an unpinned `npx` fetch) and pin any new action by SHA, as the other steps are.
The `upload-artifact` step stays, so a deployed build is also downloadable for three days.

## Not in this step

DNS for easyants.dev, the per-Ant vanity-domain redirects and the Cloudflare project itself are separate PM/CireSnave
actions. The `site` in `astro.config.mjs` and the canonical already assume `https://easyants.dev`.
