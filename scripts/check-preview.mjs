import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

import { checkCrawlRules } from "../tests/deploy/seo.mjs";

const paths = [
  ["/", 200, /Latest articles/],
  ["/blog", 200, />Articles</],
  ["/blog/reading-check", 404, /Article not found/],
  ["/robots.txt", 200, /User-agent:/i],
];

// Allow for edge propagation; never follow a redirect to a sign-in or production page.
for (let attempt = 1; ; attempt++) {
  try {
    const crawlPaths = ["/", "/blog"];
    for (const [path, status, body] of paths) {
      const response = await fetch(new URL(path, process.env.PREVIEW_URL), {
        redirect: "manual", headers: { Accept: "text/html" }, signal: AbortSignal.timeout(10000),
      });
      assert.equal(response.status, status, `Unexpected status at ${path}`);
      assert.equal(response.headers.get("x-preview-commit"), process.env.SHA, `Wrong version at ${path}`);
      assert.match(response.headers.get("x-robots-tag") ?? "", /\bnoindex\b/i, `Missing noindex at ${path}`);
      const text = await response.text();
      assert.match(text, body, `Wrong content at ${path}`);
      if (path === "/blog") crawlPaths.push(...Array.from(text.matchAll(/href="(\/blog\/[^"?#]+)"/g), match => match[1]));
      if (path === "/robots.txt") checkCrawlRules(text, process.env.PREVIEW_URL, crawlPaths);
    }
    console.log("Verified the preview commit, signed-out reading routes, fixture exclusion, and noindex.");
    break;
  }
  catch (error) {
    if (attempt === 5) throw error;
    await delay(2000);
  }
}
