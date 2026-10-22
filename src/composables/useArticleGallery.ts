import { computed, ref, watch, type Ref } from "vue";
import { articleService } from "@/services/article.service";
import { unwrapArray, unwrapList } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toArticleCard, toLiterasiCard } from "@/mappers/article.mapper";
import type { ArticleCard, ArticleCategory, ArticleFilterKey, ArticleListItem } from "@/types/article";
import type { HomeLiterasiCard } from "@/data/mock-home";
import { usePaginatedFetch } from "@/composables/usePaginatedFetch";
import { useI18n } from "@/composables/useI18n";

const DISCOVER_LIMIT = 20;
const NEW_ARTICLE_LIMIT = 5;

async function fetchArticles(params: Record<string, unknown>) {
  const response = await articleService.list(params);
  const { items, pagination } = unwrapList<ArticleListItem>(response);
  return { items, pagination };
}

export function useArticleGallery(activeFilter: Ref<ArticleFilterKey>, searchQuery: Ref<string>) {
  const { locale } = useI18n();
  const categories = ref<ArticleCategory[]>([]);
  const newArticles = ref<HomeLiterasiCard[]>([]);
  const newArticlesLoading = ref(false);
  const newArticlesError = ref<string | null>(null);

  const filterChips = computed(() => [
    { id: "all" as const, labelKey: "articles.filter.all" },
    ...categories.value.map((c) => ({ id: c.id, label: c.name })),
  ]);

  const listParams = () => ({
    search: searchQuery.value.trim() || undefined,
    category_id: activeFilter.value !== "all" ? activeFilter.value : undefined,
  });

  const discover = usePaginatedFetch<ArticleListItem, ReturnType<typeof listParams>>(
    async (params) => fetchArticles({ ...params, sort_by: "published_at", sort_order: "desc" }),
    listParams,
    DISCOVER_LIMIT,
  );

  const isFiltered = computed(
    () => activeFilter.value !== "all" || searchQuery.value.trim() !== "",
  );

  const articles = computed((): ArticleCard[] =>
    discover.items.value.map((item) => toArticleCard(item, locale.value)),
  );

  const showEmpty = computed(
    () => isFiltered.value && !discover.loading.value && articles.value.length === 0,
  );

  const showGalleryEmpty = computed(
    () =>
      !isFiltered.value &&
      !discover.loading.value &&
      !discover.error.value &&
      articles.value.length === 0,
  );

  async function loadCategories() {
    try {
      const response = await articleService.listCategories();
      categories.value = unwrapArray<ArticleCategory>(response);
    } catch {
      categories.value = [];
    }
  }

  async function loadNewArticles() {
    newArticlesLoading.value = true;
    newArticlesError.value = null;
    try {
      const { items } = await fetchArticles({
        sort_by: "published_at",
        sort_order: "desc",
        limit: NEW_ARTICLE_LIMIT,
        page: 1,
        search: searchQuery.value.trim() || undefined,
      });
      newArticles.value = items.map((item) => toLiterasiCard(item, locale.value));
    } catch (e) {
      newArticlesError.value = extractErrorMessage(e, "Gagal memuat artikel terbaru");
      newArticles.value = [];
    } finally {
      newArticlesLoading.value = false;
    }
  }

  async function init() {
    await Promise.all([loadCategories(), loadNewArticles(), discover.fetchFirst()]);
  }

  watch([activeFilter, searchQuery], () => {
    void Promise.all([loadNewArticles(), discover.reset()]);
  });

  function getCardBySlug(slug: string): ArticleCard | undefined {
    return (
      articles.value.find((a) => a.slug === slug) ??
      (() => {
        const literasi = newArticles.value.find((a) => a.slug === slug);
        if (!literasi) return undefined;
        return {
          id: literasi.id,
          slug: literasi.slug,
          title: literasi.title,
          author: literasi.author,
          authorAvatar: literasi.authorAvatar,
          date: literasi.date,
          category: "",
          readTime: "",
          hasAudio: false,
          summary: "",
          image: literasi.image,
          content: "",
          speechText: literasi.speechText,
        } satisfies ArticleCard;
      })()
    );
  }

  return {
    articles,
    newArticles,
    filterChips,
    loading: discover.loading,
    error: discover.error,
    hasNext: discover.hasNext,
    fetchNext: discover.fetchNext,
    init,
    showEmpty,
    showGalleryEmpty,
    isFiltered,
    newArticlesLoading,
    newArticlesError,
    getCardBySlug,
  };
}
