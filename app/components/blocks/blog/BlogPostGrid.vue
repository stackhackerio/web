<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

defineProps<{ posts: Pick<PostsCollectionItem, "title" | "path" | "description" | "date">[] }>();
</script>

<template>
  <ul class="divide-y border-y">
    <li
      v-for="post in posts"
      :key="post.path"
      class="grid gap-1 py-5 sm:py-6"
    >
      <div class="text-sm tabular-nums text-muted-foreground">
        <BlogPostDate :date="post.date" />
      </div>
      <h2 class="text-pretty text-xl/7 font-semibold tracking-tight sm:text-2xl/8">
        <NuxtLink
          :to="post.path"
          class="inline-block py-2 underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {{ post.title }}
        </NuxtLink>
      </h2>
      <p
        v-if="post.description"
        class="max-w-prose text-pretty leading-7 text-muted-foreground"
      >
        {{ post.description }}
      </p>
    </li>
  </ul>
</template>
