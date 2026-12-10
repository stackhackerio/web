import { queryCollection } from "@nuxt/content/server";

export default defineEventHandler(async (event) => {
  const posts = await queryCollection(event, "posts").select("path").all();
  return posts.map(post => ({ loc: post.path }));
});
