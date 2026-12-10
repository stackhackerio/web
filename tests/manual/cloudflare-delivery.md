# Deliver the blog Worker

`stackhacker.io` serves the active production deployment of `web`. Cloudflare Workers Builds is connected directly to this repository; it builds non-production branches using Worker Previews. GitHub CI runs independently. No GitHub deployment workflow, artifact branch or Cloudflare credential in GitHub is required.

## PR previews

On `web`, enable preview builds with root `/`, build command `pnpm run build:cloudflare` and preview command `pnpm exec wrangler preview`. Set `NUXT_CONTENT_PREVIEW_D1_DATABASE_ID` **only in the preview build settings**, to the preview database (not the production database). Workers Builds provides `WORKERS_CI_COMMIT_SHA`. Nitro generates `.output/server/wrangler.json` and Wrangler's config redirect. The `previews` block binds `DB` separately from production.

Cloudflare copies the preview build settings when it first sees a branch. If an existing PR still runs an old command, update that branch's preview settings as well as the Worker's preview defaults.

Push to an open PR and check **Workers Builds: web** on its new head commit. Use the URL returned for that preview, not the production URL. From a signed-out client verify the exact build:

```sh
PREVIEW_URL=https://... SHA=<full-pr-head-sha> node scripts/check-preview.mjs
```

Check that `/` and `/blog` are reading pages, the fixture URL is a real 404, and static assets and HTML have `X-Robots-Tag: noindex`. Compare the active production deployment before and after the build. A passing GitHub CI job alone does not prove that Cloudflare uploaded the preview.

## Production and recovery

A preview build must not deploy production, alter DNS or receive the production D1 binding. An explicitly approved production release uses the tested main artifact, production D1 and no preview headers. Record the previous version before assigning traffic. Reassigning traffic to a previous production version does not roll back D1. Verify HTTPS on `/`, `/blog`, an unknown article and the `www` redirect. The preview setup does not enable automatic production releases.
