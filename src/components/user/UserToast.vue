<script setup lang="ts">
defineProps<{ message: string; visible: boolean }>();
</script>

<template>
  <div class="user-toast" :class="{ 'is-show': visible }" role="status" aria-live="polite">
    <i class="ri-check-line" style="color: #4ade80" />
    <span>{{ message }}</span>
  </div>
</template>
