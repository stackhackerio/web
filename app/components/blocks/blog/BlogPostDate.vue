<script lang="ts">
const formatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
</script>

<script setup lang="ts">
const props = defineProps<{ date: string | Date }>();
const day = computed(() => new Date(props.date));
</script>

<template>
  <time :datetime="day.toISOString().slice(0, 10)">{{ formatter.format(day) }}</time>
</template>
