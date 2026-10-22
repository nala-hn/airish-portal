<script setup lang="ts">
import { watch } from "vue";
import { useScrollLock } from "@vueuse/core";
import { useUiStore } from "@/stores/ui.store";

interface Props {
  modelValue: boolean;
  title?: string;
}
const props = defineProps<Props>();
const emit = defineEmits<{ (e: "update:modelValue", v: boolean): void }>();
const ui = useUiStore();
const locked = useScrollLock(document.body);

watch(
  () => props.modelValue,
  (open) => {
    ui.setOverlayOpen(open);
    locked.value = open;
  },
);

function close() {
  emit("update:modelValue", false);
}
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-[100] flex flex-col justify-end bg-black/60 backdrop-blur-sm" @click.self="close">
      <div
        class="mx-auto w-full max-w-shell rounded-t-[var(--radius-lg)] border border-[var(--glass-border)] bg-[var(--bg-secondary)] shadow-2xl"
        style="padding-bottom: env(safe-area-inset-bottom)"
      >
        <div class="flex justify-center py-3">
          <div class="h-1 w-10 rounded-full bg-[var(--glass-border-light)]" />
        </div>
        <header v-if="title" class="flex items-center justify-between px-5 pb-3">
          <h2 class="text-base font-semibold">{{ title }}</h2>
          <button type="button" aria-label="Tutup" @click="close"><i class="ri-close-line text-xl" /></button>
        </header>
        <div class="max-h-[75dvh] overflow-y-auto px-5 pb-6"><slot /></div>
        <footer v-if="$slots.footer" class="border-t border-[var(--glass-border)] px-5 py-4">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>
