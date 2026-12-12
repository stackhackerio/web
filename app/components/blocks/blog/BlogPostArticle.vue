<script setup lang="ts">
import type { MarkdownRoot, PostsCollectionItem } from "@nuxt/content";

const props = defineProps<{
  post: PostsCollectionItem;
  title: string;
  seriesArticles?: Pick<PostsCollectionItem, "title" | "seriesOrder" | "path" | "published">[];
  surround?: Array<{ path: string; title: string; description?: string } | null>;
}>();

function markdownText(node: MarkdownRoot["value"][number]): string {
  if (typeof node === "string") return node;
  const [, , ...children] = node;
  return children.map(markdownText).join("");
}

const articleBody = computed(() => {
  const { post } = props;
  const heading = post.body.value[0];
  if (!Array.isArray(heading) || heading[0] !== "h1" || markdownText(heading).trim() !== post.title.trim()) {
    return { content: post };
  }

  const id = heading[1].id;
  return {
    content: { ...post, body: { ...post.body, value: post.body.value.slice(1) } },
    titleId: typeof id === "string" ? id : undefined,
  };
});
</script>

<template>
  <article class="max-w-prose border-t pt-6 pb-16 sm:pt-8">
    <NuxtLink
      to="/blog"
      class="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
    >
      All articles
    </NuxtLink>
    <header class="mb-6 mt-4 sm:mb-8 sm:mt-6">
      <div class="flex items-baseline gap-3 text-sm text-muted-foreground">
        <BlogPostDate :date="post.date" />
        <span v-if="post.badge?.label">{{ post.badge.label }}</span>
      </div>
      <h1
        :id="articleBody.titleId"
        class="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        {{ title }}
      </h1>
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
    <BlogSeriesOutline
      v-if="seriesArticles?.length"
      :articles="seriesArticles"
      :current-path="post.path"
      class="mb-6 sm:mb-8"
    />
    <ContentRenderer
      :value="articleBody.content"
      class="prose-content min-w-0 [&>p]:text-wrap [&>p]:text-foreground [&>p:first-child]:mt-0"
    />
    <BlogSeriesOutline
      v-if="seriesArticles?.length"
      :articles="seriesArticles"
      :current-path="post.path"
      class="mt-10"
    />
    <DocsSurround
      v-else-if="surround"
      :items="surround"
      previous-label="Read previous"
      next-label="Read next"
    />
  </article>
</template>
