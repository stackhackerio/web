# Checking the blog reading path

Use Node 26 and the pnpm version in `package.json`. Run `pnpm lint`, `pnpm typecheck`, and `pnpm build` in the normal checkout. Start the built app on loopback (`NITRO_HOST=127.0.0.1 NITRO_PORT=4173 node .output/server/index.mjs`). Use a separate, fresh Playwright CLI session for this local site. Do not put the fixture in the normal checkout's content directory.

## No published articles

- Open `/`. Check that **Latest articles** contains no sample entries. Tab to **Articles** and press Enter. `/blog` should display an empty-state message and no article cards. Refresh the list.
- Directly open `/blog/` followed by each former sample slug: `asian-cuisine`, `pyrenees`, `james-webb`, `meditation`, `animals`, `cryptocurrencies`. Check the document response is HTTP 404, not a 200 with a missing-content message. Repeat for `unknown-post`, `reading-check`, and `practical-data-fetching-in-nuxt-introduction`. On an unknown slug, check the **Article not found** heading and follow **Back to the blog**. No sample or fixture page should be present under `.output/public/blog/`.
- On desktop and at a narrow viewport (e.g. 360px), check the header and footer for Home and Articles access, theme switching, visible keyboard focus, and absence of template, pricing, registration, or sales links. The page title should identify stackhacker, not the SaaS template.

## One article, then two

Make a disposable copy of the project, excluding `.git`, `.pi`, `docs`, `articles`, `node_modules`, `.nuxt`, `.data`, and `.output`. In that copy only, install the locked dependencies and copy `tests/fixtures/blog/reading-check.md` to `content/3.blog/reading-check.md` (create the directory if needed). Build there and preview on another loopback port.

1. From **Latest articles** on the home page, open **Reading check** directly. Then follow Home → Articles → Reading check. Open the article URL directly and reload it. The title, body paragraph, and code must match. In a browser timezone west of UTC, check that the date reads Jan 2, 2026 and its `datetime` is `2026-01-02`. Check that no empty image, author link, badge, or previous/next link appears. **All articles** should return to the list.
2. At 360px, read the long code line by scrolling the code block, not the whole page. Follow the article link using the keyboard. Repeat the route in dark mode.
3. In the disposable copy, duplicate the fixture as `older-entry.md`. Change its title to `Older entry` and its date to `2026-01-01`. Rebuild and restart the preview. Both the home page and the blog list must show **Reading check** first; the first entry must link only to **Read next** (Older entry), and the older one only to **Read previous** (Reading check). Verify both destinations. No link should point to a sample or a draft.
4. Add `third-entry.md` and `fourth-entry.md` with matching distinct titles and dates `2026-01-03` and `2026-01-04`. Rebuild. Home must list Fourth entry, Third entry, Reading check (only three); Articles must also list Older entry in fourth place. Files outside the flat `content/3.blog/*.md` source must not appear on either list.
5. Stop both previews and close the dedicated browser session. Discard the disposable copy. The normal checkout should still serve an empty list; no preview article belongs in a release.
