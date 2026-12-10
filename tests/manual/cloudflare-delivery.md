# Deliver the blog Worker

There is one Worker, `web`. Its active deployment serves `stackhacker.io`. A
preview is a **version upload**, not a second Worker, a deployment, or a DNS
change. Preview versions bind the preview D1 and add `X-Robots-Tag: noindex`.
Never promote one of those versions to production.

## CI and artifact handoff

Run `pnpm build:worker` and `node tests/deploy/worker-smoke.mjs` to check a
publication build locally. CI also builds a separate, disposable fixture.
Only the publication bundle and static assets are retained.

After the trusted version workflow is on `main`, create the dedicated
`worker-uploads` branch before setting the repository variable
`WEB_VERSION_PREVIEWS=true`. An eligible open, same-repository PR into `main`
must have a successful CI run for its current merge commit. If the artifact
for that exact CI attempt is missing, use **Re-run all jobs**. Changes to the
CI or delivery tooling itself need separate review before landing on main.

The queue workflow writes a snapshot containing only `input/{assets,bundle}`,
the trusted packager and `source.sha`. No Cloudflare token belongs in GitHub.
Do not merge the upload branch into main. A successful queue job is not
evidence that Cloudflare uploaded a version.

## Cloudflare build settings

Do not use the Git integration's default `wrangler deploy` on main or its
`wrangler preview` on feature branches. Keep native branch previews off.
Only enable credentialed Builds on a handoff ref whose writes are restricted
to the trusted publisher. If that restriction is unavailable, keep the
automatic upload off. Do not execute a PR checkout in a credentialed build.

For the trusted uploader, work in an empty directory outside the checkout.
Use the operator-approved copy of `scripts/prepare-preview.mjs` and the
dedicated preview D1 identifier, supplied outside the artifact:

```sh
node "$TRUSTED_PACKAGER" "$HANDOFF/input" "$(cat "$HANDOFF/source.sha")" "$PREVIEW_D1_ID"
cf workers versions create --prebuilt --tag "pr-$PR" --message "CI $SHA"
```

Use the **version URL printed by cf**, not the normal workers.dev URL.
Verify it with `PREVIEW_URL=... SHA=... node scripts/check-preview.mjs`.
Compare the active deployment before and after the upload; it must not change.

## Production and recovery

Build a production candidate from the successful, current main CI artifact
with the production D1 binding and no preview wrapper. Upload it as a version.
Only an explicitly approved production version may receive traffic. Record
the previous deployment and version IDs before promotion. Use
`cf workers deployments create --worker web --strategy percentage --versions '[{"version_id":"APPROVED_VERSION","percentage":100}]'`
after first checking the command with `--dry-run`. Reassigning 100% to the
previous **production** version is the rollback; it does not restore D1.
Verify the public HTTPS homepage, archive, real 404 and www redirect. Normal
releases and rollbacks do not need DNS changes.
