import tailwindcss from "@tailwindcss/vite";

const worker = process.env.NITRO_PRESET === "cloudflare_module";
const previewDatabase = worker && process.env.NUXT_CONTENT_PREVIEW_D1_DATABASE_ID;
const previewCommit = process.env.WORKERS_CI_COMMIT_SHA;
if (previewDatabase && (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(previewDatabase) || !/^[0-9a-f]{40}$/.test(previewCommit ?? ""))) {
  throw new Error("A Cloudflare preview requires a valid preview D1 ID and commit SHA.");
}

export default defineNuxtConfig({
  modules: ["@nuxt/eslint", "@nuxt/content", "@nuxt/icon", "@nuxtjs/color-mode", "shadcn-nuxt", "@nuxtjs/seo"],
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
    ? (previewDatabase ? { "/**": { headers: { "X-Robots-Tag": "noindex", "X-Preview-Commit": previewCommit! } } } : {})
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
    cloudflare: {
      deployConfig: worker,
      wrangler: {
        name: previewDatabase ? "web" : "stackhacker-web-local",
        workers_dev: Boolean(previewDatabase),
        preview_urls: Boolean(previewDatabase),
        ...(previewDatabase && {
          previews: { d1_databases: [{ binding: "DB", database_name: "stackhacker-web-preview", database_id: previewDatabase }] },
        }),
        d1_databases: [{ binding: "DB", database_name: "stackhacker-web-local", database_id: "00000000-0000-0000-0000-000000000000" }],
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
    excludeAppSources: true,
    urls: ["/", "/blog"],
    sources: ["/api/__sitemap__/posts"],
    zeroRuntime: true,
  },
  skewProtection: { enabled: false },
});
