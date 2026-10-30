<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getAuthorAvatar } from "@/data/mock";
import { useArticleDetail } from "@/composables/useArticleDetail";
import { useArticleRelated } from "@/composables/useArticleRelated";
import { useTextToSpeech } from "@/composables/useTextToSpeech";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { useI18n } from "@/composables/useI18n";
import { useSeo, buildArticleJsonLd } from "@/composables/useSeo";

const { t } = useI18n();
const tts = useTextToSpeech("id-ID");
const route = useRoute();
const router = useRouter();

const slug = computed(() => String(route.params.slug));
const { article, loading, error, reload } = useArticleDetail(slug);
const { relatedArticles: related, loading: relatedLoading } = useArticleRelated(slug);

useSeo(() =>
  article.value
    ? {
        title: `${article.value.title} — Literasi Seni Inklusif Airish`,
        description: article.value.summary,
        image: article.value.image,
        imageAlt: article.value.title,
        canonicalPath: `/articles/${article.value.slug}`,
        type: "article",
        author: article.value.author,
        section: article.value.category || "Seni Inklusif & CSR",
        keywords: [article.value.title, article.value.author, article.value.category, "literasi seni inklusif", "CSR Airish"],
        jsonLd: buildArticleJsonLd(article.value),
      }
    : null,
);

const bookmarked = ref(false);

function ambientStyle(url: string) {
  return { backgroundImage: `url("${url}")` };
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

async function shareArticle() {
  if (!article.value) return;
  const url = window.location.href;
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
</script>

<template>
  <BaseLoadingState v-if="loading" variant="page" :message="t('common.feedback.loadingPage')" />

  <BaseErrorState v-else-if="error" :message="error" @retry="reload" />

  <div v-else-if="article" class="article-detail-shell">
    <div id="ambientArticleStage" class="ambient-artwork-stage detail-ambient-stage" aria-hidden="true">
      <div id="ambientStageCanvasA" class="ambient-stage-canvas active" :style="ambientStyle(article.image)" />
      <div class="ambient-stage-vignette" />
    </div>

    <header class="app-header detail-header">
      <div class="header-actions">
        <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="router.back()">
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
          @click="bookmarked = !bookmarked"
        >
          <i :class="bookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-line'" />
        </button>
        <button type="button" class="icon-btn" :aria-label="t('articles.detail.shareArticleAria')" @click="shareArticle">
          <i class="ri-share-2-line" />
        </button>
      </div>
    </header>

    <main class="main-content detail-main-content">
      <section id="articleHeroSection" class="artwork-hero-stage hero-frame">
        <img id="articleHeroImg" :src="article.image" :alt="article.title" />
      </section>

      <div id="articleBodyContent">
        <section>
          <div class="artwork-meta-header">
            <h1 class="article-main-title">{{ article.title }}</h1>
            <div class="artwork-artist-row">
              <div class="artwork-artist-info">
                <img :src="getAuthorAvatar(article.author)" :alt="article.author" class="article-author-avatar-img" />
                <span>{{ article.author }}</span>
                <svg class="verified-icon" viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <span class="artwork-artist-specialty">{{ article.date }}</span>
            </div>
          </div>
          <div class="artwork-specs-grid">
            <div>
              <span class="spec-item-label">{{ t("articles.detail.publishedOn") }}</span>
              <strong>{{ article.date }}</strong>
            </div>
            <div>
              <span class="spec-item-label">{{ t("articles.detail.readingTime") }}</span>
              <strong>{{ article.readTime }}</strong>
            </div>
          </div>
        </section>

        <section :aria-label="t('articles.detail.audioSectionAria')">
          <div class="audio-kurator-box article-audio-box">
            <button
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

        <section>
          <div class="article-body-prose" v-html="article.content" />
        </section>

        <section>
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

        <section class="related-articles-section">
          <div class="related-articles-header">
            <h3 class="related-articles-title">{{ t("articles.detail.relatedTitle") }}</h3>
            <RouterLink to="/articles" class="section-link">
              <span class="section-link-text">{{ t("home.link.viewMore") }}</span>
              <i class="ri-arrow-right-up-line section-link-icon" />
            </RouterLink>
          </div>
          <BaseLoadingState v-if="relatedLoading" variant="section" class="py-4" />
          <div v-else-if="related.length" class="related-articles-scroll">
            <RouterLink
              v-for="rel in related"
              :key="rel.id"
              :to="`/articles/${rel.slug}`"
              class="related-article-card"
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
            </RouterLink>
          </div>
        </section>

        <section class="article-collab-section">
          <div class="article-collab-card">
            <h3 class="article-collab-title">{{ t("articles.detail.collabTitle") }}</h3>
            <p class="article-collab-desc">
              {{ t("articles.detail.collabDesc") }}
            </p>
            <RouterLink to="/partnership" class="article-collab-btn">
              <span>{{ t("articles.detail.collabCta") }}</span>
              <i class="ri-arrow-right-line" />
            </RouterLink>
          </div>
        </section>
      </div>
    </main>
  </div>

  <div v-else class="page-content">
    <BaseEmptyState :title="t('articles.detail.notFound')">
      <template #action>
        <BaseButton variant="secondary" @click="router.push('/articles')">
          {{ t("articles.detail.backToList") }}
        </BaseButton>
      </template>
    </BaseEmptyState>
  </div>
</template>
