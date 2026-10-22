import { ref, watch, type Ref } from "vue";
import { articleService } from "@/services/article.service";
import { unwrapList } from "@/lib/api-response";
import { toArticleCard } from "@/mappers/article.mapper";
import type { ArticleCard, ArticleListItem } from "@/types/article";
import { useI18n } from "@/composables/useI18n";

const EXPLORE_MORE_LIMIT = 5;
const FETCH_LIMIT = 6;

export function useArticleRelated(excludeSlug: Ref<string | null>) {
  const { locale } = useI18n();
  const relatedArticles = ref<ArticleCard[]>([]);
  const loading = ref(false);

  async function load(slug: string) {
    loading.value = true;
    try {
      const response = await articleService.list({
        limit: FETCH_LIMIT,
        page: 1,
        sort_by: "published_at",
        sort_order: "desc",
      });
      const { items } = unwrapList<ArticleListItem>(response);
      relatedArticles.value = items
        .filter((item) => item.slug !== slug)
        .slice(0, EXPLORE_MORE_LIMIT)
        .map((item) => toArticleCard(item, locale.value));
    } catch {
      relatedArticles.value = [];
    } finally {
      loading.value = false;
    }
  }

  watch(
    excludeSlug,
    (slug) => {
      if (slug) void load(slug);
      else relatedArticles.value = [];
    },
    { immediate: true },
  );

  return { relatedArticles, loading };
}
