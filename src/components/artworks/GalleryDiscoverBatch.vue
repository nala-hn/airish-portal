<script setup lang="ts">
import { computed, nextTick, onMounted } from "vue";
import type { GalleryArtworkCard } from "@/types/artwork";
import { useFavoritesStore } from "@/stores/favorites.store";
import { revealLazyArtImg } from "@/composables/useLazyArtImg";
import { useI18n } from "@/composables/useI18n";

export interface GallerySelectPayload {
  artwork: GalleryArtworkCard;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

const props = defineProps<{
  items?: GalleryArtworkCard[];
  columns?: [GalleryArtworkCard[], GalleryArtworkCard[]];
  deferred?: boolean;
  batchClass?: string;
}>();

const emit = defineEmits<{ select: [payload: GallerySelectPayload] }>();

const favorites = useFavoritesStore();
const { t } = useI18n();

const resolvedColumns = computed((): [GalleryArtworkCard[], GalleryArtworkCard[]] => {
  if (props.columns) return props.columns;
  const items = props.items ?? [];
  return [
    items.filter((i) => i.bentoCol === 0),
    items.filter((i) => i.bentoCol === 1),
  ];
});

function onArtImgLoad(e: Event) {
  revealLazyArtImg(e.target as HTMLImageElement);
}

onMounted(async () => {
  await nextTick();
  document.querySelectorAll(".discover-batch .lazy-art-img").forEach((node) => {
    revealLazyArtImg(node as HTMLImageElement);
  });
});

function onCardClick(e: MouseEvent, art: GalleryArtworkCard) {
  if ((e.target as HTMLElement).closest(".new-art-like-btn")) return;
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector("img") as HTMLImageElement | null;
  if (!imgEl) return;
  e.preventDefault();
  emit("select", { artwork: art, cardEl, imgEl });
}
</script>

<template>
  <div
    class="bento-grid discover-batch"
    :class="[deferred ? 'deferred-section gallery-batch-spaced' : '', batchClass]"
  >
    <div v-for="(col, ci) in resolvedColumns" :key="ci" class="bento-col">
      <a
        v-for="art in col"
        :key="art.id"
        :href="`/artworks/${art.slug}`"
        class="bento-card discover-item"
        :data-art-id="art.id"
        :aria-label="t('common.aria.openDetail', { title: art.title })"
        @click="onCardClick($event, art)"
      >
        <div class="bento-img-wrap" :class="art.aspectClass">
          <img
            :src="art.image"
            :alt="t('common.aria.artworkBy', { title: art.title, artist: art.artistName })"
            class="bento-card-img lazy-art-img"
            loading="lazy"
            @load="onArtImgLoad"
          />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <span class="new-art-badge" :class="art.status === 'rented' ? 'rented' : art.status === 'sold' ? 'sold' : art.status === 'on_hold' ? 'on-hold' : 'available'">
              {{ art.status === "rented" ? t("common.status.rented") : art.status === "sold" ? t("common.status.sold") : art.status === "on_hold" ? t("common.status.onHold") : t("common.status.available") }}
            </span>
            <button
              type="button"
              class="new-art-like-btn"
              :class="{ liked: favorites.isFavorite(art.id) }"
              :data-like-id="art.id"
              :aria-label="t('common.aria.saveArtwork', { title: art.title })"
              @click.prevent="favorites.toggle(art.id)"
            >
              <i :class="favorites.isFavorite(art.id) ? 'ri-heart-fill' : 'ri-heart-line'" />
            </button>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ art.title }}</h4>
          <div class="new-art-artist">
            <img :src="art.artistAvatar" :alt="art.artistName" class="new-art-avatar" loading="lazy" />
            <span class="new-art-name">{{ art.artistName.split(" ")[0] }}</span>
            <template v-if="art.artistAge != null">
              <span class="new-art-dot">•</span>
              <span class="new-art-age">{{ art.artistAge }} {{ t("common.age.years") }}</span>
            </template>
          </div>
        </div>
      </a>
    </div>
  </div>
</template>
