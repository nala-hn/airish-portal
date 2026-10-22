<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ArtworkDetailOverlay from "@/components/artworks/ArtworkDetailOverlay.vue";
import type { ArtworkDetailOverlayExpose } from "@/components/artworks/ArtworkDetailOverlay.vue";
import { useUiStore } from "@/stores/ui.store";

const route = useRoute();
const router = useRouter();
const ui = useUiStore();
const overlayRef = ref<ArtworkDetailOverlayExpose | null>(null);

const slug = computed(() => String(route.params.slug));

function openOverlayForSlug(targetSlug: string) {
  void overlayRef.value?.openWithEnterMorph(targetSlug);
}

async function onBack() {
  await overlayRef.value?.closeWithMorph(true);
  router.back();
}

function teardownOverlay() {
  void overlayRef.value?.closeWithMorph(true);
  ui.setOverlayOpen(false);
  document.body.style.overflow = "";
}

onMounted(() => {
  void nextTick(() => openOverlayForSlug(slug.value));
});

watch(slug, (next) => {
  void nextTick(() => openOverlayForSlug(next));
});

onBeforeUnmount(() => {
  teardownOverlay();
});
</script>

<template>
  <ArtworkDetailOverlay ref="overlayRef" @back="onBack" />
</template>
