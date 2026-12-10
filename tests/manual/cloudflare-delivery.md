# Cloudflare delivery

Cloudflare Workers Builds runs `pnpm run build:cloudflare` and `pnpm exec wrangler preview` for PR branches. Only preview builds receive `NUXT_CONTENT_PREVIEW_D1_DATABASE_ID`. Cloudflare copies build settings when it first sees a branch: if an existing PR still runs the old command, update that branch's settings as well as the Worker's defaults.

Production at `stackhacker.io` uses the same Worker, `web`, with its own D1. Merging does not promote a preview. For an approved release, use the passing main publication artifact with the production bindings and record the previous version before moving traffic. Rolling back the Worker does not roll back D1.
