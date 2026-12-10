import assert from "node:assert/strict";
import { lstat, readFile, readdir, rm } from "node:fs/promises";
import { basename, join } from "node:path";

// Check the configuration that Wrangler will actually consume, not just the Nuxt options.
const config = JSON.parse(await readFile(".output/server/wrangler.json", "utf8"));
const database = process.env.NUXT_CONTENT_PREVIEW_D1_DATABASE_ID;
const sha = process.env.WORKERS_CI_COMMIT_SHA ?? "";
assert.ok(database && database !== "00000000-0000-0000-0000-000000000000", "Missing preview database");
assert.match(sha, /^[a-f0-9]{40}$/);
assert.equal(config.name, "web");
assert.deepEqual(config.previews?.d1_databases, [{ binding: "DB", database_name: "stackhacker-web-preview", database_id: database }]);

const assets = ".output/public";
await rm(join(assets, "screenshots"), { recursive: true, force: true });
await rm(join(assets, "media/saas-video-poster.jpg"), { force: true });
for (const path of await readdir(assets, { recursive: true })) {
  assert.ok(!basename(path).startsWith(".") && !(await lstat(join(assets, path))).isSymbolicLink(), "Unexpected private or linked asset");
  if (path.endsWith(".map")) await rm(join(assets, path));
}
const headers = await readFile(join(assets, "_headers"), "utf8");
assert.ok(headers.includes(`X-Preview-Commit: ${sha}`) && headers.includes("X-Robots-Tag: noindex"));
