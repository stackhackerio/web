<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

defineProps<{
  post: PostsCollectionItem;
  surround?: Array<{ path: string; title: string; description?: string } | null>;
}>();
</script>

<template>
  <article class="max-w-prose border-t pt-6 pb-16 sm:pt-8">
    <NuxtLink
      to="/blog"
      class="text-sm underline underline-offset-4"
    >
      All articles
    </NuxtLink>
    <header class="mb-8 mt-8">
      <div class="flex items-baseline gap-3 text-sm text-muted-foreground">
        <BlogPostDate :date="post.date" />
        <span v-if="post.badge?.label">{{ post.badge.label }}</span>
      </div>
      <h1 class="mt-3 text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
        {{ post.title }}
      </h1>
      <p
        v-if="post.description"
        class="mt-4 text-lg/8 text-muted-foreground"
      >
        {{ post.description }}
      </p>
      <ul
        v-if="post.authors?.length"
        class="mt-4 flex flex-wrap gap-4 text-sm"
      >
        <li
          v-for="author in post.authors"
          :key="author.name"
        >
          <a
            v-if="author.to"
            :href="author.to"
            class="underline underline-offset-4"
          >{{ author.name }}</a>
          <span v-else>{{ author.name }}</span>
        </li>
      </ul>
    </header>
    <img
      v-if="post.image?.src"
      :src="post.image.src"
      :alt="post.image.alt || ''"
      class="mb-8 w-full rounded-md"
    >
    <ContentRenderer
      :value="post"
      class="prose-content min-w-0"
    />
    <DocsSurround
      v-if="surround"
      :items="surround"
      previous-label="Read previous"
      next-label="Read next"
    />
  </article>
</template>
