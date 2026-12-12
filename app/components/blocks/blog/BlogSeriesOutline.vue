<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

defineProps<{
  articles: Pick<PostsCollectionItem, "title" | "seriesOrder" | "path" | "published">[];
  currentPath: string;
}>();

const headingId = useId();
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="border-y py-4"
  >
    <h2
      :id="headingId"
      class="text-sm font-semibold"
    >
      In this series
    </h2>
    <ol class="mt-2 list-decimal space-y-1 ps-6 text-sm/6">
      <li
        v-for="entry in articles"
        :key="entry.path"
        :value="entry.seriesOrder"
        :aria-current="entry.path === currentPath ? 'page' : undefined"
        class="aria-[current=page]:font-medium"
      >
        <NuxtLink
          v-if="entry.published && entry.path !== currentPath"
          :to="entry.path"
          class="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {{ entry.title }}
        </NuxtLink>
        <span
          v-else
          :class="{ 'text-muted-foreground': !entry.published }"
        >{{ entry.title }}</span>
      </li>
    </ol>
  </section>
</template>
