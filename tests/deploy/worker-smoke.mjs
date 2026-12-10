import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { createTestHarness } from "wrangler";

const fixture = process.argv.includes("--fixture");
const root = ".cloudflare/output/v1/workers/default";
const built = JSON.parse(await readFile(`${root}/worker.config.json`, "utf8"));
const worker = createTestHarness({ workers: [{ config: {
  name: built.name,
  main: `${root}/bundle/${built.manifest.mainModule}`,
  compatibility_date: built.compatibilityDate,
  compatibility_flags: built.compatibilityFlags,
  no_bundle: true,
  assets: { binding: "ASSETS", directory: `${root}/assets` },
  d1_databases: [{ binding: "DB", database_name: "local", database_id: built.env.DB.id }],
} }] });

async function get(path, status = 200) {
  const response = await worker.fetch(path, { headers: { Accept: "text/html" }, redirect: "manual" });
  assert.equal(response.status, status, path);
  if (status === 200) assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  return response.text();
}

try {
  await worker.listen();
  assert.match(await get("/"), /Latest articles/);
  const archive = await get("/blog?ref=feed");
  assert.match(archive, /rel="canonical" href="https:\/\/stackhacker\.io\/blog"/);
  assert.match(await get("/robots.txt"), /^Sitemap: https:\/\/stackhacker\.io\/sitemap\.xml\s*$/im);

  const articles = Array.from(archive.matchAll(/href="(\/blog\/[^"?#]+)"/g), match => match[1]);
  const expected = [...new Set(["/", "/blog", ...articles])].map(path => `https://stackhacker.io${path}`);
  const sitemap = await get("/sitemap.xml");
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
  assert.deepEqual(locations.sort(), expected.sort(), "Sitemap should list only published pages");

  if (fixture) {
    assert.ok(articles.includes("/blog/reading-check"));
    assert.match(await get("/blog/reading-check"), /Reading a configuration value/);
  }
  else {
    await get("/blog/reading-check", 404);
  }
  assert.match(await get("/blog/private-check", 404), /Article not found/);
  for (const path of ["/pricing", "/login", "/articles/drafts/", "/docs/getting-started"]) await get(path, 404);

  // Draft content must not leak through Nuxt Content's downloadable SQL either.
  assert.deepEqual((await readdir(`${root}/assets/__nuxt_content`)).sort(), ["blog", "posts"]);
  for (const file of ["dump.posts.sql", "__nuxt_content/posts/sql_dump.txt"]) {
    const encoded = await readFile(`${root}/assets/${file}`, "utf8");
    const sql = gunzipSync(Buffer.from(encoded, "base64")).toString();
    assert.doesNotMatch(sql, /private-check|UnpublishedSentinel4839/);
  }
}
finally {
  await worker.close();
}
