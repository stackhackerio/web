import assert from "node:assert/strict";
import { cp, lstat, mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Run from an empty release directory, using the default branch's copy of this file.
// The CI artifact contributes bytes, never configuration, hooks, or host-side code.
const [input, sha, database] = process.argv.slice(2);
assert.match(sha ?? "", /^[0-9a-f]{40}$/);
assert.match(database ?? "", /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
assert.notEqual(database, "00000000-0000-0000-0000-000000000000");
assert.ok((await lstat(input)).isDirectory());
assert.deepEqual((await readdir(input)).sort(), ["assets", "bundle"]);
const output = ".cloudflare/output/v1";
const target = join(output, "workers/default");
await mkdir(".cloudflare"); // Refuse to overlay any pre-existing deployment.
await mkdir(join(target, "bundle"), { recursive: true });
for (const dir of ["bundle", "assets"]) assert.ok((await lstat(join(input, dir))).isDirectory());
assert.deepEqual(await readdir(join(input, "bundle")), ["index.js"]);
const entry = join(input, "bundle/index.js");
assert.ok((await lstat(entry)).isFile());
await cp(entry, join(target, "bundle/app.js"));
await writeFile(join(target, "bundle/index.js"), `import app from './app.js';
export default { async fetch(request, env, ctx) {
  const original = await app.fetch(request, env, ctx);
  const response = new Response(original.body, original);
  response.headers.set('X-Robots-Tag', 'noindex');
  response.headers.set('X-Preview-Commit', '${sha}');
  return response;
} };`);
const assetRoot = join(input, "assets");
await cp(assetRoot, join(target, "assets"), {
  recursive: true,
  filter: async (source) => {
    const stat = await lstat(source);
    assert.ok(stat.isDirectory() || stat.isFile(), "Unexpected special file in Worker assets");
    const path = source.slice(assetRoot.length + 1);
    assert.ok(!path.split("/").some(part => part.startsWith(".")), "Unexpected hidden asset");
    return path !== "_headers" && path !== "_redirects";
  },
});
await writeFile(join(target, "assets/_headers"), `/*\n  X-Robots-Tag: noindex\n  X-Preview-Commit: ${sha}\n`);
await writeFile(join(output, "config.json"), JSON.stringify({ buildContext: { isPreview: false } }));
await writeFile(join(target, "worker.config.json"), JSON.stringify({
  name: "web",
  compatibilityDate: "2025-07-15",
  compatibilityFlags: ["nodejs_compat", "no_nodejs_compat_v2"],
  workersDev: true,
  previewUrls: true,
  env: { DB: { type: "d1", id: database }, ASSETS: { type: "assets" } },
  manifest: { type: "complete", mainModule: "index.js", modules: { "index.js": { type: "esm" }, "app.js": { type: "esm" } } },
}));
