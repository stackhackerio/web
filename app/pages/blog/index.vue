<script setup lang="ts">
definePageMeta({ layout: "reading" });

const { data: page } = await useAsyncData("blog", () => queryCollection("blog").first());
const { data: posts, error } = await usePublishedPosts();

if (error.value) throw articleLoadError(error.value);

const title = computed(() => page.value?.title || "Articles");
const description = computed(() => page.value?.description);
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });
</script>

<template>
  <section class="pb-16">
    <h1 class="border-t py-6 text-pretty text-3xl font-semibold tracking-tight sm:py-8">
      {{ title }}
    </h1>
    <BlogPostGrid
      v-if="posts?.length"
      :posts="posts"
    />
    <p
      v-else
      class="border-t py-6 text-muted-foreground"
    >
      No articles published yet.
    </p>
  </section>
</template>
