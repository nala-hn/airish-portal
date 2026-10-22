<script setup lang="ts">
interface Props {
  title: string;
  subtitle?: string;
  badge?: string;
}
defineProps<Props>();
</script>

<template>
  <div class="section-header gallery-section-header">
    <div>
      <h2 class="section-title"><span>{{ title }}</span></h2>
      <span v-if="subtitle" class="gallery-sub-curated">{{ subtitle }}</span>
    </div>
    <span v-if="badge" class="gallery-badge-count">{{ badge }}</span>
  </div>
</template>
