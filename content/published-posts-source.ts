import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { defineCollectionSource } from "@nuxt/content";
import { parse } from "yaml";
import { z } from "zod";

const frontmatter = /^---\r?\n((?:[^\n]*\n)*?)---(?:\r?\n|$)/;
const slugFile = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const date = z.iso.date();
const routeOverride = /^(?:path|sitemap|robots)(?:\.|$)/;

function readFrontmatter(text: string, name: string): unknown {
  const yaml = frontmatter.exec(text)?.[1];
  if (yaml === undefined) return;

  try {
    return parse(yaml);
  }
  catch (cause) {
    throw new Error(`Invalid YAML frontmatter in ${name}.`, { cause });
  }
}

const posts = new Map<string, string>();

export const publishedPostsSource = defineCollectionSource({
  async prepare({ rootDir }) {
    const directory = join(rootDir, "articles/drafts/en");
    posts.clear();

    for (const file of await readdir(directory, { withFileTypes: true })) {
      const { name } = file;
      if (!file.isFile() || name.startsWith(".") || !name.endsWith(".md")) continue;

      const text = await readFile(join(directory, name), "utf8");
      const meta = readFrontmatter(text, name);
      if (!meta || typeof meta !== "object" || !("published" in meta) || meta.published !== true) continue;

      if (!slugFile.test(name) || name === "index.md") {
        throw new Error(`Invalid article filename: ${name}. Use a lowercase slug other than index.`);
      }
      if (!("date" in meta) || !date.safeParse(meta.date).success) {
        throw new Error(`A published article needs a valid YYYY-MM-DD date: ${name}.`);
      }
      if (Object.keys(meta).some(key => routeOverride.test(key))) {
        throw new Error(`A published article cannot override path, sitemap, or robots: ${name}.`);
      }

      posts.set(`3.blog/${name}`, text);
    }
  },
  async getKeys() {
    return [...posts.keys()];
  },
  async getItem(key) {
    const text = posts.get(key);
    if (text === undefined) throw new Error(`Unknown published article: ${key}.`);
    return text;
  },
});
