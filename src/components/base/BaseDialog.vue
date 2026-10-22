<script setup lang="ts">
import { watch } from "vue";
import { useScrollLock } from "@vueuse/core";
import { useUiStore } from "@/stores/ui.store";

interface Props {
  modelValue: boolean;
  title?: string;
  maxWidth?: string;
}
const props = withDefaults(defineProps<Props>(), { maxWidth: "max-w-sm" });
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
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      @click.self="close"
    >
      <div class="glass-panel w-full shadow-2xl" :class="maxWidth">
        <header v-if="title" class="flex items-center justify-between border-b border-[var(--glass-border)] px-5 py-4">
          <h2 class="text-base font-semibold">{{ title }}</h2>
          <button type="button" class="text-[var(--text-muted)]" aria-label="Tutup" @click="close">
            <i class="ri-close-line text-xl" />
          </button>
        </header>
        <div class="px-5 py-4"><slot /></div>
        <footer v-if="$slots.footer" class="flex justify-end gap-2 border-t border-[var(--glass-border)] px-5 py-4">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>
