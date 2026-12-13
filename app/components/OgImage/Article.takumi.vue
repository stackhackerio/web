<script setup lang="ts">
const { title } = defineProps<{ title: string }>();
const fontSize = computed(() => title.length > 110 ? 52 : title.length > 76 ? 60 : 76);
</script>

<template>
  <div
    class="flex h-full w-full flex-col bg-[#fafafa] px-[88px] pt-[68px] pb-[72px] text-[#171717]"
    style="font-family: Inter"
  >
    <div class="flex border-b-2 border-[#dedede] pb-5 text-[28px] font-bold leading-none">
      stackhacker
    </div>
    <div class="flex flex-1 items-center">
      <div
        class="font-bold leading-[1.13]"
        :style="{ fontSize: `${fontSize}px` }"
      >
        {{ title }}
      </div>
    </div>
  </div>
</template>
