<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import AppHeader from "@/components/layout/AppHeader.vue";
import GallerySectionHeader from "@/components/artworks/GallerySectionHeader.vue";
import DiscoverFilterBar from "@/components/artworks/DiscoverFilterBar.vue";
import GalleryDiscoverBatch from "@/components/artworks/GalleryDiscoverBatch.vue";
import type { GallerySelectPayload } from "@/components/artworks/GalleryDiscoverBatch.vue";
import DiscoverEmptyState from "@/components/artworks/DiscoverEmptyState.vue";
import DiscoverLoadMore from "@/components/artworks/DiscoverLoadMore.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import ArtworkDetailOverlay from "@/components/artworks/ArtworkDetailOverlay.vue";
import type { ArtworkDetailOverlayExpose } from "@/components/artworks/ArtworkDetailOverlay.vue";
import NewArtworkRow from "@/components/home/NewArtworkRow.vue";
import type { NewArtworkSelectPayload, LiterasiSelectPayload } from "@/components/home/NewArtworkRow.vue";
import type { HomeArtworkCard } from "@/data/mock-home";
import StaticBanner from "@/components/home/StaticBanner.vue";
import { useArtworkGallery } from "@/composables/useArtworkGallery";
import { useArtworkDetailMorph } from "@/composables/useArtworkDetailMorph";
import { useUiStore } from "@/stores/ui.store";
import { useI18n } from "@/composables/useI18n";
import { galleryFilterChips } from "@/constants/artwork-filters";
import { homeCardToGalleryCard } from "@/mappers/artwork.mapper";
import { usePortalBanners } from "@/composables/usePortalBanners";
import type { GalleryFilterKey } from "@/types/artwork";

const { t } = useI18n();
const route = useRoute();
const ui = useUiStore();
const { searchQuery } = storeToRefs(ui);
const activeFilter = ref<GalleryFilterKey>("all");
const overlayRef = ref<ArtworkDetailOverlayExpose | null>(null);

const { openDetail, closeDetail } = useArtworkDetailMorph(overlayRef);

const {
  newArtItems,
  newArtLoading,
  newArtError,
  isFiltered,
  galleryItems,
  batch1Columns,
  batch2Columns,
  hasDiscoverBatch2,
  filteredColumns,
  showEmpty,
  discoverLoading,
  discoverError,
  hasNext,
  fetchNext,
  init,
  getCardById,
} = useArtworkGallery(activeFilter, searchQuery);

const showGalleryEmpty = computed(
  () => !isFiltered.value && !discoverLoading.value && !discoverError.value && galleryItems.value.length === 0,
);

const {
  mid: bannerMid,
  footer: bannerFooter,
  midAlt: bannerMidAlt,
  footerAlt: bannerFooterAlt,
  init: initBanners,
} = usePortalBanners();

onMounted(() => {
  if (typeof route.query.q === "string" && route.query.q.trim()) {
    ui.searchQuery = route.query.q.trim();
    ui.searchOpen = true;
  }
  void Promise.all([init(), initBanners()]);
});

function onDiscoverSelect(payload: GallerySelectPayload) {
  openDetail(payload);
}

function onNewArtSelect(payload: NewArtworkSelectPayload | LiterasiSelectPayload) {
  if (!("artistAge" in payload.item)) return;
  const artwork = getCardById(payload.item.id) ?? homeCardToGalleryCard(payload.item as HomeArtworkCard);
  if (!artwork) return;
  openDetail({ artwork, cardEl: payload.cardEl, imgEl: payload.imgEl });
}

function onOverlayBack() {
  closeDetail(false);
}
</script>

<template>
  <div class="artworks-page">
    <AppHeader />

    <main class="main-content">
      <section class="new-artwork-section" :aria-label="t('artworks.section.newArtworkAria')">
        <GallerySectionHeader
          :title="t('artworks.section.newArtwork')"
          :subtitle="t('artworks.section.newArtworkSub')"
          :badge="t('artworks.section.newArtworkBadge')"
        />
        <NewArtworkRow
          v-if="!newArtError"
          :items="newArtItems as HomeArtworkCard[]"
          variant="square"
          overlay-mode
          @select="onNewArtSelect"
        />
        <BaseLoadingState v-if="newArtLoading" variant="inline" :message="t('artworks.loadingAria')" />
        <BaseErrorState
          v-else-if="newArtError"
          :message="newArtError"
          compact
          @retry="init"
        />
      </section>

      <section class="discover-section" :class="{ 'is-filtered': isFiltered }" :aria-label="t('artworks.section.discoverAria')">
        <DiscoverFilterBar v-model="activeFilter" :chips="galleryFilterChips" />

        <BaseErrorState
          v-if="discoverError"
          :message="discoverError"
          @retry="init"
        />

        <template v-else-if="!isFiltered">
          <BaseEmptyState
            v-if="showGalleryEmpty"
            icon="ri-brush-line"
            :title="t('artworks.empty.title')"
            :description="t('artworks.empty.subtitle')"
          />
          <template v-else>
            <GalleryDiscoverBatch :columns="batch1Columns" @select="onDiscoverSelect" />
            <StaticBanner
              v-if="bannerMid && hasDiscoverBatch2"
              :src="bannerMid"
              :alt="bannerMidAlt ?? t('home.banner.midAlt')"
              variant="mid"
              class="gallery-discover-header"
            />
            <GalleryDiscoverBatch :columns="batch2Columns" deferred @select="onDiscoverSelect" />
            <DiscoverLoadMore :loading="discoverLoading" :has-next="hasNext" @load-more="fetchNext" />
            <StaticBanner
              v-if="bannerFooter"
              :src="bannerFooter"
              :alt="bannerFooterAlt ?? t('home.banner.footerAlt')"
              variant="footer"
              class="gallery-footer-banner"
            />
          </template>
        </template>

        <template v-else>
          <GalleryDiscoverBatch v-if="!showEmpty" :columns="filteredColumns" @select="onDiscoverSelect" />
          <DiscoverEmptyState v-else />
          <DiscoverLoadMore
            v-if="!showEmpty"
            :loading="discoverLoading"
            :has-next="hasNext"
            @load-more="fetchNext"
          />
        </template>
      </section>
    </main>

    <ArtworkDetailOverlay ref="overlayRef" @back="onOverlayBack" />
  </div>
</template>
