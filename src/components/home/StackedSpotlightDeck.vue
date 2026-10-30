<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { SliderArtwork } from "@/data/mock-home";
import { useStackedDeck } from "@/composables/useStackedDeck";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useReducedMotion } from "@/composables/useA11ySettings";
import { useI18n } from "@/composables/useI18n";

export interface SpotlightSelectPayload {
  artwork: SliderArtwork;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

const props = withDefaults(defineProps<{ artworks: SliderArtwork[]; overlayMode?: boolean }>(), {
  overlayMode: false,
});

const emit = defineEmits<{
  slideChange: [payload: { index: number; artwork: SliderArtwork }];
  openAr: [artwork: SliderArtwork];
  select: [payload: SpotlightSelectPayload];
}>();

const favorites = useFavoritesStore();
const reducedMotion = useReducedMotion();
const { t } = useI18n();
const deckRef = ref<HTMLElement | null>(null);
const count = computed(() => props.artworks.length);

const { currentIndex, goTo } = useStackedDeck(deckRef, count, {
  reduceMotion: reducedMotion,
  onIndexChange: (idx) => {
    const artwork = props.artworks[idx];
    if (artwork) emit("slideChange", { index: idx, artwork });
  },
});

watch(
  () => props.artworks[0],
  (a) => {
    if (a) emit("slideChange", { index: 0, artwork: a });
  },
  { immediate: true },
);

function statusLabel(status: string) {
  if (status === "rented") return t("common.status.rented");
  if (status === "sold") return t("common.status.sold");
  if (status === "on_hold") return t("common.status.onHold");
  return t("common.status.available");
}

function onOpenDetail(e: MouseEvent, art: SliderArtwork) {
  if (!props.overlayMode) return;
  if ((e.target as HTMLElement).closest(".stacked-btn-ar, .stacked-card-like")) return;
  const card = (e.currentTarget as HTMLElement).closest(".stacked-card") as HTMLElement | null;
  const imgEl = card?.querySelector<HTMLImageElement>(".stacked-card-img");
  if (!card || !imgEl) return;
  e.preventDefault();
  emit("select", { artwork: art, cardEl: card, imgEl });
}
</script>

<template>
  <div class="stacked-slider-wrapper">
    <div ref="deckRef" class="stacked-deck-container">
      <div
        v-for="(art, idx) in artworks"
        :key="art.id"
        class="stacked-card"
        :data-index="idx"
        :data-id="art.id"
      >
        <component
          :is="overlayMode ? 'a' : 'RouterLink'"
          :to="overlayMode ? undefined : `/artworks/${art.slug}`"
          :href="overlayMode ? `/artworks/${art.slug}` : undefined"
          class="stacked-card-media"
          :aria-label="t('common.aria.openDetail', { title: art.title })"
          @click="onOpenDetail($event, art)"
        >
          <img :src="art.image" :alt="t('common.aria.artworkBy', { title: art.title, artist: art.artistName })" class="stacked-card-img" draggable="false" />
          <div class="stacked-card-scrim" />
        </component>
        <div class="stacked-card-top">
          <div class="stacked-badge-group">
            <span class="badge-tag" :class="art.status === 'rented' ? 'rented' : art.status === 'sold' ? 'sold' : art.status === 'on_hold' ? 'on-hold' : 'available'">{{ statusLabel(art.status) }}</span>
            <button type="button" class="stacked-btn-ar" :aria-label="t('common.aria.webarArtwork', { title: art.title })" @click.prevent="emit('openAr', art)">
              <i class="ri-tv-line" /> {{ t("common.badge.webar") }}
            </button>
          </div>
          <button
            type="button"
            class="stacked-card-like"
            :class="{ liked: favorites.isFavorite(art.id) }"
            :aria-label="t('common.aria.saveArtwork', { title: art.title })"
            @click.prevent="favorites.toggle(art.id)"
          >
            <i :class="favorites.isFavorite(art.id) ? 'ri-heart-fill' : 'ri-heart-line'" />
          </button>
        </div>
        <div class="stacked-card-info">
          <div class="stacked-title-block">
            <component
              :is="overlayMode ? 'a' : 'RouterLink'"
              :to="overlayMode ? undefined : `/artworks/${art.slug}`"
              :href="overlayMode ? `/artworks/${art.slug}` : undefined"
              class="stacked-title-link"
              @click="onOpenDetail($event, art)"
            >
              <h3 class="stacked-artwork-title">{{ art.title }}&nbsp;<span class="title-arrow">↗</span></h3>
            </component>
            <div class="stacked-artist-info">
              <img :src="art.artistAvatar" :alt="art.artistName" class="stacked-artist-avatar" />
              <span class="stacked-artist-name">{{ art.artistName }}</span>
              <i class="ri-checkbox-circle-fill verified-icon" />
              <span class="stacked-artist-specialty">{{ art.artistSpecialty }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="stacked-controls-row">
      <div class="stacked-dots-wrapper">
        <button
          v-for="(_, i) in artworks"
          :key="i"
          type="button"
          class="stacked-dot"
          :class="{ active: currentIndex === i }"
          :aria-label="t('common.aria.viewSlide', { index: i + 1 })"
          @click="goTo(i)"
        />
      </div>
    </div>
  </div>
</template>
