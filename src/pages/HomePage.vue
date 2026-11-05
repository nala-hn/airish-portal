<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import AppHeader from "@/components/layout/AppHeader.vue";
import AmbientArtworkStage from "@/components/layout/AmbientArtworkStage.vue";
import HomeSectionHeader from "@/components/home/HomeSectionHeader.vue";
import ArtistScrollRow from "@/components/home/ArtistScrollRow.vue";
import StackedSpotlightDeck from "@/components/home/StackedSpotlightDeck.vue";
import type { SpotlightSelectPayload } from "@/components/home/StackedSpotlightDeck.vue";
import NewArtworkRow from "@/components/home/NewArtworkRow.vue";
import type { LiterasiSelectPayload, NewArtworkSelectPayload } from "@/components/home/NewArtworkRow.vue";
import BentoDiscoverGrid from "@/components/home/BentoDiscoverGrid.vue";
import type { BentoSelectPayload } from "@/components/home/BentoDiscoverGrid.vue";
import StaticBanner from "@/components/home/StaticBanner.vue";
import WebARPreviewModal from "@/components/domain/WebARPreviewModal.vue";
import ArtworkDetailOverlay from "@/components/artworks/ArtworkDetailOverlay.vue";
import type { ArtworkDetailOverlayExpose } from "@/components/artworks/ArtworkDetailOverlay.vue";
import ArtistDetailOverlay from "@/components/domain/ArtistDetailOverlay.vue";
import type { ArtistDetailOverlayExpose } from "@/components/domain/ArtistDetailOverlay.vue";
import ArticleDetailOverlay from "@/components/articles/ArticleDetailOverlay.vue";
import type { ArticleDetailOverlayExpose } from "@/components/articles/ArticleDetailOverlay.vue";
import type { ArtistPinSelectPayload } from "@/components/cards/ArtistPinCard.vue";
import { literasiCardToArticleCard } from "@/mappers/article.mapper";
import { useHomeFeaturedArtists } from "@/composables/useHomeFeaturedArtists";
import { useArtworkDetailMorph } from "@/composables/useArtworkDetailMorph";
import { useArtistDetailMorph } from "@/composables/useArtistDetailMorph";
import { useArticleDetailMorph } from "@/composables/useArticleDetailMorph";
import { useI18n } from "@/composables/useI18n";
import type { SliderArtwork } from "@/data/mock-home";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import SponsorSliderRow from "@/components/home/SponsorSliderRow.vue";
import { usePortalCuration } from "@/composables/usePortalCuration";
import { usePortalBanners } from "@/composables/usePortalBanners";
import { useHomeSponsors } from "@/composables/useHomeSponsors";

const router = useRouter();
const { t } = useI18n();

const {
  loaded,
  portalError,
  reloadAll,
  spotlight,
  spotlightLoading,
  spotlightError,
  spotlightEmpty,
  reloadSpotlight,
  newArt,
  newArtLoading,
  newArtError,
  newArtEmpty,
  reloadNewArt,
  foundHaven,
  foundHavenLoading,
  foundHavenError,
  foundHavenEmpty,
  reloadFoundHaven,
  bento,
  bentoLoading,
  bentoError,
  bentoEmpty,
  reloadBento,
  literasi,
  literasiLoading,
  literasiError,
  literasiEmpty,
  reloadLiterasi,
  getArtworkCardById,
  init: initPortal,
} = usePortalCuration();

const {
  mid: bannerMid,
  footer: bannerFooter,
  midAlt: bannerMidAlt,
  footerAlt: bannerFooterAlt,
  init: initBanners,
} = usePortalBanners();

const {
  artists: featuredArtists,
  loading: featuredLoading,
  error: featuredError,
  showEmpty: featuredEmpty,
  reload: reloadFeatured,
  init: initFeatured,
} = useHomeFeaturedArtists();

const {
  sponsors,
  loading: sponsorsLoading,
  error: sponsorsError,
  reload: reloadSponsors,
  init: initSponsors,
} = useHomeSponsors();

const stageImage = ref("");
const stageArtworkId = ref("");
const arOpen = ref(false);
const arArtwork = ref<SliderArtwork | null>(null);

const artworkOverlayRef = ref<ArtworkDetailOverlayExpose | null>(null);
const artistOverlayRef = ref<ArtistDetailOverlayExpose | null>(null);
const articleOverlayRef = ref<ArticleDetailOverlayExpose | null>(null);

const { openDetail: openArtworkDetail, closeDetail: closeArtworkDetail } = useArtworkDetailMorph(artworkOverlayRef);
const { openDetail: openArtistDetail, closeDetail: closeArtistDetail } = useArtistDetailMorph(artistOverlayRef);
const { openDetail: openArticleDetail, closeDetail: closeArticleDetail } = useArticleDetailMorph(articleOverlayRef);

watch(
  () => spotlight.value[0],
  (first) => {
    if (first) {
      stageImage.value = first.image;
      stageArtworkId.value = first.id;
    }
  },
  { immediate: true },
);

onMounted(() => {
  void Promise.all([initPortal(), initFeatured(), initBanners(), initSponsors()]);
});

function openArtworkFromId(id: string, slug: string, cardEl: HTMLElement, imgEl: HTMLImageElement) {
  const artwork = getArtworkCardById(id);
  if (artwork) {
    openArtworkDetail({ artwork, cardEl, imgEl });
    return;
  }
  artworkOverlayRef.value?.openWithoutMorph(slug);
}

function onArtworkSelect(payload: NewArtworkSelectPayload | LiterasiSelectPayload) {
  if (!("artistAge" in payload.item)) return;
  openArtworkFromId(payload.item.id, payload.item.slug, payload.cardEl, payload.imgEl);
}

function onBentoSelect(payload: BentoSelectPayload) {
  openArtworkFromId(payload.artwork.id, payload.artwork.slug, payload.cardEl, payload.imgEl);
}

function onSpotlightSelect(payload: SpotlightSelectPayload) {
  openArtworkFromId(payload.artwork.id, payload.artwork.slug, payload.cardEl, payload.imgEl);
}

function onArtistSelect(payload: ArtistPinSelectPayload) {
  openArtistDetail(payload);
}

function onLiterasiSelect(payload: NewArtworkSelectPayload | LiterasiSelectPayload) {
  if (!("author" in payload.item)) return;
  openArticleDetail({
    article: literasiCardToArticleCard(payload.item),
    cardEl: payload.cardEl,
    imgEl: payload.imgEl,
  });
}

function onSlideChange({ artwork }: { artwork: SliderArtwork }) {
  stageImage.value = artwork.image;
  stageArtworkId.value = artwork.id;
}

function openAr(artwork: SliderArtwork) {
  arArtwork.value = artwork;
  arOpen.value = true;
}

function onArRent() {
  if (!arArtwork.value || arArtwork.value.status !== "available") return;
  arOpen.value = false;
  router.push({
    name: "rent",
    params: { artworkSlug: arArtwork.value.slug },
    hash: "#rentalDurationSection",
  });
}
</script>

<template>
  <div class="home-page">
    <div v-if="!loaded" class="home-loading-shell">
      <BaseLoadingState variant="page" :message="t('common.feedback.loadingPage')" />
    </div>

    <div v-else-if="portalError" class="home-loading-shell">
      <BaseErrorState :message="portalError" @retry="reloadAll" />
    </div>

    <template v-else>
      <AmbientArtworkStage :image-url="stageImage" :artwork-id="stageArtworkId" />
      <AppHeader />

      <main class="main-content">
        <section :aria-label="t('home.section.ourArtistAria')">
          <HomeSectionHeader :title="t('home.section.ourArtist')" link-to="/artists" :link-label="t('home.link.viewMore')" header-class="our-artist-header" />
          <BaseLoadingState v-if="featuredLoading" variant="inline" :message="t('home.loadingArtists')" />
          <BaseErrorState v-else-if="featuredError" :message="featuredError" compact @retry="reloadFeatured" />
          <BaseEmptyState
            v-else-if="featuredEmpty"
            icon="ri-user-star-line"
            compact
            :title="t('home.empty.artists.title')"
            :description="t('home.empty.artists.subtitle')"
          />
          <ArtistScrollRow v-else-if="featuredArtists.length" :artists="featuredArtists" @select="onArtistSelect" />
        </section>

        <section id="gallerySection" class="stacked-slider-section" :aria-label="t('home.section.artSpotlightAria')">
          <HomeSectionHeader :title="t('home.section.artSpotlight')" link-to="/artworks" :link-label="t('home.link.curatorSelection')" />
          <BaseLoadingState v-if="spotlightLoading" variant="inline" :message="t('home.loadingSection')" />
          <BaseErrorState v-else-if="spotlightError" :message="spotlightError" compact @retry="reloadSpotlight" />
          <BaseEmptyState
            v-else-if="spotlightEmpty"
            icon="ri-slideshow-line"
            compact
            :title="t('home.empty.spotlight.title')"
            :description="t('home.empty.section.subtitle')"
          />
          <StackedSpotlightDeck
            v-else-if="spotlight.length"
            :artworks="spotlight"
            overlay-mode
            @slide-change="onSlideChange"
            @open-ar="openAr"
            @select="onSpotlightSelect"
          />
        </section>

        <SponsorSliderRow
          :sponsors="sponsors"
          :loading="sponsorsLoading"
          :error="sponsorsError"
          @retry="reloadSponsors"
        />

        <section class="new-artwork-section" :aria-label="t('home.section.newArtworkAria')">
          <HomeSectionHeader :title="t('home.section.newArtwork')" :subtitle="t('home.section.newArtworkSub')" link-to="/artworks" :link-label="t('home.link.viewMore')" header-class="home-header-spaced-lg" />
          <BaseLoadingState v-if="newArtLoading" variant="inline" :message="t('home.loadingSection')" />
          <BaseErrorState v-else-if="newArtError" :message="newArtError" compact @retry="reloadNewArt" />
          <BaseEmptyState
            v-else-if="newArtEmpty"
            icon="ri-brush-line"
            compact
            :title="t('home.empty.newArt.title')"
            :description="t('home.empty.section.subtitle')"
          />
          <NewArtworkRow v-else-if="newArt.length" :items="newArt" variant="square" overlay-mode @select="onArtworkSelect" />
        </section>

        <section :aria-label="t('home.section.foundHavenAria')">
          <HomeSectionHeader :title="t('home.section.foundHaven')" :subtitle="t('home.section.foundHavenSub')" link-to="/artworks" :link-label="t('home.link.viewMore')" header-class="home-header-spaced-sm" />
          <BaseLoadingState v-if="foundHavenLoading" variant="inline" :message="t('home.loadingSection')" />
          <BaseErrorState v-else-if="foundHavenError" :message="foundHavenError" compact @retry="reloadFoundHaven" />
          <BaseEmptyState
            v-else-if="foundHavenEmpty"
            icon="ri-landscape-line"
            compact
            :title="t('home.empty.foundHaven.title')"
            :description="t('home.empty.section.subtitle')"
          />
          <NewArtworkRow v-else-if="foundHaven.length" :items="foundHaven" variant="portrait" overlay-mode @select="onArtworkSelect" />
        </section>

        <StaticBanner
          v-if="bannerMid"
          :src="bannerMid"
          :alt="bannerMidAlt ?? t('home.banner.midAlt')"
          variant="mid"
        />

        <section class="discover-section" :aria-label="t('home.section.discover')">
          <HomeSectionHeader :title="t('home.section.discover')" link-to="/artworks" :link-label="t('home.link.viewMore')" header-class="home-artist-section-title" />
          <BaseLoadingState v-if="bentoLoading" variant="inline" :message="t('home.loadingSection')" />
          <BaseErrorState v-else-if="bentoError" :message="bentoError" compact @retry="reloadBento" />
          <BaseEmptyState
            v-else-if="bentoEmpty"
            icon="ri-layout-grid-line"
            compact
            :title="t('home.empty.bento.title')"
            :description="t('home.empty.section.subtitle')"
          />
          <BentoDiscoverGrid v-else-if="bento.length" :artworks="bento" overlay-mode @select="onBentoSelect" />
        </section>

        <!-- <section :aria-label="t('home.section.literasiAria')">
          <HomeSectionHeader :title="t('home.section.literasi')" :subtitle="t('home.section.literasiSub')" link-to="/articles" :link-label="t('home.link.viewMore')" header-class="home-header-spaced-none" />
          <BaseLoadingState v-if="literasiLoading" variant="inline" :message="t('home.loadingSection')" />
          <BaseErrorState v-else-if="literasiError" :message="literasiError" compact @retry="reloadLiterasi" />
          <BaseEmptyState
            v-else-if="literasiEmpty"
            icon="ri-article-line"
            compact
            :title="t('home.empty.literasi.title')"
            :description="t('home.empty.section.subtitle')"
          />
          <NewArtworkRow v-else-if="literasi.length" :items="literasi" variant="landscape" literasi overlay-mode @select="onLiterasiSelect" />
        </section> -->

        <StaticBanner
          v-if="bannerFooter"
          :src="bannerFooter"
          :alt="bannerFooterAlt ?? t('home.banner.footerAlt')"
          variant="footer"
        />
      </main>

      <WebARPreviewModal
        v-if="arArtwork"
        v-model="arOpen"
        :image-url="arArtwork.image"
        :title="arArtwork.title"
        dimensions="90 × 90 cm"
        @rent="onArRent"
      />

      <ArtworkDetailOverlay ref="artworkOverlayRef" @back="closeArtworkDetail(false)" />
      <ArtistDetailOverlay ref="artistOverlayRef" @back="closeArtistDetail(false)" />
      <ArticleDetailOverlay ref="articleOverlayRef" @back="closeArticleDetail(false)" />
    </template>
  </div>
</template>

<style scoped>
.home-page {
  position: relative;
  min-height: 100%;
}

.home-loading-shell {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
