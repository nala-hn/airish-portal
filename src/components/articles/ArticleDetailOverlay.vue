<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { ArticleBentoSelectPayload } from "@/components/cards/ArticleBentoCard.vue";
import { getAuthorAvatar } from "@/data/mock";
import { useArticleDetail } from "@/composables/useArticleDetail";
import { useArticleRelated } from "@/composables/useArticleRelated";
import { useUiStore } from "@/stores/ui.store";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useReducedMotion } from "@/composables/useA11ySettings";
import { useI18n } from "@/composables/useI18n";
import { useTextToSpeech } from "@/composables/useTextToSpeech";
import { applySeo, buildArticleJsonLd } from "@/composables/useSeo";
import { routeSeoMap } from "@/router";

const { t } = useI18n();
const tts = useTextToSpeech("id-ID");
const route = useRoute();
const router = useRouter();
const ui = useUiStore();

const isOpen = ref(false);
const isClosing = ref(false);
const articleSlug = ref<string | null>(null);
const { article, loading: detailLoading, error: detailError, reload } = useArticleDetail(articleSlug);
const { relatedArticles, loading: relatedLoading } = useArticleRelated(articleSlug);
const cascadeVisible = ref(false);
const heroVisible = ref(false);
const headerOpacity = ref(0);
const bookmarked = ref(false);

const scrollRef = ref<HTMLElement | null>(null);
const heroRef = ref<HTMLElement | null>(null);
const heroImgRef = ref<HTMLImageElement | null>(null);

let activeCard: HTMLElement | null = null;
let activeImg: HTMLImageElement | null = null;

const reducedMotion = useReducedMotion();

function ambientStyle(url: string) {
  return { backgroundImage: `url("${url}")` };
}

function rubberBand(el: HTMLElement | null) {
  if (!el || reducedMotion.value) return;
  el.classList.remove("rubberBand");
  void el.offsetWidth;
  el.classList.add("rubberBand");
  setTimeout(() => el.classList.remove("rubberBand"), 700);
}

async function openWithMorph(payload: ArticleBentoSelectPayload) {
  if (isClosing.value) return;
  activeCard = payload.cardEl;
  activeImg = payload.imgEl;
  articleSlug.value = payload.article.slug;
  bookmarked.value = false;
  ui.setOverlayOpen(true);

  if (reducedMotion.value) {
    isOpen.value = true;
    headerOpacity.value = 1;
    heroVisible.value = true;
    cascadeVisible.value = true;
    return;
  }

  const startRect = payload.imgEl.getBoundingClientRect();
  const morphBox = document.createElement("div");
  morphBox.className = "artwork-morph-img-box";
  Object.assign(morphBox.style, {
    top: `${startRect.top}px`,
    left: `${startRect.left}px`,
    width: `${startRect.width}px`,
    height: `${startRect.height}px`,
    borderRadius: "16px",
    zIndex: "99999",
  });
  const morphImg = document.createElement("img");
  morphImg.src = payload.imgEl.currentSrc || payload.imgEl.src;
  morphBox.appendChild(morphImg);
  document.body.appendChild(morphBox);
  void morphBox.offsetWidth;

  isOpen.value = true;
  await nextTick();

  if (scrollRef.value) scrollRef.value.scrollTop = 0;
  cascadeVisible.value = false;
  heroVisible.value = false;
  headerOpacity.value = 0;
  payload.imgEl.style.visibility = "hidden";

  await nextTick();
  const targetRect = heroRef.value?.getBoundingClientRect();
  if (!targetRect) {
    morphBox.remove();
    payload.imgEl.style.visibility = "";
    heroVisible.value = true;
    headerOpacity.value = 1;
    setTimeout(() => (cascadeVisible.value = true), 180);
    return;
  }

  requestAnimationFrame(() => {
    morphBox.style.top = `${targetRect.top}px`;
    morphBox.style.left = `${targetRect.left}px`;
    morphBox.style.width = `${targetRect.width}px`;
    morphBox.style.height = `${targetRect.height}px`;
    morphBox.style.borderRadius = "24px";
    morphBox.style.boxShadow = "0 20px 50px rgba(0, 0, 0, 0.7), 0 0 30px rgba(148, 210, 189, 0.16)";
    headerOpacity.value = 1;
  });

  setTimeout(() => {
    cascadeVisible.value = true;
  }, 180);

  setTimeout(() => {
    heroVisible.value = true;
    morphBox.remove();
    rubberBand(heroRef.value);
  }, 200);
}

function openWithoutMorph(slug: string) {
  articleSlug.value = slug;
  isOpen.value = true;
  ui.setOverlayOpen(true);
  headerOpacity.value = 1;
  heroVisible.value = true;
  cascadeVisible.value = true;
  bookmarked.value = false;
  nextTick(() => rubberBand(heroRef.value));
}

async function closeWithMorph(fromPopState = false) {
  if (isClosing.value || !isOpen.value) return;
  isClosing.value = true;
  cascadeVisible.value = false;
  headerOpacity.value = 0;
  stopAudio();

  const heroRect = heroImgRef.value?.getBoundingClientRect();
  const endRect = activeImg?.getBoundingClientRect();
  const isHeroVisible = heroRect ? heroRect.bottom > 60 && heroRect.top < window.innerHeight : false;

  if (reducedMotion.value || !endRect || !isHeroVisible || endRect.width <= 0) {
    isOpen.value = false;
    ui.setOverlayOpen(false);
    if (activeImg) activeImg.style.visibility = "";
    rubberBand(activeCard?.querySelector(".bento-img-wrap, .new-art-img-wrap") as HTMLElement ?? activeCard);
    activeCard = null;
    activeImg = null;
    articleSlug.value = null;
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
      borderRadius: "24px",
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
    activeCard = null;
    activeImg = null;
    articleSlug.value = null;
    isClosing.value = false;
    emit("closed", fromPopState);
  }, 200);
}

function switchArticle(slug: string) {
  if (slug === articleSlug.value) {
    scrollRef.value?.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  articleSlug.value = slug;
  cascadeVisible.value = false;
  stopAudio();
  setTimeout(() => {
    cascadeVisible.value = true;
    scrollRef.value?.scrollTo({ top: 0, behavior: "smooth" });
  }, 80);
}

function stopAudio() {
  tts.stop();
}

function toggleAudio() {
  if (!article.value) return;
  const text = article.value.speechText || article.value.summary || "";
  if (!text) return;
  tts.toggle(text, "id-ID");
}

function toggleBookmark() {
  bookmarked.value = !bookmarked.value;
}

async function shareArticle() {
  if (!article.value) return;
  const url = `${window.location.origin}/articles?view=${encodeURIComponent(article.value.slug)}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: article.value.title, text: article.value.summary, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  } catch {
    /* cancelled */
  }
}

function onBack() {
  emit("back");
}

function goPartnership() {
  ui.setOverlayOpen(false);
  isOpen.value = false;
  void router.push("/partnership");
}

const emit = defineEmits<{ back: []; closed: [fromPopState: boolean] }>();

watch(isOpen, (v) => {
  document.body.style.overflow = v ? "hidden" : "";
  if (!v) {
    stopAudio();
    const routeName = String(route.name || "");
    if (routeSeoMap[routeName]) applySeo(routeSeoMap[routeName]);
  }
});

watch(
  () => [isOpen.value, article.value] as const,
  ([open, art]) => {
    if (open && art) {
      applySeo({
        title: `${art.title} — Literasi Seni Inklusif Airish`,
        description: art.summary,
        image: art.image,
        imageAlt: art.title,
        canonicalPath: `/articles/${art.slug}`,
        type: "article",
        author: art.author,
        section: art.category || "Seni Inklusif & CSR",
        keywords: [art.title, art.author, art.category, "literasi seni inklusif", "CSR Airish"],
        jsonLd: buildArticleJsonLd(art),
      });
    }
  },
  { immediate: true },
);

export type ArticleDetailOverlayExpose = {
  isOpen: boolean;
  openWithMorph: (payload: ArticleBentoSelectPayload) => Promise<void>;
  openWithoutMorph: (slug: string) => void;
  closeWithMorph: (fromPopState?: boolean) => Promise<void>;
};

defineExpose({
  isOpen,
  openWithMorph,
  openWithoutMorph,
  closeWithMorph,
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen && detailLoading && !article"
      class="artwork-detail-view-overlay article-detail-view-overlay"
      style="display: flex; align-items: center; justify-content: center"
    >
      <BaseLoadingState variant="section" :message="t('common.feedback.loading')" />
    </div>

    <div
      v-else-if="isOpen && detailError && !article"
      class="artwork-detail-view-overlay article-detail-view-overlay"
      style="display: flex; align-items: center; justify-content: center"
    >
      <BaseErrorState :message="detailError" compact @retry="reload" />
    </div>

    <div
      v-else-if="isOpen && article"
      id="articleDetailOverlay"
      class="artwork-detail-view-overlay article-detail-view-overlay"
      style="display: flex"
    >
      <div ref="scrollRef" class="detail-scroll-container">
        <div id="articleAmbientStage" class="ambient-artwork-stage detail-ambient-stage" aria-hidden="true">
          <div id="articleAmbientCanvas" class="ambient-stage-canvas active" :style="ambientStyle(article.image)" />
          <div class="ambient-stage-vignette" />
        </div>

        <header class="app-header detail-header" :style="{ opacity: headerOpacity }">
          <div class="header-actions">
            <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="onBack">
              <i class="ri-arrow-left-line" />
            </button>
            <span class="detail-nav-title">{{ t("articles.detail.title") }}</span>
          </div>
          <div class="header-actions">
            <button
              type="button"
              class="icon-btn"
              :class="{ active: bookmarked }"
              :aria-label="t('common.action.saveFavorite')"
              @click="toggleBookmark"
            >
              <i :class="bookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-line'" />
            </button>
            <button type="button" class="icon-btn" :aria-label="t('articles.detail.shareArticleAria')" @click="shareArticle">
              <i class="ri-share-2-line" />
            </button>
          </div>
        </header>

        <main class="main-content detail-main-content overlay-main-content">
          <section
            id="articleHeroSection"
            ref="heroRef"
            class="artwork-hero-stage hero-frame"
            :style="{ visibility: heroVisible ? 'visible' : 'hidden' }"
          >
            <img id="articleHeroImg" ref="heroImgRef" :src="article.image" :alt="article.title" />
          </section>

          <div id="articleBodyContent">
            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div class="artwork-meta-header" style="margin-top: 18px">
                <h1 id="articleTitle" class="article-main-title">{{ article.title }}</h1>
                <div class="artwork-artist-row">
                  <div class="artwork-artist-info">
                    <img
                      id="articleAuthorAvatar"
                      :src="getAuthorAvatar(article.author)"
                      :alt="article.author"
                      class="article-author-avatar-img"
                    />
                    <span id="articleAuthorName">{{ article.author }}</span>
                    <svg class="verified-icon" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <span id="articleDateBadge" class="artwork-artist-specialty">{{ article.date }}</span>
                </div>
              </div>
              <div class="artwork-specs-grid">
                <div>
                  <span class="spec-item-label">{{ t("articles.detail.publishedOn") }}</span>
                  <strong id="articleSpecDate">{{ article.date }}</strong>
                </div>
                <div>
                  <span class="spec-item-label">{{ t("articles.detail.readingTime") }}</span>
                  <strong id="articleSpecReadTime">{{ article.readTime }}</strong>
                </div>
              </div>
            </section>

            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }" :aria-label="t('articles.detail.audioSectionAria')">
              <div class="audio-kurator-box article-audio-box">
                <button
                  id="articleAudioPlayBtn"
                  type="button"
                  class="audio-play-btn"
                  :class="{ playing: tts.isPlaying.value, paused: tts.isPaused.value }"
                  :aria-label="tts.isPlaying.value ? 'Jeda narasi artikel' : tts.isPaused.value ? 'Lanjutkan narasi artikel' : t('articles.detail.audioPlayAria')"
                  @click="toggleAudio"
                >
                  <i :class="tts.isPlaying.value ? 'ri-pause-fill' : 'ri-play-fill'" />
                </button>
                <div class="audio-info">
                  <div class="audio-label flex items-center justify-between">
                    <span>{{ tts.isPlaying.value ? "Sedang Membaca Artikel..." : tts.isPaused.value ? "Narasi Artikel Dijeda" : t("articles.detail.audioTitle") }}</span>
                    <button
                      v-if="tts.isSpeaking.value"
                      type="button"
                      class="text-[11px] text-[var(--text-muted)] hover:text-white transition underline cursor-pointer"
                      @click.stop="stopAudio"
                    >
                      Hentikan
                    </button>
                  </div>
                  <span class="audio-caption">
                    {{ tts.isPaused.value ? "Narasi dijeda. Klik tombol play untuk melanjutkan pembacaan." : t("articles.detail.audioCaption") }}
                  </span>
                </div>
              </div>
            </section>

            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div id="articleFullText" class="article-body-prose" v-html="article.content" />
            </section>

            <section class="detail-cascade-item" :class="{ 'is-visible': cascadeVisible }">
              <div class="article-impact-card">
                <div class="article-impact-title">
                  <i class="ri-heart-pulse-fill" />
                  <span>{{ t("articles.detail.impactTitle") }}</span>
                </div>
                <p class="article-impact-desc">
                  {{ t("articles.detail.impactDesc") }}
                </p>
              </div>
            </section>

            <section id="modalRelatedArticlesSection" class="detail-cascade-item related-articles-section" :class="{ 'is-visible': cascadeVisible }">
              <div class="related-articles-header">
                <h3 class="related-articles-title">{{ t("articles.detail.relatedTitle") }}</h3>
                <RouterLink to="/articles" class="section-link" @click="isOpen = false">
                  <span class="section-link-text">{{ t("home.link.viewMore") }}</span>
                  <i class="ri-arrow-right-up-line section-link-icon" />
                </RouterLink>
              </div>
              <BaseLoadingState v-if="relatedLoading" variant="section" class="py-4" />
              <div v-else-if="relatedArticles.length" id="modalRelatedArticlesScroll" class="related-articles-scroll">
                <div
                  v-for="rel in relatedArticles"
                  :key="rel.id"
                  class="related-article-card"
                  @click="switchArticle(rel.slug)"
                >
                  <img :src="rel.image" :alt="rel.title" class="related-article-thumb" loading="lazy" />
                  <div class="related-article-info">
                    <h4 class="related-article-title">{{ rel.title }}</h4>
                    <div class="new-art-artist article-meta related-article-meta">
                      <img :src="getAuthorAvatar(rel.author)" :alt="rel.author" class="new-art-avatar" />
                      <span class="article-author">{{ rel.author }}</span>
                      <span class="article-dot">•</span>
                      <span class="article-date">{{ rel.date }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="detail-cascade-item article-collab-section" :class="{ 'is-visible': cascadeVisible }">
              <div class="article-collab-card">
                <h3 class="article-collab-title">{{ t("articles.detail.collabTitle") }}</h3>
                <p class="article-collab-desc">
                  {{ t("articles.detail.collabDesc") }}
                </p>
                <button type="button" class="article-collab-btn" @click="goPartnership">
                  <span>{{ t("articles.detail.collabCta") }}</span>
                  <i class="ri-arrow-right-line" />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  </Teleport>
</template>
