import { fileURLToPath } from "node:url";
import { defineCollection, defineContentConfig } from "@nuxt/content";
import { defineSitemapSchema } from "@nuxtjs/seo/content";
import { z } from "zod";

const englishContent = fileURLToPath(new URL("./content/en/", import.meta.url));

const linkSchema = z.object({
  label: z.string(),
  to: z.string().optional(),
  icon: z.string().optional(),
  target: z.string().optional(),
  variant: z.enum(["default", "destructive", "outline", "secondary", "ghost", "link"]).optional(),
});

const imageSchema = z.object({
  src: z.string(),
  alt: z.string().optional(),
});

const siteCollections = {
  docs: defineCollection({
    source: { cwd: englishContent, include: "1.docs/**/*" },
    type: "page",
  }),
  pricing: defineCollection({
    source: { cwd: englishContent, include: "2.pricing.yml" },
    type: "page",
    schema: z.object({
      plans: z.array(z.object({
        title: z.string(),
        description: z.string(),
        price: z.object({ month: z.string(), year: z.string() }),
        billing_period: z.string().optional(),
        billing_cycle: z.string().optional(),
        button: linkSchema,
        features: z.array(z.string()),
        highlight: z.boolean().optional(),
      })),
      logos: z.object({ title: z.string(), icons: z.array(z.string()) }),
      faq: z.object({
        title: z.string(),
        description: z.string(),
        items: z.array(z.object({ label: z.string(), content: z.string() })),
      }),
    }),
  }),
  blog: defineCollection({
    source: { cwd: englishContent, include: "3.blog.yml" },
    type: "page",
  }),
  posts: defineCollection({
    source: { cwd: englishContent, include: "blog/*.md", exclude: ["**/.*"], prefix: "/blog" },
    type: "page",
    schema: z.object({
      published: z.boolean().default(false),
      series: z.string().optional(),
      seriesOrder: z.number().int().positive().optional(),
      sitemap: defineSitemapSchema({
        name: "posts",
        filter: entry => entry.published === true,
      }),
      image: imageSchema.optional(),
      authors: z.array(z.object({
        name: z.string(),
        to: z.string().optional(),
        avatar: imageSchema.optional(),
      })).optional(),
      date: z.date(),
      badge: z.object({ label: z.string() }).optional(),
    }),
  }),
  series: defineCollection({
    source: { cwd: englishContent, include: "series/*.yml" },
    type: "data",
    schema: z.object({
      slug: z.string(),
      title: z.string(),
      partCount: z.number().int().positive(),
    }),
  }),
  changelog: defineCollection({
    source: { cwd: englishContent, include: "4.changelog.yml" },
    type: "page",
  }),
  versions: defineCollection({
    source: { cwd: englishContent, include: "4.changelog/**/*" },
    type: "page",
    schema: z.object({
      title: z.string(),
      description: z.string(),
      date: z.date(),
      image: z.string().optional(),
    }),
  }),
};

export default defineContentConfig({
  collections: process.env.NITRO_PRESET === "cloudflare_module"
    ? { blog: siteCollections.blog, posts: siteCollections.posts, series: siteCollections.series }
    : siteCollections,
});
