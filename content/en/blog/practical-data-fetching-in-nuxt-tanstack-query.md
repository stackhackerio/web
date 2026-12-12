---
title: "Managing the freshness of fetched data with TanStack Query"
published: false
series: practical-data-fetching-in-nuxt
seriesOrder: 4
---

After opening a post in an admin screen, someone returns to the list. The browser still has the list it fetched earlier, but the server may have changed since then. Working with TanStack Query helped me think of the data on screen as a copy of what's on the server. In a Nuxt app, that raises two questions: where does the first copy come from, and when should the app fetch another?

## When it helps

Consider a filtered list of posts. On a return visit, the screen can display the cached list and refetch it if needed. If a post was edited in the meantime, screens that display it should reflect the saved change. Keeping a result in the cache and deciding whether it's fresh enough to reuse are separate decisions.

## How it works

[TanStack Query considers cached data stale by default](https://tanstack.com/query/v5/docs/framework/vue/guides/important-defaults). When a component using the query mounts, or the window regains focus, the screen can show the cached result while the query refetches in the background. The `staleTime` setting determines how long a result counts as fresh. Reaching the end of that period doesn't by itself start a request.

In the [SSR guide for Vue](https://tanstack.com/query/v5/docs/framework/vue/guides/ssr), the server fetches the data into a `QueryClient` cache and the browser restores that state. A list fetched on the server is available under the same key in the browser. The data for the initial render becomes the starting point for the next interaction.

## Implementation

The discussion board uses the `@peterbud/nuxt-query` module. Its [list component](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/components/DiscussionsCollection.vue) waits for the query in `onServerPrefetch()` before the server renders the list. The [app's configuration](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/app/plugins/vue-query.ts) sets `staleTime: 60_000`. For 60 seconds after a fetch, an event that would normally trigger a refetch of stale data can reuse the fresh result. That minute is a choice made for this app, not a library default.

The list and detail queries each keep their key and fetch function together with `queryOptions()`. [After an edit succeeds](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/components/UpdateDiscussion.vue), the app calls [this function](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-tanstack-query/layers/discussions/app/queries/discussions.ts):

```ts
export async function invalidateUpdatedDiscussion(queryClient: QueryClient, id: string): Promise<void> {
  await Promise.all([
    invalidateDiscussionLists(queryClient),
    queryClient.invalidateQueries({ queryKey: DISCUSSION_QUERY_KEYS.detail(id) }),
  ]);
}
```

The first call invalidates list queries whose keys match the list prefix, including lists for different pages. The second targets the detail query for the edited post. Even if the minute hasn't passed, a successful save is a reason to mark those results stale. The screen acknowledges the save before waiting for fresh data.

## What to carry into the next implementation

For another screen, I'd choose its read keys alongside the keys a save should invalidate. I'd also decide how long a cached result can count as fresh when someone returns to that screen. Recording why that screen can reuse a result for that long is more useful for the next implementation than recording the number alone.

## Summary

TanStack Query can carry a server-fetched result into the browser and treat it as fresh for a chosen period. When a save changes a post, the app can identify the affected lists and detail by key. The screen can respond both to the age of its last read and to a change the app knows just succeeded.
