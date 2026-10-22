<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import AppHeader from "@/components/layout/AppHeader.vue";
import DiscoverFilterBar from "@/components/artworks/DiscoverFilterBar.vue";
import DiscoverLoadMore from "@/components/artworks/DiscoverLoadMore.vue";
import ArtistPinCard from "@/components/cards/ArtistPinCard.vue";
import type { ArtistPinSelectPayload } from "@/components/cards/ArtistPinCard.vue";
import ArtistDetailOverlay from "@/components/domain/ArtistDetailOverlay.vue";
import type { ArtistDetailOverlayExpose } from "@/components/domain/ArtistDetailOverlay.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import { artistFilterChips } from "@/constants/artist-filters";
import type { ArtistFilterKey } from "@/types/artist";
import { useArtistGallery } from "@/composables/useArtistGallery";
import { useArtistMasonry } from "@/composables/useArtistMasonry";
import { useArtistDetailMorph } from "@/composables/useArtistDetailMorph";
import { useUiStore } from "@/stores/ui.store";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const ui = useUiStore();
const { searchQuery } = storeToRefs(ui);
const activeFilter = ref<ArtistFilterKey>("all");
const gridRef = ref<HTMLElement | null>(null);
const overlayRef = ref<ArtistDetailOverlayExpose | null>(null);

const { artists, loading, error, hasNext, fetchNext, init, showEmpty, showGalleryEmpty, isFiltered } = useArtistGallery(
  activeFilter,
  searchQuery,
);
const { scheduleAlign, onImageLoad, getPinRatio } = useArtistMasonry(gridRef);
const { openDetail, closeDetail } = useArtistDetailMorph(overlayRef);

watch(artists, () => scheduleAlign());

onMounted(() => {
  void init();
});

function onPinSelect(payload: ArtistPinSelectPayload) {
  openDetail(payload);
}

function onOverlayBack() {
  closeDetail(false);
}
</script>

<template>
  <div class="artists-page">
    <AppHeader :search-placeholder="t('artists.page.searchPlaceholder')" />

    <main class="main-content artist-main-content" :aria-label="t('artists.page.aria')">
      <DiscoverFilterBar
        v-model="activeFilter"
        :chips="artistFilterChips"
        filter-aria-key="artists.filterAria"
      />

      <BaseErrorState v-if="error" :message="error" @retry="init" />

      <template v-else-if="!isFiltered">
        <BaseEmptyState
          v-if="showGalleryEmpty"
          icon="ri-user-search-line"
          :title="t('artists.empty.title')"
          :description="t('artists.empty.subtitle')"
          compact
        />
        <template v-else>
          <div id="artistMasonryGrid" ref="gridRef" class="artist-masonry-grid">
            <ArtistPinCard
              v-for="(a, index) in artists"
              :key="a.id"
              :artist="a"
              :ratio="getPinRatio(index)"
              @select="onPinSelect"
              @image-load="onImageLoad"
            />
          </div>
          <DiscoverLoadMore :loading="loading" :has-next="hasNext" @load-more="fetchNext" />
        </template>
      </template>

      <template v-else>
        <BaseEmptyState
          v-if="showEmpty"
          icon="ri-user-search-line"
          :title="t('artists.page.empty')"
          compact
        />
        <template v-else>
          <div id="artistMasonryGrid" ref="gridRef" class="artist-masonry-grid">
            <ArtistPinCard
              v-for="(a, index) in artists"
              :key="a.id"
              :artist="a"
              :ratio="getPinRatio(index)"
              @select="onPinSelect"
              @image-load="onImageLoad"
            />
          </div>
          <DiscoverLoadMore :loading="loading" :has-next="hasNext" @load-more="fetchNext" />
        </template>
      </template>

      <BaseLoadingState v-if="loading && !artists.length && !error" variant="section" />
    </main>

    <ArtistDetailOverlay ref="overlayRef" @back="onOverlayBack" />
  </div>
</template>
