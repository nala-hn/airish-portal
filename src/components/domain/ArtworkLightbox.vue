<script setup lang="ts">
import { onMounted, onUnmounted, watch } from "vue";
import { useUiStore } from "@/stores/ui.store";
import { useI18n } from "@/composables/useI18n";

const open = defineModel<boolean>({ default: false });
defineProps<{ imageUrl: string; title?: string }>();
const emit = defineEmits<{ (e: "openAr"): void }>();
const ui = useUiStore();
const { t } = useI18n();

watch(open, (v) => ui.setOverlayOpen(v));

function close() {
  open.value = false;
}

function openAr() {
  emit("openAr");
  open.value = false;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && open.value) close();
}

onMounted(() => document.addEventListener("keydown", onKeydown));
onUnmounted(() => document.removeEventListener("keydown", onKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      id="artworkLightboxModal"
      class="artwork-lightbox-modal"
      :class="{ active: open }"
      role="dialog"
      aria-modal="true"
      :aria-label="t('artworks.lightbox.label')"
      @click.self="close"
    >
      <div class="artwork-lightbox-content">
        <button
          id="artworkLightboxCloseBtn"
          type="button"
          class="artwork-lightbox-close icon-btn"
          :aria-label="t('artworks.lightbox.close')"
          @click.stop="close"
        >
          <i class="ri-close-line" />
        </button>
        <img
          id="artworkLightboxImg"
          class="artwork-lightbox-img"
          :src="imageUrl"
          :alt="title ?? t('artworks.lightbox.previewAlt')"
          @click.stop="close"
        />
        <button
          id="artworkLightboxWebARBtn"
          type="button"
          class="artwork-lightbox-webar"
          :aria-label="t('artworks.lightbox.tryOnWall')"
          @click.stop="openAr"
        >
          <i class="ri-image-circle-ai-line" />
          <span>{{ t("artworks.lightbox.tryOnWall") }}</span>
        </button>
      </div>
    </div>
  </Teleport>
</template>
