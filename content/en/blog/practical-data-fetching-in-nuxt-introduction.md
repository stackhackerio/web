---
title: "Introduction"
date: 2026-12-12
published: true
series: practical-data-fetching-in-nuxt
seriesOrder: 1
---

These days, I use AI agents to generate code. The generated code works as intended, but the implementation often differs from what I expected. For example, the app sometimes contains custom code for tasks I’d rather leave to the framework or a library.

I used to make decisions as I wrote the code: which tasks to leave to the framework or a library and whether to adjust a requirement slightly. When I ask an AI agent to implement something, the hard part is putting those decisions into words.

To explain those decisions more clearly, I’ve spent the past few months exploring how to make use of Nuxt and its libraries in an app. Sometimes a small change to a requirement can simplify the implementation by making it possible to use a feature the framework or a library already provides.

This series uses implementation examples to show how those decisions shape the code. The first topic is data fetching.

## Background

### Sharing fetched data

When I started doing frontend work alongside backend development, data fetching was one of the things I found difficult. In those early React apps, each part of the UI that needed data made its own Ajax request and displayed the result. Each step was straightforward, but as the conditionals and UI updates added up, it got harder to tell what had triggered a change on screen.

One way to organize that data flow was [Flux](https://github.com/facebookarchive/flux/blob/main/docs/In-Depth-Overview.md), a design pattern Facebook proposed for React apps. Fetched data goes into a store that holds application state, and each screen reads the data it needs from that store. In those apps, the application code implemented both the store and its update logic. Later, state management libraries such as [Redux](https://redux.js.org/understanding/history-and-design/prior-art), often used with React, and [Vuex](https://vuex.vuejs.org/) for Vue provided the store itself. With these libraries, an app could share fetched data across screens without a custom-built store.

### Queries and caching

Having data in a store doesn’t mean it still matches what’s on the server. For example, after the app fetches a list of posts, saving a new title on another screen leaves the old title in the list. If the app fetches the list again after a save, it needs code to connect those two operations. The app also decides what to show while the list is being fetched again and how to handle a failed refetch.

React Query (now [TanStack Query](https://tanstack.com/query/latest/docs/framework/vue/overview)) extended React’s declarative approach from rendering the UI to fetching data. A key identifies the data a screen needs, and a function describes how to fetch it. For example, instead of updating the list on screen directly, the save handler uses the list’s key to tell React Query that the data is stale. The screen describes which data it needs instead of spelling out every step from request to render.

In Vue, [Pinia](https://pinia.vuejs.org/introduction.html) succeeded Vuex as the recommended state management library for new apps. [Pinia Colada](https://pinia-colada.esm.dev/why.html) builds on Pinia to handle data fetching and caching. As with React Query, a screen declares the data it needs. When two requests for the same key overlap, Pinia Colada sends only one request. The same approach works in Nuxt apps through Pinia Colada’s dedicated [Nuxt module](https://pinia-colada.esm.dev/nuxt.html).

### Fetching on the server and in the browser

Besides *what* to fetch, there’s also the question of *where* to fetch it. In single-page apps built with React or Vue, a common approach has been to fetch data from an API in the browser and render the UI there. As Next.js and Nuxt gained adoption, it also became more common to fetch the data for the initial render on the server and send the resulting HTML to the browser. The server also needs to pass the data it used to render the page to the browser.

Nuxt 3 introduced [`useFetch`](https://nuxt.com/docs/3.x/api/composables/use-fetch), a common API for fetching data on the server and in the browser. When the server fetches data for the initial render, the browser can reuse that result without making another request.

With `useFetch`, a screen can declare what data it needs and under what conditions to fetch it. If the URL or search parameters are reactive, Nuxt fetches the data again when those values change. Data fetching in Nuxt 3 improved over time. [Nuxt 3.17](https://nuxt.com/blog/v3-17), in particular, reworked the data fetching layer to improve both `useFetch` and `useAsyncData`. In practice, Nuxt’s built-in features can now handle more of an app’s data fetching.

## Summary

Even for the same screen, the work the framework or a library handles depends on the implementation. To decide what to write in the app, it’s important to understand what the framework or a library handles.

In this series, I’ll walk through three implementations of the same features in a Nuxt app: one with `useFetch`, one with Pinia Colada, and one with TanStack Query. We’ll follow the code to see how each screen declares the data it needs and how a saved change makes its way back to the UI.
