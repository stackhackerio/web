export function queryPublishedPosts() {
  return queryCollection("posts").where("published", "=", true);
}

export function usePublishedPosts(limit?: number) {
  return useAsyncData(limit ? `blog-posts:${limit}` : "blog-posts", async () => {
    const query = queryPublishedPosts()
      .select("path", "title", "description", "date", "series", "seriesOrder")
      .order("date", "DESC")
      .order("path", "ASC");

    const posts = await (limit ? query.limit(limit) : query).all();
    const slugs = [...new Set(posts.flatMap(post => post.series ? [post.series] : []))];
    const series = slugs.length
      ? await queryCollection("series").where("slug", "IN", slugs).select("slug", "title", "partCount").all()
      : [];
    const seriesBySlug = new Map(series.map(entry => [entry.slug, entry]));

    return posts.map(post => ({
      ...post,
      seriesMetadata: post.series ? seriesBySlug.get(post.series) : undefined,
    }));
  });
}
