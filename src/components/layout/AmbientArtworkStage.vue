<script setup lang="ts">
import { ref, watch } from "vue";
import { stageColorMap } from "@/data/mock-home";

const props = defineProps<{ imageUrl: string; artworkId?: string }>();
const canvasAUrl = ref("");
const canvasBUrl = ref("");
const activeCanvas = ref<"A" | "B">("A");

function applyColors(id?: string) {
  const colors = id ? stageColorMap[id] : null;
  if (colors) {
    document.documentElement.style.setProperty("--stage-primary", colors.primary);
    document.documentElement.style.setProperty("--stage-secondary", colors.secondary);
    document.documentElement.style.setProperty("--stage-accent", colors.accent);
  }
}

watch(
  () => props.imageUrl,
  (url, prev) => {
    if (!url) return;
    applyColors(props.artworkId);
    if (!prev) {
      canvasAUrl.value = url;
      activeCanvas.value = "A";
      return;
    }
    if (activeCanvas.value === "A") {
      canvasBUrl.value = url;
      activeCanvas.value = "B";
    } else {
      canvasAUrl.value = url;
      activeCanvas.value = "A";
    }
  },
  { immediate: true },
);

watch(
  () => props.artworkId,
  (id) => applyColors(id),
  { immediate: true },
);
</script>

<template>
  <div class="ambient-artwork-stage" aria-hidden="true">
    <div class="ambient-stage-canvas" :class="{ active: activeCanvas === 'A' }" :style="{ backgroundImage: canvasAUrl ? `url('${canvasAUrl}')` : undefined }" />
    <div class="ambient-stage-canvas" :class="{ active: activeCanvas === 'B' }" :style="{ backgroundImage: canvasBUrl ? `url('${canvasBUrl}')` : undefined }" />
    <div class="ambient-stage-vignette" />
  </div>
</template>
