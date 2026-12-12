import tailwindcss from "@tailwindcss/vite";

const worker = process.env.NITRO_PRESET === "cloudflare_module";
const branch = worker ? process.env.WORKERS_CI_BRANCH : undefined;
const production = branch === "main";
const preview = Boolean(branch) && !production;
const commit = process.env.WORKERS_CI_COMMIT_SHA;
const localDatabase = "00000000-0000-0000-0000-000000000000";
const database = production ? process.env.NUXT_CONTENT_PRODUCTION_D1_DATABASE_ID : process.env.NUXT_CONTENT_PREVIEW_D1_DATABASE_ID;

if (worker && (commit || database || process.env.NUXT_CONTENT_PRODUCTION_D1_DATABASE_ID) && !branch) {
  throw new Error("Missing Cloudflare build branch.");
}
if (branch && (!database || database === localDatabase || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(database))) {
  throw new Error("Missing or invalid D1 ID for this Cloudflare build.");
}
if (preview && (!/^[0-9a-f]{40}$/.test(commit ?? "") || process.env.NUXT_CONTENT_PRODUCTION_D1_DATABASE_ID)) {
  throw new Error("A preview requires a commit SHA and must not receive the production D1 ID.");
}

export default defineNuxtConfig({
  modules: ["@nuxt/eslint", "@nuxtjs/seo", "@nuxt/content", "@nuxt/icon", "@nuxtjs/color-mode", "shadcn-nuxt"],
  components: [
    {
      path: "~/components",
      pathPrefix: false,
      ignore: ["ui/**"],
    },
  ],
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],
  site: { url: "https://stackhacker.io", name: "stackhacker", indexable: true },
  colorMode: {
    classSuffix: "",
  },
  content: {
    experimental: { sqliteConnector: "native" },
  },
  runtimeConfig: { public: { readingOnly: worker } },
  routeRules: worker
    ? (preview ? { "/**": { headers: { "X-Robots-Tag": "noindex", "X-Preview-Commit": commit! } } } : {})
    : {
        "/docs": { redirect: "/docs/getting-started", prerender: false },
        "/": { prerender: true },
        "/pricing": { prerender: true },
        "/blog": { prerender: true },
        "/login": { prerender: true },
        "/signup": { prerender: true },
        "/docs/**": { prerender: true },
        "/changelog": { prerender: true },
      },
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: "2025-07-15",
  nitro: {
    ...(worker && { ignore: ["**/screenshots/**", "**/media/saas-video-poster.jpg", "**/*.map", "**/.*", "**/.*/**"] }),
    cloudflare: {
      deployConfig: worker,
      wrangler: {
        name: branch ? "web" : "stackhacker-web-local",
        workers_dev: Boolean(branch),
        preview_urls: Boolean(branch),
        d1_databases: [production
          ? { binding: "DB", database_name: "stackhacker-web-production", database_id: database! }
          : { binding: "DB", database_name: "stackhacker-web-local", database_id: localDatabase }],
        ...(preview && {
          previews: { d1_databases: [{ binding: "DB", database_name: "stackhacker-web-preview", database_id: database! }] },
        }),
      },
    },
    prerender: worker
      ? { crawlLinks: false }
      : {
          crawlLinks: true,
          routes: [
            "/docs/getting-started",
            "/docs/getting-started/installation",
            "/docs/getting-started/usage",
            "/docs/essentials",
            "/docs/essentials/markdown-syntax",
            "/docs/essentials/code-blocks",
            "/docs/essentials/prose-components",
            "/docs/essentials/images-embeds",
          ],
        },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  hooks: {
    "content:file:afterParse"({ collection, content }) {
      if (collection.name === "posts") {
        // Treat malformed draft values as drafts rather than publishing them.
        content.draft = content.draft !== undefined && content.draft !== false;
      }
    },
    "pages:extend"(pages) {
      if (worker) {
        const reading = pages.filter(page => page.path === "/" || page.path === "/blog" || page.path.startsWith("/blog/"));
        pages.splice(0, pages.length, ...reading);
      }
    },
  },
  // Keep publication limited to the reading routes; no alternate content feeds or image renderer.
  aiReady: { enabled: false },
  eslint: {
    config: {
      stylistic: {
        quotes: "double",
        semi: true,
      },
    },
  },
  ogImage: { enabled: false },
  robots: { allow: "/", header: false, metaTag: false, credits: false },
  seo: { canonicalQueryWhitelist: [] },
  shadcn: {
    prefix: "Ui",
    componentDir: "./app/components/ui",
  },
  sitemap: {
    include: ["/", "/blog", "/blog/**"],
    zeroRuntime: true,
  },
  skewProtection: { enabled: false },
});
