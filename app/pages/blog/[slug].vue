<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

type SurroundItem = Pick<PostsCollectionItem, "path" | "title" | "description">;

definePageMeta({ layout: "reading" });

const route = useRoute();
const { data: post, error } = await useAsyncData(route.path, () => queryPublishedPosts().path(route.path).first());
if (error.value) throw articleLoadError(error.value);
if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Post not found", fatal: true });
}

const { data: posts } = await usePublishedPosts();
const seriesMetadata = computed(() => posts.value?.find(entry => entry.path === post.value?.path)?.seriesMetadata);

const seriesSlug = computed(() => post.value?.series);
const { data: seriesArticles } = await useAsyncData(
  () => `blog-series-outline:${seriesSlug.value ?? ""}`,
  async () => {
    const slug = seriesSlug.value;
    if (!slug) return [];

    return queryCollection("posts")
      .where("series", "=", slug)
      .where("seriesOrder", ">", 0)
      .select("title", "seriesOrder", "path", "draft")
      .order("seriesOrder", "ASC")
      .all();
  },
);

const surround = computed<(SurroundItem | null)[]>(() => {
  const entries = posts.value ?? [];
  const index = entries.findIndex(entry => entry.path === post.value?.path);
  return index < 0 ? [] : [entries[index - 1] ?? null, entries[index + 1] ?? null];
});

const title = computed(() => formatBlogPostTitle(post.value?.title || "Blog", seriesMetadata.value, post.value?.seriesOrder));
const seoTitle = computed(() => post.value?.seo?.title
  ? formatBlogPostTitle(post.value.seo.title, seriesMetadata.value, post.value.seriesOrder)
  : title.value);
const description = computed(() => post.value?.seo?.description || post.value?.description || "Blog post");
useSeoMeta({ title: seoTitle, ogTitle: seoTitle, description, ogDescription: description });
defineOgImage("ArticleTakumi", { title }, { alt: title });
</script>

<template>
  <BlogPostArticle
    v-if="post"
    :post="post"
    :title="title"
    :series-articles="seriesArticles"
    :surround="surround"
  />
</template>
