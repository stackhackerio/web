<script setup lang="ts">
const route = useRoute();
const reading = computed(() => route.meta.layout === "reading");
const siteOgImage = computed(() => reading.value && ["/", "/blog", "/blog/"].includes(route.path));
const siteOgImageUrl = withSiteUrl("/og/site.png", { canonical: true });
const colorMode = useColorMode();
const themeColor = computed(() => colorMode.value === "dark" ? "#171717" : "#ffffff");

useHead({
  meta: [
    { charset: "utf-8" },
    { name: "viewport", content: "width=device-width, initial-scale=1" },
    { key: "theme-color", name: "theme-color", content: themeColor },
  ],
  link: [
    { rel: "icon", href: "/favicon.ico" },
  ],
  htmlAttrs: { lang: "en" },
});

useSeoMeta({
  titleTemplate: title => reading.value ? (title === "stackhacker" ? title : `${title} - stackhacker`) : `${title} - Stackhacker UI SaaS template`,
  twitterCard: "summary_large_image",
  ogImage: () => {
    if (siteOgImage.value) return toValue(siteOgImageUrl);
    if (!reading.value) return "https://ui.stackhacker.io/templates/saas-light.png";
  },
  ogImageWidth: () => siteOgImage.value ? 1200 : undefined,
  ogImageHeight: () => siteOgImage.value ? 630 : undefined,
  ogImageAlt: () => siteOgImage.value ? "stackhacker" : undefined,
  twitterImage: () => siteOgImage.value ? toValue(siteOgImageUrl) : undefined,
  twitterImageAlt: () => siteOgImage.value ? "stackhacker" : undefined,
});

if (!useRuntimeConfig().public.readingOnly) {
  const { data: navigation } = await useAsyncData("navigation", () => queryCollectionNavigation("docs"), {
    transform: data => data.find(item => item.path === "/docs")?.children || [],
  });
  const { data: searchSections } = useLazyAsyncData("search", () => queryCollectionSearchSections("docs"), {
    server: false,
  });

  provide("navigation", navigation);
  provide("searchSections", searchSections);
}
</script>

<template>
  <div class="min-h-screen bg-background text-foreground antialiased">
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
