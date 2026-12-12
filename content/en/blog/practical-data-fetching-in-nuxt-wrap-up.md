---
title: "From the first fetch to a saved change on screen"
published: false
series: practical-data-fetching-in-nuxt
seriesOrder: 5
---

Display a post when the page opens. Reuse the result elsewhere. Show a saved edit wherever the post appears. Each step fits in a short code example, but on a working screen the result of one step becomes the input to the next. Here's what that looks like when someone opens a post and edits it.

## Rendering the first page

A shared link should open a detail page with the title and body already in the HTML. The server fetches the post before rendering. Once the page is interactive, the browser needs the post too. Passing along the server's result lets the browser pick up with the same data.

With `useFetch`, the call that fetches the data for the page also handles that handoff. A query-based screen can instead start the browser's cache with the result fetched on the server. Deciding what goes in the initial HTML also means deciding how the browser will get the data behind it.

## Using the result for the next interaction

A detail view has a component that displays the title and another that opens the editor. The title component needs the title itself. Between the control that opens the editor and the code that reads the post to edit, the post ID may be all that needs to travel. What each component displays or fetches determines what to pass to it.

Moving between a list and a detail view raises another question: what counts as the same list? In Pinia Colada, a key that includes the page number and filters lets the screen find the matching result when someone returns. With TanStack Query, a freshness policy helps determine when that list should be fetched again. Identifying the data matters for both reuse and refetching.

## Showing a saved change where it matters

After an edit, what will the person who saved it see next? If only the body of the open post changed, the detail view can read that post again. A change in publication status also affects the published and draft lists. The keys that identified those lists when the app fetched them can now identify the results that are stale.

Some actions need the new value before they can start. In that case, the next action should wait for a successful refetch. Otherwise, the app can acknowledge the save first and update the display afterward. Treating the save and the read as separate events also makes it possible to retry just the read.

## What to carry into the next implementation

I keep short notes on individual implementation decisions. Writing about a whole interaction helps me see how those decisions fit together. Which list should refetch after a save? Part of the answer was already there when the app first chose how to identify the list and the post.

That gives me something more specific than “do it like the last screen” when I ask an AI agent to build the next one. For example: “As on the existing post detail page, use the result fetched on the server for the initial render. After a change in publication status is saved, reflect it in the detail view and in both the published and draft lists.” That's also a description I can check against the code, whether I wrote it myself or I'm reviewing it.

## Summary

What I wanted to show in this series was where a framework or library helps between opening a page and seeing the result of an action. Knowing which part it handles gives me a concrete decision to carry into the next screen. Thank you to the people who build and maintain these libraries, and to everyone who teaches others how to use them.
