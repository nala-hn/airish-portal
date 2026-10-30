<script setup lang="ts">
import type { ArticleCard } from "@/types/article";
import { getAuthorAvatar } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();

export interface ArticleBentoSelectPayload {
  article: ArticleCard;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

const props = defineProps<{ article: ArticleCard; aspectClass: string }>();
const emit = defineEmits<{ select: [payload: ArticleBentoSelectPayload] }>();

function onClick(e: MouseEvent) {
  e.preventDefault();
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector<HTMLImageElement>(".bento-card-img");
  if (!imgEl) return;
  emit("select", { article: props.article, cardEl, imgEl });
}
</script>

<template>
  <a
    :href="`/articles/${article.slug}`"
    class="bento-card article-card"
    :data-article-id="article.id"
    :aria-label="t('common.aria.openDetail', { title: article.title })"
    @click="onClick"
  >
    <div class="bento-img-wrap" :class="aspectClass">
      <img :src="article.image" :alt="article.title" class="bento-card-img" loading="lazy" />
      <div class="new-art-scrim" />
      <div class="new-art-badges">
        <span v-if="article.hasAudio" class="new-art-badge audio-pill">
          <i class="ri-volume-up-fill" /> {{ t("common.badge.audio") }}
        </span>
      </div>
    </div>
    <div class="new-art-info">
      <h4 class="new-art-title">{{ article.title }}</h4>
      <div class="new-art-artist article-meta">
        <img :src="getAuthorAvatar(article.author)" :alt="article.author" class="new-art-avatar" loading="lazy" />
        <span class="article-author">{{ article.author }}</span>
        <span class="article-dot">•</span>
        <span class="article-date">{{ article.date }}</span>
      </div>
    </div>
  </a>
</template>
