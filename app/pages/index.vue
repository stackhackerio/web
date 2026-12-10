<script setup lang="ts">
definePageMeta({ layout: "reading" });

const description = "Notes on building software with open source tools.";
useSeoMeta({ title: "stackhacker", titleTemplate: "%s", description });

const { data: posts, error } = await usePublishedPosts(3);
if (error.value) throw articleLoadError(error.value);
</script>

<template>
  <div class="pb-16">
    <p class="max-w-prose pb-10 text-pretty text-lg/8 text-muted-foreground sm:pb-14">
      {{ description }}
    </p>
    <section aria-labelledby="recent-articles">
      <h1
        id="recent-articles"
        class="mb-4 text-2xl font-semibold tracking-tight"
      >
        Latest articles
      </h1>
      <BlogPostGrid
        v-if="posts?.length"
        :posts="posts"
      />
      <p
        v-else
        class="border-t py-5 text-muted-foreground"
      >
        No articles published yet.
      </p>
    </section>
  </div>
</template>
