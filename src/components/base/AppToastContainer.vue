<script setup lang="ts">
import { useToastStore } from "@/stores/toast.store";
import BaseToastItem from "@/components/base/BaseToastItem.vue";

const toastStore = useToastStore();
</script>

<template>
  <Teleport to="body">
    <div
      class="toast-container pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-[9999999] flex w-[calc(100%-32px)] max-w-[420px] flex-col gap-2.5"
      role="region"
      aria-label="Notifikasi Aplikasi"
    >
      <TransitionGroup name="toast-item">
        <BaseToastItem
          v-for="toast in toastStore.toasts"
          :key="toast.id"
          :toast="toast"
          @dismiss="toastStore.dismiss"
        />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-item-enter-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-item-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: absolute;
  width: 100%;
}

.toast-item-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.94);
}

.toast-item-leave-to {
  opacity: 0;
  transform: translateY(-16px) scale(0.94);
}

.toast-item-move {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
