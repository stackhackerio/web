import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const script = resolve("scripts/prepare-preview.mjs");
const sha = "a".repeat(40);
const database = "11111111-1111-4111-8111-111111111111";

async function setup(t) {
  const cwd = await mkdtemp(join(tmpdir(), "prepare-preview-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const input = join(cwd, "incoming");
  await mkdir(join(input, "bundle"), { recursive: true });
  await mkdir(join(input, "assets"));
  await writeFile(join(input, "bundle/index.js"), "throw Error('must not execute during packaging');");
  return { cwd, input, run: (...args) => spawnSync(process.execPath, [script, input, ...args], { cwd, encoding: "utf8" }) };
}

test("preview uses trusted bindings and headers, without executing the CI module", async (t) => {
  const { cwd, input, run } = await setup(t);
  await writeFile(join(input, "assets/_headers"), "/*\n  X-Preview-Commit: wrong\n");
  await writeFile(join(input, "assets/_redirects"), "/ /archive 301\n");
  const result = run(sha, database);
  assert.equal(result.status, 0, result.stderr);
  const out = join(cwd, ".cloudflare/output/v1/workers/default");
  const config = JSON.parse(await readFile(join(out, "worker.config.json"), "utf8"));
  assert.equal(config.name, "web");
  assert.equal(config.previewUrls, true);
  assert.equal(config.workersDev, true);
  assert.equal(config.domains, undefined);
  assert.deepEqual(config.env, { DB: { type: "d1", id: database }, ASSETS: { type: "assets" } });
  assert.match(await readFile(join(out, "assets/_headers"), "utf8"), new RegExp(`X-Preview-Commit: ${sha}`));
  await assert.rejects(readFile(join(out, "assets/_redirects")), { code: "ENOENT" });
  assert.notEqual(run(sha, database).status, 0, "must not overlay an existing release directory");
});

test("rejects unexpected artifact configuration, hidden files and symlinks", async (t) => {
  for (const name of ["worker.config.json", "assets/.env", "assets/link"]) {
    const { input, run } = await setup(t);
    if (name === "assets/link") await symlink(join(input, "bundle/index.js"), join(input, name));
    else await writeFile(join(input, name), "unexpected");
    assert.notEqual(run(sha, database).status, 0, name);
  }
});
