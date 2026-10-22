<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "@/composables/useI18n";

const props = withDefaults(
  defineProps<{
    chips: { id: string; labelKey?: string; label?: string }[];
    filterAriaKey?: string;
  }>(),
  { filterAriaKey: "artworks.filterAria" },
);
const model = defineModel<string>({ default: "all" });

const { t } = useI18n();
const wrapperRef = ref<HTMLElement | null>(null);

function chipLabel(chip: { id: string; labelKey?: string; label?: string }) {
  return chip.labelKey ? t(chip.labelKey) : (chip.label ?? chip.id);
}

function onScroll() {
  const el = wrapperRef.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  el.classList.toggle("is-stuck", rect.top <= 51);
}

onMounted(() => window.addEventListener("scroll", onScroll, { passive: true }));
onUnmounted(() => window.removeEventListener("scroll", onScroll));
</script>

<template>
  <div ref="wrapperRef" class="discover-filter-wrapper">
    <div class="discover-filter-chips filter-scroll" :aria-label="t(props.filterAriaKey)">
      <button
        v-for="chip in chips"
        :key="chip.id"
        type="button"
        class="chip-btn"
        :class="{ active: model === chip.id }"
        @click="model = chip.id"
      >
        {{ chipLabel(chip) }}
      </button>
    </div>
  </div>
</template>
