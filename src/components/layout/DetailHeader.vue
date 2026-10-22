<script setup lang="ts">
import { useRouter } from "vue-router";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useI18n } from "@/composables/useI18n";

interface Props {
  title?: string;
  artworkId?: string;
  showLike?: boolean;
}
const props = withDefaults(defineProps<Props>(), { showLike: false });
const router = useRouter();
const favorites = useFavoritesStore();
const { t } = useI18n();

function share() {
  if (navigator.share) {
    navigator.share({ title: props.title ?? t("common.brand.name"), url: window.location.href }).catch(() => {});
  }
}
</script>

<template>
  <header class="sticky top-0 z-20 flex items-center justify-between px-4 py-3 backdrop-blur-md">
    <button type="button" class="btn-dark h-9 w-9 rounded-full" :aria-label="t('common.action.back')" @click="router.back()">
      <i class="ri-arrow-left-line" />
    </button>
    <span v-if="title" class="max-w-[50%] truncate text-sm font-medium">{{ title }}</span>
    <div class="flex gap-2">
      <button
        v-if="showLike && artworkId"
        type="button"
        class="btn-dark h-9 w-9 rounded-full"
        :class="favorites.isFavorite(artworkId) ? 'text-[var(--color-danger)]' : ''"
        @click="favorites.toggle(artworkId!)"
      >
        <i :class="favorites.isFavorite(artworkId) ? 'ri-heart-fill' : 'ri-heart-line'" />
      </button>
      <button type="button" class="btn-dark h-9 w-9 rounded-full" :aria-label="t('common.action.share')" @click="share">
        <i class="ri-share-forward-line" />
      </button>
    </div>
  </header>
</template>
