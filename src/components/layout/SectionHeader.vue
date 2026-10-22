<script setup lang="ts">
interface Props {
  title: string;
  linkTo?: string;
  linkLabel?: string;
}
defineProps<Props>();
</script>

<template>
  <div class="flex items-center justify-between px-4">
    <h2 class="text-sm font-semibold uppercase tracking-wide text-[var(--text-primary)]">{{ title }}</h2>
    <RouterLink v-if="linkTo" :to="linkTo" class="flex items-center gap-1 text-xs text-[var(--accent-sage)]">
      {{ linkLabel ?? "Lihat Semua" }}
      <i class="ri-arrow-right-s-line" />
    </RouterLink>
  </div>
</template>
