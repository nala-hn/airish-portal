<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ArtistRelatedGallery from "@/components/artworks/ArtistRelatedGallery.vue";
import type { GallerySelectPayload } from "./GalleryDiscoverBatch.vue";
import { useArtworkDetail } from "@/composables/useArtworkDetail";
import { formatIdr } from "@/lib/format-idr";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useUiStore } from "@/stores/ui.store";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import ArtworkLightbox from "@/components/domain/ArtworkLightbox.vue";
import WebARPreviewModal from "@/components/domain/WebARPreviewModal.vue";
import { useA11ySettings, useReducedMotion } from "@/composables/useA11ySettings";
import { useI18n } from "@/composables/useI18n";
import { useTextToSpeech } from "@/composables/useTextToSpeech";
import { applySeo, buildArtworkJsonLd } from "@/composables/useSeo";
import { routeSeoMap } from "@/router";
import {
  animateMorphToHero,
  centerEnterStartRect,
  createMorphBox,
  finishMorphAfterDelay,
  MORPH_MS,
  waitForHeroRect,
} from "@/composables/useArtworkHeroMorph";

const favorites = useFavoritesStore();
const ui = useUiStore();
const route = useRoute();
const router = useRouter();
const tts = useTextToSpeech("id-ID");

const isOpen = ref(false);
const isClosing = ref(false);
const artworkSlug = ref<string | null>(null);
const { artwork, loading: detailLoading, error: detailError, reload: reloadDetail } = useArtworkDetail(artworkSlug);
const priceFormatted = computed(() => (artwork.value ? formatIdr(artwork.value.priceMonthly) : ""));
const cascadeVisible = ref(false);
const heroVisible = ref(false);
const headerOpacity = ref(0);
const bootstrapHeroImage = ref<string | null>(null);

const displayHeroImage = computed(() => artwork.value?.image ?? bootstrapHeroImage.value ?? "");
const showDetailShell = computed(() => isOpen.value && Boolean(artwork.value || bootstrapHeroImage.value));
const showStandaloneLoading = computed(
  () => isOpen.value && detailLoading.value && !artwork.value && !bootstrapHeroImage.value,
);
const showStandaloneError = computed(
  () => isOpen.value && !detailLoading.value && !artwork.value && !bootstrapHeroImage.value,
);

const overlayRef = ref<HTMLElement | null>(null);
const scrollRef = ref<HTMLElement | null>(null);
const heroRef = ref<HTMLElement | null>(null);
const heroImgRef = ref<HTMLImageElement | null>(null);
const headerRef = ref<HTMLElement | null>(null);

let activeCard: HTMLElement | null = null;
let activeImg: HTMLImageElement | null = null;

const artist = computed(() =>
  artwork.value
    ? {
        name: artwork.value.artistName,
        avatar: artwork.value.artistAvatar,
        diagnosisLabel: artwork.value.artistSpecialty,
        bio: artwork.value.artistBio,
        age: artwork.value.artistAge,
        city: artwork.value.artistCity,
      }
    : null,
);
const lightboxOpen = ref(false);
const arOpen = ref(false);

const reducedMotion = useReducedMotion();
const { t } = useI18n();
const { speechLang } = useA11ySettings();

const narrationText = computed(() => {
  if (!artwork.value) return "";
  return t("artworks.narration", {
    title: artwork.value.title,
    artist: artwork.value.artistName,
    age: artwork.value.artistAge != null ? String(artwork.value.artistAge) : "",
    description: artwork.value.visualA11yDescription,
    notes: artwork.value.curatorNotes,
  });
});

function ambientStyle(url: string) {
  return { backgroundImage: `url("${url}")` };
}

function restoreSourceImage() {
  if (activeImg) activeImg.style.visibility = "";
}

function abortOpenMorph(morphBox: HTMLDivElement | null) {
  morphBox?.remove();
  restoreSourceImage();
  heroVisible.value = true;
  headerOpacity.value = 1;
  setTimeout(() => {
    cascadeVisible.value = true;
  }, 180);
  void nextTick(() => rubberBand(heroRef.value));
}

async function runOpenMorphToHero(startRect: DOMRect, imageSrc: string, sourceImg: HTMLImageElement | null) {
  const morphBox = createMorphBox(imageSrc, startRect);

  cascadeVisible.value = false;
  heroVisible.value = false;
  headerOpacity.value = 0;

  const targetRect = await waitForHeroRect(heroRef);
  if (!targetRect || targetRect.width <= 0) {
    abortOpenMorph(morphBox);
    return;
  }

  if (sourceImg) sourceImg.style.visibility = "hidden";

  if (scrollRef.value) {
    scrollRef.value.scrollTop = 0;
    scrollRef.value.scrollLeft = 0;
  }

  animateMorphToHero(morphBox, targetRect, {
    onHeaderShow: () => {
      headerOpacity.value = 1;
    },
  });

  setTimeout(() => {
    cascadeVisible.value = true;
  }, 180);

  finishMorphAfterDelay(
    morphBox,
    {
      showHero: () => {
        heroVisible.value = true;
        if (scrollRef.value) scrollRef.value.style.scrollBehavior = "";
        void nextTick(() => rubberBand(heroRef.value));
      },
    },
    MORPH_MS,
  );
}

async function openWithMorph(payload: GallerySelectPayload) {
  if (isClosing.value) return;
  activeCard = payload.cardEl;
  activeImg = payload.imgEl;
  const imageSrc = payload.imgEl.currentSrc || payload.imgEl.src || payload.artwork.image;
  bootstrapHeroImage.value = payload.artwork.image || imageSrc;
  artworkSlug.value = payload.artwork.slug;
  ui.setOverlayOpen(true);
  isOpen.value = true;

  if (reducedMotion.value) {
    headerOpacity.value = 1;
    heroVisible.value = true;
    cascadeVisible.value = true;
    void nextTick(() => rubberBand(heroRef.value));
    return;
  }

  const startRect = payload.imgEl.getBoundingClientRect();
  await nextTick();
  await runOpenMorphToHero(startRect, imageSrc, payload.imgEl);
}

async function openWithEnterMorph(slug: string) {
  if (isClosing.value) return;
  activeCard = null;
  activeImg = null;
  artworkSlug.value = slug;
  bootstrapHeroImage.value = `https://picsum.photos/seed/${encodeURIComponent(slug)}/600/800`;
  ui.setOverlayOpen(true);
  isOpen.value = true;

  if (reducedMotion.value) {
    headerOpacity.value = 1;
    heroVisible.value = true;
    cascadeVisible.value = true;
    void nextTick(() => rubberBand(heroRef.value));
    return;
  }

  const imageSrc = bootstrapHeroImage.value;
  const startRect = centerEnterStartRect();
  await nextTick();
  await runOpenMorphToHero(startRect, imageSrc, null);
}

function openWithoutMorph(slug: string) {
  artworkSlug.value = slug;
  bootstrapHeroImage.value = null;
  isOpen.value = true;
  headerOpacity.value = 1;
  heroVisible.value = true;
  cascadeVisible.value = true;
  ui.setOverlayOpen(true);
  void nextTick(() => rubberBand(heroRef.value));
}

function rubberBand(el: HTMLElement | null) {
  if (!el || reducedMotion.value) return;
  el.classList.remove("rubberBand");
  void el.offsetWidth;
  el.classList.add("rubberBand");
  setTimeout(() => el.classList.remove("rubberBand"), 700);
}

async function closeWithMorph(fromPopState = false) {
  if (isClosing.value || !isOpen.value) return;
  tts.stop();
  isClosing.value = true;
  cascadeVisible.value = false;
  headerOpacity.value = 0;

  const heroRect = heroImgRef.value?.getBoundingClientRect();
  const endRect = activeImg?.getBoundingClientRect();
  const isHeroVisible = heroRect ? heroRect.bottom > 60 && heroRect.top < window.innerHeight : false;

  if (reducedMotion.value || !endRect || !isHeroVisible || endRect.width <= 0) {
    isOpen.value = false;
    ui.setOverlayOpen(false);
    if (activeImg) activeImg.style.visibility = "";
    rubberBand(activeCard?.querySelector(".bento-img-wrap, .new-art-img-wrap") as HTMLElement ?? activeCard);
    bootstrapHeroImage.value = null;
    activeCard = null;
    activeImg = null;
    artworkSlug.value = null;
    isClosing.value = false;
    emit("closed", fromPopState);
    return;
  }

  const morphBox = document.createElement("div");
  morphBox.className = "artwork-morph-img-box";
  if (heroRect) {
    Object.assign(morphBox.style, {
      top: `${heroRect.top}px`,
      left: `${heroRect.left}px`,
      width: `${heroRect.width}px`,
      height: `${heroRect.height}px`,
      borderRadius: "28px",
      zIndex: "99999",
    });
  }
  const morphImg = document.createElement("img");
  morphImg.src = heroImgRef.value?.src ?? "";
  morphBox.appendChild(morphImg);
  document.body.appendChild(morphBox);
  heroVisible.value = false;

  requestAnimationFrame(() => {
    morphBox.style.top = `${endRect.top}px`;
    morphBox.style.left = `${endRect.left}px`;
    morphBox.style.width = `${endRect.width}px`;
    morphBox.style.height = `${endRect.height}px`;
    morphBox.style.borderRadius = "16px";
  });

  setTimeout(() => {
    isOpen.value = false;
    ui.setOverlayOpen(false);
    morphBox.remove();
    if (activeImg) activeImg.style.visibility = "";
    rubberBand(activeCard?.querySelector(".bento-img-wrap, .new-art-img-wrap") as HTMLElement ?? activeCard);
    bootstrapHeroImage.value = null;
    activeCard = null;
    activeImg = null;
    artworkSlug.value = null;
    isClosing.value = false;
    emit("closed", fromPopState);
  }, MORPH_MS);
}

function onBack() {
  tts.stop();
  emit("back");
}

function openGalleryArtwork(slug: string) {
  if (slug === artworkSlug.value) return;
  tts.stop();
  artworkSlug.value = slug;
  headerOpacity.value = 1;
  heroVisible.value = true;
  cascadeVisible.value = true;
  if (scrollRef.value) {
    scrollRef.value.scrollTop = 0;
  }
  if (route.name === "artwork-detail") {
    void router.replace({ name: "artwork-detail", params: { slug } });
  } else {
    void router.push({ name: "artwork-detail", params: { slug } });
  }
}

function onRent() {
  if (!artwork.value || artwork.value.status !== "available" || artwork.value.isForRent === false) return;
  tts.stop();
  arOpen.value = false;
  ui.setOverlayOpen(false);
  isOpen.value = false;
  router.push({
    name: "rent",
    params: { artworkSlug: artwork.value.slug },
    hash: "#rentalDurationSection",
  });
}

function onBuy() {
  if (!artwork.value || artwork.value.status !== "available") return;
  tts.stop();
  arOpen.value = false;
  ui.setOverlayOpen(false);
  isOpen.value = false;
  router.push({
    name: "rent",
    params: { artworkSlug: artwork.value.slug },
    query: { mode: "buy" },
  });
}

function toggleFavorite() {
  if (!artwork.value) return;
  favorites.toggle(artwork.value.id);
}

function toggleNarration() {
  if (!narrationText.value) return;
  tts.toggle(narrationText.value, "id-ID");
}

const emit = defineEmits<{ back: []; closed: [fromPopState: boolean] }>();

watch(isOpen, (v) => {
  if (!v) {
    tts.stop();
    const routeName = String(route.name || "");
    if (routeSeoMap[routeName]) applySeo(routeSeoMap[routeName]);
  }
  document.body.style.overflow = v ? "hidden" : "";
});

watch(
  () => [isOpen.value, artwork.value] as const,
  ([open, art]) => {
    if (open && art) {
      applySeo({
        title: `${art.title} — Karya ${art.artistName} (${art.artistSpecialty})`,
        description:
          art.curatorNotes ||
          art.visualA11yDescription ||
          `Sewa atau beli lukisan "${art.title}" karya ${art.artistName} (${art.artistSpecialty}). Dimensi ${art.dimensions}, medium ${art.medium}. Mendanai ${art.esgImpact.therapyHours} jam terapi sensorik ABK.`,
        image: art.image,
        imageAlt: `${art.title} oleh ${art.artistName}`,
        canonicalPath: `/artworks/${art.slug}`,
        type: "product",
        keywords: [art.title, art.artistName, art.artistSpecialty, art.medium, art.artMovement, "sewa lukisan"],
        jsonLd: buildArtworkJsonLd(art),
      });
    }
  },
  { immediate: true },
);

watch(
  () => artwork.value?.image,
  (image) => {
    if (image && heroVisible.value) bootstrapHeroImage.value = null;
  },
);

export type ArtworkDetailOverlayExpose = {
  isOpen: boolean;
  openWithMorph: (payload: GallerySelectPayload) => Promise<void>;
  openWithEnterMorph: (slug: string) => Promise<void>;
  openWithoutMorph: (slug: string) => void;
  closeWithMorph: (fromPopState?: boolean) => Promise<void>;
};

defineExpose({
  isOpen,
  openWithMorph,
  openWithEnterMorph,
  openWithoutMorph,
  closeWithMorph,
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="showStandaloneLoading"
      class="artwork-detail-view-overlay"
      style="display: flex; align-items: center; justify-content: center"
    >
      <BaseLoadingState variant="section" :message="t('artworks.loadingAria')" />
    </div>

    <div
      v-else-if="showStandaloneError"
      class="artwork-detail-view-overlay"
      style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px"
    >
      <BaseErrorState :message="detailError ?? t('common.feedback.notFound')" :show-retry="!!detailError">
        <template #action>
          <BaseButton v-if="detailError" variant="secondary" @click="reloadDetail">
            {{ t("common.feedback.retry") }}
          </BaseButton>
          <BaseButton variant="secondary" @click="onBack">
            {{ t("artworks.cta.back") }}
          </BaseButton>
        </template>
      </BaseErrorState>
    </div>

    <div
      v-else-if="showDetailShell"
      id="artworkDetailOverlay"
      ref="overlayRef"
      class="artwork-detail-view-overlay"
      style="display: flex"
    >
      <div ref="scrollRef" class="detail-scroll-container">
        <div id="detailAmbientStage" class="ambient-artwork-stage detail-ambient-stage" aria-hidden="true">
          <div
            id="detailAmbientCanvas"
            class="ambient-stage-canvas active"
            :style="ambientStyle(displayHeroImage)"
          />
          <div class="ambient-stage-vignette" />
        </div>

        <header ref="headerRef" class="app-header detail-header" :style="{ opacity: headerOpacity }">
          <div class="header-actions">
            <button type="button" class="icon-btn" :aria-label="t('artworks.cta.backToGallery')" @click="onBack">
              <i class="ri-arrow-left-line" />
            </button>
            <span class="detail-nav-title">{{ t("artworks.cta.back") }}</span>
          </div>
          <div class="header-actions">
            <button
              type="button"
              class="icon-btn"
              :class="{ active: artwork ? favorites.isFavorite(artwork.id) : false }"
              :aria-label="t('common.action.saveFavorite')"
              :disabled="!artwork"
              @click="toggleFavorite"
            >
              <i :class="artwork && favorites.isFavorite(artwork.id) ? 'ri-heart-3-fill' : 'ri-heart-3-line'" />
            </button>
            <button type="button" class="icon-btn" :aria-label="t('common.action.shareArtwork')">
              <i class="ri-share-2-line" />
            </button>
          </div>
        </header>

        <main class="main-content detail-main-content overlay-main-content">
          <section
            id="detailHeroSection"
            ref="heroRef"
            class="artwork-hero-stage hero-frame"
            :style="{ visibility: heroVisible ? 'visible' : 'hidden' }"
            @click="lightboxOpen = true"
          >
            <img
              id="detailHeroImg"
              ref="heroImgRef"
              :src="displayHeroImage"
              :alt="artwork?.title ?? t('artworks.loadingAria')"
            />
            <div v-if="artwork" class="hero-bottom-actions">
              <div class="detail-badge-top-left">
                <span id="detailStatusBadge" class="badge-tag" :class="artwork.status === 'rented' || artwork.status === 'sold' ? 'rented' : artwork.status === 'on_hold' ? 'on-hold' : 'available'">
                  {{ artwork.status === "sold" ? t("common.status.sold") : artwork.status === "rented" ? t("common.status.rented") : artwork.status === "on_hold" ? t("common.status.onHold") : t("common.status.available") }}
                </span>
              </div>
              <button id="btnDetailWebAR" type="button" class="btn btn-sm btn-dark" @click.stop="arOpen = true">
                <i class="ri-image-circle-ai-line" />
                {{ t("artworks.cta.previewWall") }}
              </button>
            </div>
          </section>

          <div v-if="detailLoading && !artwork" class="detail-cascade-item is-visible" style="padding: 24px">
            <BaseLoadingState variant="inline" :message="t('artworks.loadingAria')" />
          </div>

          <div
            v-else-if="!artwork && detailError"
            class="detail-cascade-item is-visible"
            style="padding: 24px"
          >
            <BaseErrorState :message="detailError" show-retry @retry="reloadDetail" />
          </div>

          <div v-else-if="artwork" id="detailBodyContent">
            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div class="artwork-meta-header">
                <h2 id="detailTitle">{{ artwork.title }}</h2>
                <div class="artwork-artist-row">
                  <div class="artwork-artist-info">
                    <img id="detailArtistSmallAvatar" :src="artist?.avatar" :alt="artist?.name" />
                    <span id="detailArtistName">{{ artwork.artistName }}</span>
                    <svg class="verified-icon" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <span id="detailArtistSpecialty">{{ artwork.artistSpecialty }}</span>
                </div>
              </div>
              <div class="artwork-specs-grid">
                <div>
                  <span class="spec-item-label">{{ t("artworks.spec.dimensions") }}</span>
                  <strong id="detailDimensions">{{ artwork.dimensions }}</strong>
                </div>
                <div>
                  <span class="spec-item-label">{{ t("artworks.spec.medium") }}</span>
                  <strong id="detailMedium">{{ artwork.medium }}</strong>
                </div>
                <div>
                  <span class="spec-item-label">{{ t("artworks.spec.movement") }}</span>
                  <strong id="detailMovement">{{ artwork.artMovement }}</strong>
                </div>
                <div>
                  <span class="spec-item-label">{{ t("artworks.spec.curator") }}</span>
                  <strong id="detailCurator">{{ t("artworks.spec.curatorFallback") }}</strong>
                </div>
              </div>
            </section>

            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }" :aria-label="t('artworks.section.audioKurator')">
              <div class="audio-kurator-box">
                <button
                  type="button"
                  class="audio-play-btn"
                  :class="{ playing: tts.isPlaying.value, paused: tts.isPaused.value }"
                  :aria-label="tts.isPlaying.value ? t('artworks.section.audioPauseAria') : tts.isPaused.value ? t('artworks.section.audioResumeAria') : t('artworks.section.audioKuratorAria')"
                  @click="toggleNarration"
                >
                  <i :class="tts.isPlaying.value ? 'ri-pause-fill' : 'ri-play-fill'" />
                </button>
                <div class="audio-info">
                  <div class="audio-label flex items-center justify-between">
                    <span :class="{ 'text-[var(--accent-sage)]': tts.isPlaying.value, 'text-[var(--color-warning)]': tts.isPaused.value }">
                      {{ tts.isPlaying.value ? t('artworks.section.audioPlaying') : tts.isPaused.value ? t('artworks.section.audioPaused') : t("artworks.section.audioTitle") }}
                    </span>
                    <button
                      v-if="tts.isSpeaking.value"
                      type="button"
                      class="text-[11px] text-[var(--text-muted)] hover:text-white transition underline"
                      @click.stop="tts.stop()"
                    >
                      {{ t("artworks.section.audioStop") }}
                    </button>
                  </div>
                  <span class="audio-caption">
                    {{ tts.isPaused.value ? t('artworks.section.audioResumeCaption') : t("artworks.section.audioCaption") }}
                  </span>
                </div>
              </div>
            </section>

            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <h3 class="detail-section-title">{{ t("artworks.section.curatorNotes") }}</h3>
              <p id="detailCuratorNotes">{{ artwork.curatorNotes }}</p>
            </section>

            <!-- <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div class="detail-esg-card">
                <div class="detail-esg-header">
                  <span class="detail-esg-badge-title">{{ t("artworks.esg.title") }}</span>
                  <span class="detail-esg-badge-verified">{{ t("artworks.esg.validated") }}</span>
                </div>
                <div class="detail-esg-grid">
                  <div class="detail-esg-item">
                    <span id="detailEsgTherapyVal">{{ artwork.esgImpact.therapyHours }} {{ t("artworks.esg.hours") }}</span>
                    <span class="detail-esg-metric-label">{{ t("artworks.esg.therapy") }}</span>
                  </div>
                  <div class="detail-esg-item">
                    <span id="detailEsgKitVal">{{ artwork.esgImpact.artKitUnits }} {{ t("artworks.esg.sets") }}</span>
                    <span class="detail-esg-metric-label">{{ t("artworks.esg.kit") }}</span>
                  </div>
                  <div class="detail-esg-item">
                    <span id="detailEsgTrustVal">{{ artwork.esgImpact.educationSavingPct }}</span>
                    <span class="detail-esg-metric-label">{{ t("artworks.esg.scholarship") }}</span>
                  </div>
                </div>

                <div class="detail-esg-breakdown-box" style="margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.06);">
                  <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11px; margin-bottom: 6px;">
                    <span style="color: var(--text-muted); font-weight: 500;">
                      <i class="ri-shield-check-line" style="color: var(--accent-sage); margin-right: 4px;" />
                      {{ t("artworks.esg.transparencyTitle") }}
                    </span>
                    <span style="color: var(--accent-sage); font-weight: 600; font-size: 10px;">{{ t("artworks.esg.transparencyBadge") }}</span>
                  </div>
                  <div style="display: flex; gap: 6px; font-size: 10px; color: var(--text-secondary); flex-wrap: wrap;">
                    <span style="background: rgba(82, 183, 136, 0.12); color: var(--accent-sage); padding: 3px 8px; border-radius: 6px; font-weight: 500;">
                      {{ t("artworks.esg.childSavings", { pct: artwork.allocationBreakdown?.childSavingsPct ?? 40 }) }}
                    </span>
                    <span style="background: rgba(224, 169, 109, 0.12); color: var(--accent-gold); padding: 3px 8px; border-radius: 6px; font-weight: 500;">
                      {{ t("artworks.esg.artSupplies", { pct: artwork.allocationBreakdown?.artSuppliesPct ?? 30 }) }}
                    </span>
                    <span style="background: rgba(255, 255, 255, 0.05); color: var(--text-muted); padding: 3px 8px; border-radius: 6px; font-weight: 500;">
                      {{ t("artworks.esg.platformOps", { pct: artwork.allocationBreakdown?.platformOperationsPct ?? 30 }) }}
                    </span>
                  </div>
                </div>
              </div>
            </section> -->

            <section v-if="artist" class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div class="section-header">
                <h3 class="section-title">{{ t("artists.detail.sectionTitle") }}</h3>
                <RouterLink :to="`/artists`" class="section-link">
                  <span class="section-link-text">{{ t("artists.detail.viewProfile") }}</span>
                  <i class="ri-arrow-right-up-line section-link-icon" />
                </RouterLink>
              </div>
              <RouterLink :to="`/artists`" class="bento-card detail-artist-card">
                <img id="detailArtistAvatar" :src="artist.avatar" :alt="artist.name" />
                <div class="detail-artist-info">
                  <div class="artist-card-header-row">
                    <h4 id="detailArtistCardName">{{ artist.name }}</h4>
                    <span v-if="artist.age != null" id="detailArtistCardAge">{{
                      t("artists.detail.yearsOld", { age: artist.age })
                    }}</span>
                  </div>
                  <div class="artist-card-meta-row">
                    <span id="detailArtistCardDiagnosis">{{ artist.diagnosisLabel }}</span>
                    <span v-if="artist.city" class="artist-card-location">
                      <i class="ri-map-pin-line" />
                      <span id="detailArtistCardCity">{{ artist.city }}</span>
                    </span>
                  </div>
                  <p id="detailArtistCardBio">{{ artist.bio }}</p>
                </div>
              </RouterLink>
            </section>

            <ArtistRelatedGallery
              v-if="artwork"
              :artist-id="artwork.artistId"
              :artist-name="artwork.artistName"
              :artist-avatar="artwork.artistAvatar"
              :current-artwork-slug="artwork.slug"
              class="detail-cascade-item"
              :class="{ 'is-visible': cascadeVisible }"
              @select="openGalleryArtwork"
            />

          </div>
        </main>
      </div>

      <div
        v-if="artwork"
        id="detailFloatingBar"
        class="detail-price-bar detail-cascade-item"
        :class="{ 'is-visible': cascadeVisible }"
      >
        <div v-if="artwork.isForRent !== false">
          <span class="detail-price-label">{{ t("artworks.price.monthly") }}</span>
          <strong id="detailPriceBar">{{ priceFormatted }}</strong>
          <span class="detail-price-unit">{{ t("artworks.price.perMonth") }}</span>
          <div v-if="artwork.priceSell && artwork.isForSale !== false" class="text-xs text-[var(--accent-sage)] font-semibold mt-0.5">
            {{ t("artworks.price.buyShort") }} {{ formatIdr(artwork.priceSell) }}
          </div>
        </div>
        <div v-else>
          <span class="detail-price-label">{{ t("artworks.price.buyShort") }}</span>
          <strong id="detailPriceBar">{{ artwork.priceSell ? formatIdr(artwork.priceSell) : "" }}</strong>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="artwork.priceSell && artwork.isForSale !== false"
            id="btnDetailBuyArtwork"
            type="button"
            :class="artwork.isForRent !== false
              ? 'btn btn-secondary border-[var(--accent-sage)] text-[var(--accent-sage)] hover:bg-[var(--accent-sage)]/10'
              : 'btn btn-primary'"
            :disabled="artwork.status !== 'available'"
            @click="onBuy"
          >
            <i class="ri-shopping-bag-3-line" />
            <span>{{ t("artworks.cta.buy") }}</span>
          </button>
          <button
            v-if="artwork.isForRent !== false"
            id="btnDetailOpenRentalSheet"
            type="button"
            class="btn btn-primary"
            :disabled="artwork.status !== 'available'"
            @click="onRent"
          >
            <i class="ri-contract-line" />
            <span>{{
              artwork.status === "available"
                ? t("artworks.cta.rentNow")
                : (artwork.status === "sold" ? t("artworks.cta.sold") : t("artworks.cta.unavailable"))
            }}</span>
          </button>
        </div>
      </div>

      <template v-if="artwork">
        <ArtworkLightbox v-model="lightboxOpen" :image-url="artwork.image" :title="artwork.title" @open-ar="arOpen = true" />
        <WebARPreviewModal
          v-model="arOpen"
          :image-url="artwork.image"
          :title="artwork.title"
          :dimensions="artwork.dimensions"
          @rent="onRent"
        />
      </template>
    </div>
  </Teleport>
</template>
