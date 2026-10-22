<script setup lang="ts">
defineProps<{ avatarUrl: string }>();
</script>

<template>
  <div class="user-ambient-stage" aria-hidden="true">
    <div class="user-ambient-canvas" :style="{ '--user-ambient-image': `url('${avatarUrl}')` }" />
    <div class="user-ambient-vignette" />
    <div class="user-ambient-scrim" />
  </div>
</template>
