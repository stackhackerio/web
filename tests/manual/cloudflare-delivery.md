# Check the Cloudflare Worker before release

`pnpm build` still builds the full Node site. For the Worker, use `pnpm build:worker` with the locked dependencies. Its reading routes use the `blog` and `posts` collections; the local native SQLite database is not shipped. The Worker expects a D1 binding named `DB` and an `ASSETS` binding.

Run `node tests/deploy/worker-smoke.mjs` to serve the **packaged** module and assets in workerd on loopback with a fresh temporary D1. To cover article navigation, use the disposable copy described in [Checking the blog reading path](blog-reading.md), build the Worker with its single fixture, and run the check with `--fixture`. In a browser, follow Home → Articles → Reading check, then reload the detail URL. Never release a fixture build.

From the normal checkout, `cf deploy --prebuilt --dry-run --no-provision` validates `.cloudflare/output/v1` without uploading or creating resources. The generated target name and D1 ID are for local verification only. The publication CI artifact contains only the tested bundle and assets; it does not supply deployment credentials, routing, or database configuration. A trusted release job must provide those independently. Do not drop `--dry-run` on this local configuration.

## Enable PR previews

`deploy-preview.yml` runs from the default branch after `ci` succeeds, and only for an open same-repository PR into `main`. It selects the publication artifact for the tested merge SHA and CI attempt. The shared URL serves the latest release. The Actions summary records its SHA and deployment ID; `X-Preview-Commit` identifies the version currently being served. A delayed CI run cannot replace a newer active deployment. A fork PR or failed CI run does not deploy.

1. Provision a D1 database dedicated to `stackhacker-web-preview` and enable the account's `workers.dev` subdomain. Use a preview-only account if the deployment credential cannot be scoped away from production Workers and D1. Do not grant zone or DNS permissions.
2. Install the trusted workflow on the default branch. Create a GitHub Environment named `preview`, restrict deployments to the protected `main` branch, and protect changes to the release workflow and scripts **before** adding the environment secret `CF_PREVIEW_API_TOKEN`. Do not add a local login credential or a repository-wide deployment secret.
3. Set environment variables `CF_PREVIEW_ACCOUNT_ID`, `CF_PREVIEW_D1_ID` and `CF_PREVIEW_SUBDOMAIN` (the single account label before `.workers.dev`). Set the **repository** variable `BLOG_PREVIEW_ENABLED=true` last. Until enabled, the release job skips; the CI checks still run.
4. Open a same-repository PR without private manuscripts. In a signed-out session verify the summary URL and SHA, the `noindex` header on HTML and static assets, and a 404 for `/blog/reading-check`. Close or update the PR and confirm that an obsolete artifact cannot replace a newer deployment. Removing the enable variable stops future releases; it does not take down an already public Worker.

## Live acceptance (separate from local smoke)

- Use a dedicated preview database and preview-only deployment credentials. Do not require Cloudflare Access for visitors. From a signed-out session, open `/` and `/blog` at the preview URL for the tested SHA: both should return the reading pages with HTTP 200, without redirecting to sign-in. Release only the publication artifact; the fixture article must return 404 and no drafts or private files may be present in the bundle or assets. Check `noindex` separately as an SEO directive, not as protection for unpublished content.
- Before the first production cutover, record the current DNS, TLS and HTTP responses for the apex and `www`, the previous destination, who can restore it, and operator approval to replace it. Keep the old origin available. Do not alter sibling hosts or unrelated DNS records.
- Release only a successful, approved main-branch build. Record its SHA and deployment ID. From outside the account, without authentication, verify `/` and `/blog` over HTTPS, an unknown article's HTTP 404, and the expected `www` redirect. A preview result does not verify production.
- Rehearse recovery on an isolated target: stop further releases, switch to the previous Worker version, confirm the content database works with it, and repeat the HTTP checks. Rolling back a Worker does not roll back D1. On a first cutover without a previous Worker version, restore the saved host routing and verify the previous site instead.
