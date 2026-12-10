<script setup lang="ts">
definePageMeta({ layout: "reading" });

const route = useRoute();
const { data: post, error } = await useAsyncData(route.path, () => queryCollection("posts").path(route.path).first());
if (error.value) throw articleLoadError(error.value);
if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Post not found", fatal: true });
}

const { data: posts } = await usePublishedPosts();
const surround = computed(() => {
  const entries = posts.value ?? [];
  const index = entries.findIndex(entry => entry.path === post.value?.path);
  return index < 0 ? [] : [entries[index - 1] ?? null, entries[index + 1] ?? null];
});

const title = computed(() => post.value?.seo?.title || post.value?.title || "Blog");
const description = computed(() => post.value?.seo?.description || post.value?.description || "Blog post");
useSeoMeta({ title, ogTitle: title, description, ogDescription: description, ogImage: post.value?.image?.src });
</script>

<template>
  <BlogPostArticle
    v-if="post"
    :post="post"
    :surround="surround"
  />
</template>
