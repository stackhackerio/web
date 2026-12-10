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

For a release, identify the passing **main** run, publication artifact name, SHA and digest. The release operator verifies the download and supplies the trusted production configuration for `web` (including production `DB` and `ASSETS`, never the local or preview binding). Use authenticated `cf` to upload a version without moving traffic. Record the SHA and returned version, and obtain approval for that version before assigning traffic. Keep credentials and binding IDs outside this repository.

### Verify the production search surface

Use a signed-out HTTP client against `https://stackhacker.io`, not the Workers preview. Check the initial HTML on `/`, `/blog` and any published article: visible body, page-specific title and description, one absolute production canonical, and no `noindex` in the head or response headers. A missing article must return 404. Compare all locations in `/sitemap.xml` with the home, archive and published article paths; an empty archive means exactly two URLs. Read the effective `/robots.txt` at the edge, including any Cloudflare-managed groups: Googlebot must be allowed to fetch those paths and the sitemap directive must point to the production sitemap. Never deploy a test article to perform these checks.

After these checks pass, the property owner can open the existing `stackhacker.io` Domain property in Search Console. If it is not verified, obtain authorization before adding its verification record; do not replace existing TXT records. Submit `https://stackhacker.io/sitemap.xml`, live-test the homepage in URL Inspection and request indexing. Record submission, processing, live fetch and reported indexing state separately. No report data or a pending Google decision is not evidence of a failed deployment.
