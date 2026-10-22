<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import AppHeader from "@/components/layout/AppHeader.vue";
import DiscoverFilterBar from "@/components/artworks/DiscoverFilterBar.vue";
import DiscoverLoadMore from "@/components/artworks/DiscoverLoadMore.vue";
import NewArtworkRow from "@/components/home/NewArtworkRow.vue";
import type { LiterasiSelectPayload, NewArtworkSelectPayload } from "@/components/home/NewArtworkRow.vue";
import ArticleBentoCard from "@/components/cards/ArticleBentoCard.vue";
import type { ArticleBentoSelectPayload } from "@/components/cards/ArticleBentoCard.vue";
import ArticleDetailOverlay from "@/components/articles/ArticleDetailOverlay.vue";
import type { ArticleDetailOverlayExpose } from "@/components/articles/ArticleDetailOverlay.vue";
import { useArticleGallery } from "@/composables/useArticleGallery";
import { useArticleBentoGrid } from "@/composables/useArticleBentoGrid";
import { useArticleDetailMorph } from "@/composables/useArticleDetailMorph";
import { useUiStore } from "@/stores/ui.store";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useI18n } from "@/composables/useI18n";
import type { ArticleFilterKey } from "@/types/article";

const { t } = useI18n();
const ui = useUiStore();
const { searchQuery } = storeToRefs(ui);
const activeFilter = ref<ArticleFilterKey>("all");
const overlayRef = ref<ArticleDetailOverlayExpose | null>(null);

const {
  articles,
  newArticles,
  filterChips,
  loading,
  error,
  hasNext,
  fetchNext,
  init,
  showEmpty,
  showGalleryEmpty,
  isFiltered,
  newArticlesLoading,
  newArticlesError,
  getCardBySlug,
} = useArticleGallery(activeFilter, searchQuery);

const { bentoColumns } = useArticleBentoGrid(articles);
const { openDetail, closeDetail } = useArticleDetailMorph(overlayRef);

onMounted(() => {
  void init();
});

function onBentoSelect(payload: ArticleBentoSelectPayload) {
  openDetail(payload);
}

function onCarouselSelect(payload: LiterasiSelectPayload | NewArtworkSelectPayload) {
  if (!("author" in payload.item)) return;
  const article = getCardBySlug(payload.item.slug);
  if (!article) return;
  openDetail({ article, cardEl: payload.cardEl, imgEl: payload.imgEl });
}

function onOverlayBack() {
  closeDetail(false);
}
</script>

<template>
  <div class="articles-page">
    <AppHeader :search-placeholder="t('articles.page.searchPlaceholder')" />

    <main class="main-content articles-main-content">
      <section class="new-article-section" :aria-label="t('articles.page.newSectionAria')">
        <div class="section-header articles-section-header first-section">
          <div>
            <h2 class="section-title"><span>{{ t("articles.page.newTitle") }}</span></h2>
            <span class="articles-sub-curated">{{ t("articles.page.newSub") }}</span>
          </div>
          <span class="articles-badge-count">{{ t("articles.page.newReleaseBadge", { count: newArticles.length }) }}</span>
        </div>
        <NewArtworkRow
          v-if="!newArticlesError"
          :items="newArticles"
          literasi
          overlay-mode
          @select="onCarouselSelect"
        />
        <BaseLoadingState v-if="newArticlesLoading" variant="inline" :message="t('articles.loadingAria')" />
        <BaseErrorState
          v-else-if="newArticlesError"
          :message="newArticlesError"
          compact
          @retry="init"
        />
      </section>

      <section class="articles-masonry-section" :aria-label="t('articles.page.allSectionAria')">
        <DiscoverFilterBar
          v-model="activeFilter"
          :chips="filterChips"
          filter-aria-key="articles.filter.filterAria"
        />

        <div class="section-header articles-section-header" style="margin-top: 14px; margin-bottom: 8px">
          <div>
            <h3 class="section-title" style="font-size: 0.95rem"><span>{{ t("articles.page.discoverTitle") }}</span></h3>
            <span class="articles-sub-curated">{{ t("articles.page.discoverSub") }}</span>
          </div>
          <span class="articles-badge-count">{{ t("articles.page.articleCount", { count: articles.length }) }}</span>
        </div>

        <BaseErrorState v-if="error" :message="error" @retry="init" />

        <template v-else-if="!isFiltered">
          <BaseEmptyState
            v-if="showGalleryEmpty"
            icon="ri-file-text-line"
            :title="t('articles.empty.title')"
            :description="t('articles.empty.subtitle')"
          />
          <template v-else>
            <div id="articlesMasonryGrid" class="bento-grid" :aria-label="t('articles.page.masonryAria')">
              <div v-for="(col, colIndex) in bentoColumns" :key="colIndex" class="bento-col">
                <ArticleBentoCard
                  v-for="entry in col"
                  :key="entry.article.id"
                  :article="entry.article"
                  :aspect-class="entry.aspectClass"
                  @select="onBentoSelect"
                />
              </div>
            </div>
            <DiscoverLoadMore :loading="loading" :has-next="hasNext" @load-more="fetchNext" />
          </template>
        </template>

        <template v-else>
          <BaseEmptyState
            v-if="showEmpty"
            icon="ri-file-search-line"
            :title="t('articles.page.empty')"
          />
          <template v-else>
            <div id="articlesMasonryGrid" class="bento-grid" :aria-label="t('articles.page.masonryAria')">
              <div v-for="(col, colIndex) in bentoColumns" :key="colIndex" class="bento-col">
                <ArticleBentoCard
                  v-for="entry in col"
                  :key="entry.article.id"
                  :article="entry.article"
                  :aspect-class="entry.aspectClass"
                  @select="onBentoSelect"
                />
              </div>
            </div>
            <DiscoverLoadMore :loading="loading" :has-next="hasNext" @load-more="fetchNext" />
          </template>
        </template>
      </section>
    </main>

    <ArticleDetailOverlay ref="overlayRef" @back="onOverlayBack" />
  </div>
</template>
