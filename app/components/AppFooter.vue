<script setup lang="ts">
import { Button } from "~/components/ui/button";

const columns = [
  { label: "Explore", children: [{ label: "Home", to: "/" }, { label: "Working Assets", to: "/#assets" }, { label: "Technical Radar", to: "/#technical-radar" }] },
  { label: "Open Source", children: [{ label: "Stackhacker UI", to: "https://ui.stackhacker.io" }, { label: "GitHub", to: "https://github.com/stackhacker-ui" }, { label: "Blog", to: "/blog" }] },
  { label: "Connect", children: [{ label: "Start a conversation", to: "mailto:hello@stackhacker.io" }, { label: "Discuss your foundation", to: "mailto:hello@stackhacker.io" }, { label: "Follow the work", to: "/blog" }] },
];
</script>

<template>
  <footer class="border-grid border-t">
    <div class="container grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(18rem,1.25fr)]">
      <div class="grid gap-8 sm:grid-cols-3 md:col-span-2 lg:col-span-3">
        <div
          v-for="column in columns"
          :key="column.label"
          class="space-y-3"
        >
          <h2 class="text-sm font-semibold">
            {{ column.label }}
          </h2>
          <ul class="space-y-2.5">
            <li
              v-for="child in column.children"
              :key="child.label"
            >
              <NuxtLink
                :to="child.to"
                class="text-sm text-muted-foreground hover:text-foreground"
              >
                {{ child.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="max-w-sm space-y-3 lg:ml-auto lg:w-full"
      >
        <div class="space-y-2">
          <h2 class="text-sm font-semibold">
            Start a conversation
          </h2>
          <p class="text-sm/6 text-muted-foreground">
            If you are expanding a business and need technical foundations that can keep up, we should talk.
          </p>
        </div>
        <Button
          as="a"
          href="mailto:hello@stackhacker.io"
          size="sm"
        >
          Discuss your application foundation
        </Button>
      </div>
    </div>

    <div class="border-grid border-t">
      <div class="container flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
        <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <AppLogo class="h-5 w-auto" />
          <p class="text-center text-sm text-muted-foreground sm:text-left">
            Stackhacker is a pragmatic software lab. © {{ new Date().getFullYear() }}
          </p>
        </div>
        <div class="flex items-center gap-1">
          <Button
            as="a"
            href="https://github.com/stackhacker-ui"
            target="_blank"
            rel="noopener noreferrer"
            variant="ghost"
            size="icon"
            aria-label="Stackhacker UI on GitHub"
          >
            <Icon
              name="i-simple-icons-github"
              class="text-xl"
            />
          </Button>
          <Button
            as="a"
            href="https://ui.stackhacker.io"
            target="_blank"
            rel="noopener noreferrer"
            variant="ghost"
            size="icon"
            aria-label="Stackhacker UI website"
          >
            <Icon
              name="i-lucide-globe"
              class="text-xl"
            />
          </Button>
        </div>
      </div>
    </div>
  </footer>
</template>
