import { computed, type Ref } from "vue";
import type { ArticleCard } from "@/types/article";

const aspectPatterns = ["aspect-1-0", "aspect-1-15", "aspect-1-1", "aspect-1-2", "aspect-1-05", "aspect-1-0"];

export function getArticleAspectClass(index: number): string {
  return aspectPatterns[index % aspectPatterns.length]!;
}

export function useArticleBentoGrid(filteredArticles: Ref<ArticleCard[]>) {
  const bentoColumns = computed(() => {
    const col0: { article: ArticleCard; aspectClass: string; index: number }[] = [];
    const col1: { article: ArticleCard; aspectClass: string; index: number }[] = [];

    filteredArticles.value.forEach((article, index) => {
      const entry = { article, aspectClass: getArticleAspectClass(index), index };
      if (index % 2 === 0) col0.push(entry);
      else col1.push(entry);
    });

    return [col0, col1] as const;
  });

  return { bentoColumns, getArticleAspectClass };
}
