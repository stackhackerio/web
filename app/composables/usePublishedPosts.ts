export function usePublishedPosts(limit?: number) {
  return useAsyncData(limit ? `blog-posts:${limit}` : "blog-posts", () => {
    const query = queryCollection("posts")
      .select("path", "title", "description", "date")
      .order("date", "DESC")
      .order("path", "ASC");

    return (limit ? query.limit(limit) : query).all();
  });
}
