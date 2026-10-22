<script setup lang="ts">
import type { Article } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";

defineProps<{ article: Article; featured?: boolean }>();
const { t } = useI18n();
</script>

<template>
  <RouterLink :to="`/articles/${article.slug}`" class="glass-panel block overflow-hidden transition hover:glass-panel-active" :class="featured ? 'w-72 shrink-0' : ''">
    <div class="relative aspect-video overflow-hidden">
      <img :src="article.image" :alt="article.title" class="h-full w-full object-cover" loading="lazy" />
      <span v-if="article.hasAudio" class="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px]">
        <i class="ri-volume-up-line" /> {{ t("common.badge.audio") }}
      </span>
    </div>
    <div class="p-3">
      <p class="text-[10px] uppercase text-[var(--accent-sage)]">{{ article.category }}</p>
      <h3 class="line-clamp-2 text-sm font-semibold">{{ article.title }}</h3>
      <p class="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{{ article.summary }}</p>
      <p class="mt-2 text-[10px] text-[var(--text-muted)]">{{ article.author }} · {{ article.readTime }}</p>
    </div>
  </RouterLink>
</template>
