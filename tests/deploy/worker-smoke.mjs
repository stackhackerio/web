import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { gunzipSync } from "node:zlib";
import { setTimeout as delay } from "node:timers/promises";

import { checkCrawlRules, checkHead, checkSitemap } from "./seo.mjs";

// Run against the built assets and an empty, disposable D1, never remote bindings.
const fixture = process.argv.includes("--fixture");
const state = await mkdtemp(join(tmpdir(), "blog-worker-"));
const output = resolve(".cloudflare/output/v1/workers/default");
const built = JSON.parse(await readFile(join(output, "worker.config.json"), "utf8"));
const config = join(state, "wrangler.json");
await writeFile(config, JSON.stringify({
  name: built.name,
  main: join(output, "bundle", built.manifest.mainModule),
  no_bundle: true,
  compatibility_date: built.compatibilityDate,
  compatibility_flags: built.compatibilityFlags,
  d1_databases: [{ binding: "DB", database_name: "local", database_id: built.env.DB.id }],
  assets: { binding: "ASSETS", directory: join(output, "assets") },
  rules: [{ type: "ESModule", globs: ["**/*.js"], fallthrough: true }],
}));
const child = spawn(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "dev", "--local", "--config", config, "--ip", "127.0.0.1", "--port", "0", "--persist-to", state], {
  env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" },
  stdio: ["ignore", "pipe", "pipe"],
});
let log = "";
child.stdout.on("data", data => log += data);
child.stderr.on("data", data => log += data);
const closed = once(child, "close");
try {
  let base;
  for (let i = 0; i < 300 && child.exitCode === null; i++) {
    base = /Ready on (http:\/\/127\.0\.0\.1:\d+)/.exec(log)?.[1];
    if (base) break;
    await delay(100);
  }
  assert.ok(base, `workerd did not start: ${log}`);
  const get = async (path, status) => {
    const response = await fetch(base + path, { headers: { Accept: "text/html" }, redirect: "manual", signal: AbortSignal.timeout(15000) });
    const body = await response.text();
    assert.equal(response.status, status, `${path}: ${body.slice(0, 300)}`);
    if (status === 200) assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex|\bnone\b/i);
    return body;
  };
  const home = await get("/", 200);
  const archive = await get("/blog", 200);
  assert.match(home, /Latest articles/);
  assert.match(archive, />Articles</);
  checkHead(home, "/");
  checkHead(await get("/blog?ref=feed", 200), "/blog");
  const paths = ["/", "/blog", ...[...archive.matchAll(/href="(\/blog\/[^"?#]+)"/g)].map(match => match[1])];
  checkSitemap(await get("/sitemap.xml", 200), paths);
  assert.deepEqual(checkCrawlRules(await get("/robots.txt", 200), base, paths), ["https://stackhacker.io/sitemap.xml"]);
  for (const path of new Set(paths.slice(2))) checkHead(await get(path, 200), path);
  if (fixture) {
    assert.match(archive, /href="\/blog\/reading-check"/);
    assert.match(await get("/blog/reading-check", 200), /Reading a configuration value/);
  }
  else if (!/href="\/blog\/[^"/]+"/.test(archive)) {
    assert.match(home, /No articles published yet/);
    assert.match(archive, /No articles published yet/);
  }
  assert.match(await get("/blog/private-check", 404), /Article not found/);
  for (const file of ["dump.posts.sql", "__nuxt_content/posts/sql_dump.txt"]) {
    const encoded = await readFile(join(output, "assets", file), "utf8");
    const sql = gunzipSync(Buffer.from(encoded, "base64")).toString();
    assert.doesNotMatch(sql, /private-check|UnpublishedSentinel4839/);
    if (fixture) assert.match(sql, /reading-check/);
  }
  assert.match(await get("/blog/not-a-real-article", 404), /Article not found/);
  for (const path of ["/pricing", "/login", "/articles/drafts/", "/docs/getting-started", ...(fixture ? [] : ["/blog/reading-check"])]) {
    await get(path, 404);
  }
  assert.deepEqual((await readdir(join(output, "assets/__nuxt_content"))).sort(), ["blog", "posts"]);
  console.log(`Verified reading routes and D1 in workerd (${fixture ? "fixture" : "publication"} build).`);
}
finally {
  child.kill("SIGTERM");
  await closed;
  await rm(state, { recursive: true, force: true });
}
