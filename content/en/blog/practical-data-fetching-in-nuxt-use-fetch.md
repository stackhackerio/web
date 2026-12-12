---
title: "From a server fetch to the screen with useFetch"
published: false
series: practical-data-fetching-in-nuxt
seriesOrder: 2
---

Open a link to a post and its title and body are already there. The browser doesn't need another copy of the post to make the page interactive. That's what I appreciate about Nuxt's `useFetch`: the result Nuxt fetches on the server is the one the browser starts with. Here's how that works on a page where a post can also be edited.

## When it helps

The post detail page has two requirements. Someone following a shared link should see the title and body in the initial HTML. Someone with permission to edit the post should be able to open the editor, save a change, and see the result on that same page. The page needs the post both for the initial render and for the read after a save.

## How it works

[Nuxt's data fetching guide](https://nuxt.com/docs/4.x/getting-started/data-fetching) explains how Nuxt includes the result of a server fetch in its payload. When `useFetch` runs during server-side rendering, Nuxt uses the result to render the HTML. The browser reuses it when it takes over the page. The page declares what to fetch; Nuxt handles the handoff.

Components that need the same data can share `data` and `status` by using [the same AsyncData key and compatible options](https://nuxt.com/docs/4.x/api/composables/use-fetch). Sharing those values is different from handling overlapping requests. With `dedupe: 'defer'`, a call reuses a request for the same key **while that request is still in progress**. This doesn't determine how long a completed result stays fresh.

## Implementation

In this discussion board, the [detail view](https://github.com/hirotaka/pragmatic-nuxt/blob/136bbbd4780a39e49c596e7a446a90a449512850/apps/bulletproof-nuxt/layers/discussions/app/components/DiscussionView.vue) passes the post ID to `useDiscussion()`, which uses `useFetch`. The view displays the returned `data` and keeps the `refresh()` function from the same call.

```ts
const { data: discussion, refresh } = await useDiscussion(() => props.discussionId);
```

The component that renders the body receives the content as a prop. When someone saves an edit, the form sends the update request and notifies the detail view on success. The view calls `refresh()` and closes the editor once the refetch finishes. The form owns the save; the view owns the update to what's on screen. Both the initial read and the read after a save go through the same `useDiscussion()` call.

## What to carry into the next implementation

For another detail page, I'd describe the division this way: the page fetches what it displays, the form writes in response to an action, and the page refetches what it needs after the form reports a successful save. In Nuxt, that means `useFetch` for the page data, `$fetch` for the write, and `refresh()` on the original fetch to read the post again.

Whether the next action should wait depends on what it needs. If it uses the new value, it should wait for the refetch to succeed. If closing the editor doesn't need that value, the app can acknowledge the save first and update the display afterward. If that read fails, the operation to retry is the fetch, not the save.

## Summary

With `useFetch`, the result of the server fetch supplies both the initial HTML and the data the browser starts with. After an edit, the view can call `refresh()` on the fetch it already uses. The same few lines show which post the page displays when it opens and which post it reads again after a save.
