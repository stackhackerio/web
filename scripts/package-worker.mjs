import { execFileSync } from "node:child_process";
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

// Produce a self-contained cf Build Output v1 tree without Cloudflare credentials.
const root = ".cloudflare/output/v1";
const worker = `${root}/workers/default`;
const scratch = await mkdtemp(join(tmpdir(), "blog-bundle-"));
const configPath = ".output/server/wrangler.json";
try {
  const config = JSON.parse(await readFile(configPath, "utf8"));
  execFileSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "deploy", "--dry-run", "--config", configPath, "--outdir", scratch], { stdio: "inherit" });
  // Don't silently drop a module if a future build adds a WASM import or splits the bundle.
  const files = (await readdir(scratch)).filter(file => file !== "README.md" && !file.endsWith(".map"));
  if (files.length !== 1 || files[0] !== "index.js") throw new Error(`Unexpected Worker modules: ${files.join(", ")}`);
  await rm(".cloudflare/output", { recursive: true, force: true });
  await mkdir(`${worker}/bundle`, { recursive: true });
  await cp(`${scratch}/index.js`, `${worker}/bundle/index.js`);
  await cp(".output/public", `${worker}/assets`, {
    recursive: true,
    filter: async (source) => {
      if ((await lstat(source)).isSymbolicLink()) throw new Error(`Unexpected symlink in Worker assets: ${source}`);
      if (basename(source).startsWith(".") || source.endsWith(".map")) return false;
      return ![".output/public/screenshots", ".output/public/media/saas-video-poster.jpg"].includes(source);
    },
  });
  await writeFile(`${root}/config.json`, JSON.stringify({ buildContext: { isPreview: false } }));
  // This is only the local target. Release jobs must supply their own trusted bindings.
  await writeFile(`${worker}/worker.config.json`, JSON.stringify({
    name: config.name,
    compatibilityDate: config.compatibility_date,
    compatibilityFlags: config.compatibility_flags,
    workersDev: false,
    previewUrls: false,
    env: { DB: { type: "d1", id: config.d1_databases[0].database_id }, ASSETS: { type: "assets" } },
    manifest: { type: "complete", mainModule: "index.js", modules: { "index.js": { type: "esm" } } },
  }));
}
finally {
  await rm(scratch, { recursive: true, force: true });
}
