<template>
  <div class="flex min-h-screen flex-col">
    <header>
      <div class="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 pt-9 pb-4 sm:px-8 sm:pt-14 sm:pb-6">
        <NuxtLink
          to="/"
          class="inline-flex min-h-11 items-center text-3xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-4xl"
        >
          stackhacker
        </NuxtLink>
        <nav
          class="flex items-center gap-4"
          aria-label="Main navigation"
        >
          <NuxtLink
            to="/blog"
            class="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
          >
            Articles
          </NuxtLink>
          <ModeSwitcher />
        </nav>
      </div>
    </header>
    <main class="mx-auto w-full max-w-3xl flex-1 px-5 sm:px-8">
      <slot />
    </main>
    <footer class="border-grid border-t">
      <div class="mx-auto max-w-3xl px-5 py-6 text-sm text-muted-foreground sm:px-8">
        © {{ new Date().getFullYear() }} stackhacker
      </div>
    </footer>
  </div>
</template>
