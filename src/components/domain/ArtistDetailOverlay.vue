<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { ArtistPinSelectPayload } from "@/components/cards/ArtistPinCard.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useArtistDetail } from "@/composables/useArtistDetail";
import ArtistRelatedGallery from "@/components/artworks/ArtistRelatedGallery.vue";
import { useUiStore } from "@/stores/ui.store";
import { useA11ySettings, useReducedMotion } from "@/composables/useA11ySettings";
import { useI18n } from "@/composables/useI18n";
import { useTextToSpeech } from "@/composables/useTextToSpeech";
import { applySeo, buildArtistJsonLd } from "@/composables/useSeo";
import { routeSeoMap } from "@/router";
import {
  animateMorphToHero,
  centerEnterStartRect,
  createMorphBox,
  DEFAULT_END_SHADOW,
  finishMorphAfterDelay,
  MORPH_MS,
  waitForHeroRect,
} from "@/composables/useArtworkHeroMorph";

const ui = useUiStore();
const route = useRoute();
const router = useRouter();
const tts = useTextToSpeech("id-ID");

const isOpen = ref(false);
const isClosing = ref(false);
const artistSlug = ref<string | null>(null);
const { artist, loading: detailLoading, error: detailError, reload } = useArtistDetail(artistSlug);
const cascadeVisible = ref(false);
const heroVisible = ref(false);
const navOpacity = ref(0);
const bootstrapHeroImage = ref<string | null>(null);

const scrollRef = ref<HTMLElement | null>(null);
const heroRef = ref<HTMLElement | null>(null);
const heroImgRef = ref<HTMLImageElement | null>(null);

let activeCard: HTMLElement | null = null;
let activeImg: HTMLImageElement | null = null;

const heroImage = computed(() => artist.value?.heroImage ?? artist.value?.avatar ?? "");
const displayHeroImage = computed(() => heroImage.value || bootstrapHeroImage.value || "");
const showDetailShell = computed(() => isOpen.value && Boolean(artist.value || bootstrapHeroImage.value));
const showStandaloneLoading = computed(
  () => isOpen.value && detailLoading.value && !artist.value && !bootstrapHeroImage.value,
);
const showStandaloneError = computed(
  () => isOpen.value && !detailLoading.value && detailError.value && !artist.value && !bootstrapHeroImage.value,
);

const reducedMotion = useReducedMotion();
const { t } = useI18n();
const { speechLang } = useA11ySettings();

const ARTIST_MORPH_CREATE = {
  className: "artist-morph-img-box",
  initialBorderRadius: "16px",
  initialBoxShadow: "0 8px 24px -6px rgba(0, 0, 0, 0.55)",
} as const;

const ARTIST_MORPH_END = {
  endBorderRadius: "24px",
  endBoxShadow: DEFAULT_END_SHADOW,
} as const;

function ambientStyle(url: string) {
  return { backgroundImage: url ? `url("${url}")` : undefined };
}

function rubberBand(el: HTMLElement | null) {
  if (!el || reducedMotion.value) return;
  el.classList.remove("rubberBand");
  void el.offsetWidth;
  el.classList.add("rubberBand");
  setTimeout(() => el.classList.remove("rubberBand"), 700);
}

function restoreSourceImage() {
  if (activeImg) activeImg.style.visibility = "";
}

function abortOpenMorph(morphBox: HTMLDivElement | null) {
  morphBox?.remove();
  restoreSourceImage();
  heroVisible.value = true;
  navOpacity.value = 1;
  setTimeout(() => {
    cascadeVisible.value = true;
  }, 180);
  void nextTick(() => rubberBand(heroRef.value));
}

async function runOpenMorphToHero(startRect: DOMRect, imageSrc: string, sourceImg: HTMLImageElement | null) {
  const morphBox = createMorphBox(imageSrc, startRect, ARTIST_MORPH_CREATE);

  cascadeVisible.value = false;
  heroVisible.value = false;
  navOpacity.value = 0;

  const targetRect = await waitForHeroRect(heroRef);
  if (!targetRect || targetRect.width <= 0) {
    abortOpenMorph(morphBox);
    return;
  }

  if (sourceImg) sourceImg.style.visibility = "hidden";

  if (scrollRef.value) {
    scrollRef.value.scrollTop = 0;
  }

  animateMorphToHero(morphBox, targetRect, {
    ...ARTIST_MORPH_END,
    onHeaderShow: () => {
      navOpacity.value = 1;
    },
  });

  setTimeout(() => {
    cascadeVisible.value = true;
  }, 180);

  finishMorphAfterDelay(morphBox, {
    showHero: () => {
      heroVisible.value = true;
      void nextTick(() => rubberBand(heroRef.value));
    },
  });
}

async function openWithMorph(payload: ArtistPinSelectPayload) {
  if (isClosing.value) return;
  activeCard = payload.cardEl;
  activeImg = payload.imgEl;
  const imageSrc = payload.imgEl.currentSrc || payload.imgEl.src || payload.artist.avatar;
  bootstrapHeroImage.value = payload.artist.avatar || imageSrc;
  artistSlug.value = payload.artist.slug;
  ui.setOverlayOpen(true);
  isOpen.value = true;

  if (reducedMotion.value) {
    navOpacity.value = 1;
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
  artistSlug.value = slug;
  bootstrapHeroImage.value = `https://picsum.photos/seed/${encodeURIComponent(slug)}/600/800`;
  ui.setOverlayOpen(true);
  isOpen.value = true;

  if (reducedMotion.value) {
    navOpacity.value = 1;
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
  artistSlug.value = slug;
  bootstrapHeroImage.value = `https://picsum.photos/seed/${encodeURIComponent(slug)}/600/800`;
  isOpen.value = true;
  navOpacity.value = 1;
  heroVisible.value = true;
  cascadeVisible.value = true;
  ui.setOverlayOpen(true);
  void nextTick(() => rubberBand(heroRef.value));
}

async function closeWithMorph(fromPopState = false) {
  if (isClosing.value || !isOpen.value) return;
  isClosing.value = true;
  cascadeVisible.value = false;
  navOpacity.value = 0;
  stopVoice();

  const heroRect = heroImgRef.value?.getBoundingClientRect();
  const endRect = activeImg?.getBoundingClientRect();
  const isHeroVisible = heroRect ? heroRect.bottom > 60 && heroRect.top < window.innerHeight : false;

  if (reducedMotion.value || !endRect || !isHeroVisible || endRect.width <= 0) {
    isOpen.value = false;
    ui.setOverlayOpen(false);
    bootstrapHeroImage.value = null;
    if (activeImg) activeImg.style.visibility = "";
    rubberBand(activeCard?.querySelector(".artist-pin-img-wrap") as HTMLElement ?? activeCard);
    activeCard = null;
    activeImg = null;
    artistSlug.value = null;
    isClosing.value = false;
    emit("closed", fromPopState);
    return;
  }

  const morphBox = createMorphBox(heroImgRef.value?.src ?? "", heroRect!, {
    ...ARTIST_MORPH_CREATE,
    initialBorderRadius: "24px",
  });
  heroVisible.value = false;

  requestAnimationFrame(() => {
    morphBox.style.top = `${endRect.top}px`;
    morphBox.style.left = `${endRect.left}px`;
    morphBox.style.width = `${endRect.width}px`;
    morphBox.style.height = `${endRect.height}px`;
    morphBox.style.borderRadius = "16px";
    morphBox.style.boxShadow = ARTIST_MORPH_CREATE.initialBoxShadow;
  });

  setTimeout(() => {
    isOpen.value = false;
    ui.setOverlayOpen(false);
    morphBox.remove();
    bootstrapHeroImage.value = null;
    if (activeImg) activeImg.style.visibility = "";
    rubberBand(activeCard?.querySelector(".artist-pin-img-wrap") as HTMLElement ?? activeCard);
    activeCard = null;
    activeImg = null;
    artistSlug.value = null;
    isClosing.value = false;
    emit("closed", fromPopState);
  }, MORPH_MS);
}

function stopVoice() {
  tts.stop();
}

function toggleVoice() {
  if (!artist.value?.audioQuoteText) return;
  tts.toggle(artist.value.audioQuoteText, "id-ID");
}

async function shareArtist() {
  if (!artist.value) return;
  const url = `${window.location.origin}/artists?view=${encodeURIComponent(artist.value.slug)}`;
  const text = t("artists.detail.shareTitle", { name: artist.value.name });
  try {
    if (navigator.share) {
      await navigator.share({ title: text, text: artist.value.bio, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  } catch {
    /* user cancelled */
  }
}

function openArtwork(slug: string) {
  stopVoice();
  router.push({ name: "artwork-detail", params: { slug } });
}

function onBack() {
  stopVoice();
  emit("back");
}

const emit = defineEmits<{ back: []; closed: [fromPopState: boolean] }>();

watch(isOpen, (v) => {
  document.body.style.overflow = v ? "hidden" : "";
  if (!v) {
    stopVoice();
    const routeName = String(route.name || "");
    if (routeSeoMap[routeName]) applySeo(routeSeoMap[routeName]);
  }
});

watch(
  () => [isOpen.value, artist.value] as const,
  ([open, art]) => {
    if (open && art) {
      applySeo({
        title: `${art.name} (${art.diagnosisLabel}) — Profil Seniman Inklusif Airish`,
        description: `${art.bio} ${art.uniqueStory || ""}`.trim(),
        image: art.heroImage || art.avatar,
        imageAlt: `Foto ${art.name} — Seniman Airish`,
        canonicalPath: `/artists?view=${encodeURIComponent(art.slug)}`,
        type: "profile",
        keywords: [art.name, art.diagnosisLabel, art.city, "seniman ABK", ...(art.tags || [])],
        jsonLd: buildArtistJsonLd(art),
      });
    }
  },
  { immediate: true },
);

watch(
  () => heroImage.value,
  (image) => {
    if (image && heroVisible.value) bootstrapHeroImage.value = null;
  },
);

export type ArtistDetailOverlayExpose = {
  isOpen: boolean;
  openWithMorph: (payload: ArtistPinSelectPayload) => Promise<void>;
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
      class="artist-detail-overlay active"
      style="display: flex; align-items: center; justify-content: center"
    >
      <BaseLoadingState variant="section" :message="t('artworks.loadingAria')" />
    </div>

    <div
      v-else-if="showStandaloneError"
      class="artist-detail-overlay active"
      style="display: flex; align-items: center; justify-content: center"
    >
      <BaseErrorState :message="detailError ?? ''" compact @retry="reload" />
    </div>

    <div
      v-else-if="showDetailShell"
      id="artistDetailOverlay"
      class="artist-detail-overlay active"
      aria-hidden="false"
    >
      <div class="artist-detail-ambient" aria-hidden="true">
        <div
          id="artistDetailAmbientCanvas"
          class="artist-detail-ambient-canvas"
          :style="ambientStyle(displayHeroImage)"
        />
        <div class="artist-detail-ambient-vignette" />
      </div>

      <div ref="scrollRef" class="artist-detail-scroll-container">
        <nav class="artist-detail-nav" :style="{ opacity: navOpacity }">
          <div class="header-actions">
            <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="onBack">
              <i class="ri-arrow-left-line" />
            </button>
            <span class="detail-nav-title">{{ t("artists.detail.title") }}</span>
          </div>
          <div class="header-actions">
            <button
              type="button"
              class="icon-btn"
              :aria-label="t('artists.detail.shareAria')"
              :disabled="!artist"
              @click="shareArtist"
            >
              <i class="ri-share-2-line" />
            </button>
          </div>
        </nav>

        <section
          ref="heroRef"
          class="artist-detail-hero-stage"
          :style="{ visibility: heroVisible ? 'visible' : 'hidden' }"
        >
          <div class="artist-detail-hero-img-wrap">
            <img
              id="detailHeroImg"
              ref="heroImgRef"
              :src="displayHeroImage"
              :alt="artist ? t('artists.detail.photoAlt', { name: artist.name }) : t('artworks.loadingAria')"
              class="artist-detail-hero-img"
            />
            <div class="artist-detail-hero-scrim" aria-hidden="true" />
          </div>
          <div v-if="artist" class="artist-detail-hero-badges">
            <span id="detailDiagnosisBadge" class="artist-detail-hero-badge">{{ artist.diagnosisLabel }}</span>
            <span id="detailAgeCityBadge" class="artist-detail-hero-badge">{{ artist.age }} {{ t("common.age.years") }}</span>
          </div>
        </section>

        <div v-if="detailLoading && !artist" class="detail-cascade-item is-visible" style="padding: 24px">
          <BaseLoadingState variant="inline" :message="t('artworks.loadingAria')" />
        </div>

        <div v-else-if="!artist && detailError" class="detail-cascade-item is-visible" style="padding: 24px">
          <BaseErrorState :message="detailError" compact @retry="reload" />
        </div>

        <div v-else-if="artist" class="artist-detail-card">
          <section class="detail-cascade-item artist-detail-header-block" :class="{ 'is-visible': cascadeVisible }">
            <div>
              <h1 id="detailArtistName" class="artist-detail-name">{{ artist.name }}</h1>
              <div class="artist-detail-meta-row">
                <span id="detailLocationText" class="artist-detail-meta">
                  <i class="ri-map-pin-line" />
                  {{ artist.city }}
                </span>
                <span id="detailAgeText" class="artist-detail-age">{{ t("artists.detail.yearsOld", { age: artist.age }) }}</span>
              </div>
            </div>
          </section>

          <section class="detail-cascade-item artist-detail-stats" :class="{ 'is-visible': cascadeVisible }">
            <div class="artist-stat-box">
              <span id="detailStatArtworks" class="artist-stat-number artist-stat-num-art">{{ artist.stats.artworksTotal }}</span>
              <span class="artist-stat-lbl">{{ t("artists.detail.stats.artworks") }}</span>
            </div>
            <div class="artist-stat-box">
              <span id="detailStatRented" class="artist-stat-number artist-stat-num-rented">{{ artist.stats.rentedCurrently }}</span>
              <span class="artist-stat-lbl">{{ t("artists.detail.stats.rented") }}</span>
            </div>
            <div
              class="artist-stat-box"
              :title="artist.stats.therapyHoursFromArtworks !== undefined
                ? `${artist.stats.therapyHoursFromArtworks} jam dari total karya + ${artist.stats.therapyHoursFromRentals} jam dari penyewaan`
                : undefined"
            >
              <span id="detailStatTherapy" class="artist-stat-number artist-stat-num-therapy">{{ artist.stats.therapyHoursEarned }} {{ t("artists.detail.stats.hours") }}</span>
              <span class="artist-stat-lbl">{{ t("artists.detail.stats.therapy") }}</span>
            </div>
          </section>

          <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
            <div class="artist-audio-narrator-box">
              <button
                id="btnPlayVoice"
                type="button"
                class="artist-voice-play-btn"
                :class="{ playing: tts.isPlaying.value, paused: tts.isPaused.value }"
                :aria-label="tts.isPlaying.value ? 'Jeda suara seniman' : tts.isPaused.value ? 'Lanjutkan suara seniman' : t('artists.detail.voicePlay')"
                @click="toggleVoice"
              >
                <i :class="tts.isPlaying.value ? 'ri-pause-fill' : 'ri-play-fill'" />
              </button>
              <div class="artist-audio-text-wrap flex-1">
                <div class="flex items-center justify-between">
                  <span class="artist-audio-title">{{ artist.name }}</span>
                  <button
                    v-if="tts.isSpeaking.value"
                    type="button"
                    class="text-[11px] text-[var(--text-muted)] hover:text-white transition underline cursor-pointer"
                    @click.stop="stopVoice"
                  >
                    Hentikan
                  </button>
                </div>
                <span id="detailAudioQuoteText" class="artist-audio-quote-preview">"{{ artist.audioQuoteText }}"</span>
                <span v-if="tts.isPaused.value" class="text-[11px] text-[var(--color-warning)] block mt-0.5">
                  Audio dijeda. Klik tombol play untuk melanjutkan.
                </span>
              </div>
            </div>
          </section>

          <section class="detail-cascade-item artist-story-box" :class="{ 'is-visible': cascadeVisible }">
            <h3 class="section-title mb-3">{{ t("artists.detail.uniqueStory") }}</h3>
            <p id="detailUniqueStoryText">{{ artist.uniqueStory }}</p>
            <div class="artist-creative-quote">
              <strong>{{ t("artists.detail.creativeProcess") }}</strong>
              <span id="detailCreativeProcessText">{{ artist.creativeProcess }}</span>
            </div>
          </section>

          <ArtistRelatedGallery
            :artist-id="artist.id"
            :artist-name="artist.name"
            :artist-avatar="artist.avatar"
            class="detail-cascade-item"
            :class="{ 'is-visible': cascadeVisible }"
            @select="openArtwork"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>
