<script setup lang="ts">
import { useA11yToast } from "@/composables/useA11yToast";

const { message, visible } = useA11yToast();
</script>

<template>
  <Teleport to="body">
    <div class="toast-notice" :class="{ show: visible }" role="status" aria-live="polite">
      {{ message }}
    </div>
  </Teleport>
</template>
