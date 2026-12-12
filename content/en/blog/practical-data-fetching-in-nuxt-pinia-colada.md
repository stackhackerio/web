---
title: "Sharing fetched data across screens with Pinia Colada"
published: false
series: practical-data-fetching-in-nuxt
seriesOrder: 3
---

Open a list, go to a post, then return to the list. The app has already fetched those posts once. Pinia Colada lets Vue screens find that result, along with its loading state, through a query key. What should happen on the way back depends on whether the post changed.

## When it helps

Consider an admin screen listing published posts. If someone opens a post just to read it, the list can display the cached result when they return. If they change the post to a draft, it belongs in a different list. The navigation is the same; what the list needs after a save is not.

## How it works

In [Pinia Colada](https://pinia-colada.esm.dev/why.html), a key identifies the data and a function defines how to fetch it. For a list, the key might include the page number and filters. For a detail view, it includes the post ID. Components using the same key can share both the result and the state of the fetch. Text someone is still typing belongs in the editor. The post fetched from the server belongs in the query. Both fit into a Vue app that uses Pinia without having to keep them in the same place.

The [Nuxt module](https://pinia-colada.esm.dev/nuxt.html) uses the Nuxt payload to transfer server-fetched query results to the browser's cache. The screen reads the query using its key and fetch function. The data used to render the first page on the server is then available for the next interaction in the browser.

## Implementation

In the discussion board's [query and mutation definitions](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/reference/bulletproof-nuxt-pinia-colada/layers/discussions/app/queries/discussions.ts), `defineQueryOptions()` keeps the fetch function for each list or detail query with its key. A list key includes the page number and page size; a detail key includes the post ID. Both start with `['discussions']`.

After a successful save, the mutation's `onSuccess` handler runs this line. It doesn't make the success of the save depend on the refetch finishing.

```ts
void queryCache.invalidateQueries({ key: DISCUSSION_QUERY_KEYS.all }).catch(() => undefined);
```

The common key prefix means that [invalidation](https://pinia-colada.esm.dev/guide/query-invalidation.html) applies to both lists and details beneath it. Invalidating a query marks its cached result as stale. By default, active queries refetch. A query that isn't on screen can stay stale until it's used again.

## What to carry into the next implementation

The code that reads posts and the code that saves them use the same key definitions. For a new edit screen, the question is which results the save could affect. If a post changes publication status, that includes the post itself as well as the published and draft lists. The keys make that decision visible in the save handler.

Keys also help on a screen with a “Load more” button. [`useInfiniteQuery()`](https://pinia-colada.esm.dev/guide/infinite-queries.html) keeps the pages together as one query, so the screen can ask for the next page. A parent ID or filter can identify the list in its key. A page number or a cursor from the response tells the fetch function where to continue.

## Summary

A screen uses a key to read a result, and the save handler uses the same key definitions to identify results that need another read. From the first server-rendered list to a return visit in the browser, the query definition shows which screens share the data and which changes affect it.
