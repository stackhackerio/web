import type { SeriesCollectionItem } from "@nuxt/content";

export function formatBlogPostTitle(title: string, series?: Pick<SeriesCollectionItem, "title" | "partCount">, order?: number) {
  if (!series) return title;

  const part = order == null ? "" : ` (${order}/${series.partCount})`;
  return `${series.title}${part}: ${title}`;
}
