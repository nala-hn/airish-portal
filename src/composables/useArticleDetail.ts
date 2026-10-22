import { ref, watch, type Ref } from "vue";
import { articleService } from "@/services/article.service";
import { unwrapItem } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toDetailViewModel } from "@/mappers/article.mapper";
import type { ArticleCard, ArticleDetail } from "@/types/article";
import { useI18n } from "@/composables/useI18n";

export function useArticleDetail(slug: Ref<string | null>) {
  const { locale } = useI18n();
  const article = ref<ArticleCard | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function load(targetSlug: string) {
    loading.value = true;
    error.value = null;
    try {
      const response = await articleService.getBySlug(targetSlug);
      const detail = unwrapItem<ArticleDetail>(response);
      article.value = toDetailViewModel(detail, locale.value);
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat detail artikel");
      article.value = null;
    } finally {
      loading.value = false;
    }
  }

  watch(
    slug,
    (value) => {
      if (value) void load(value);
      else article.value = null;
    },
    { immediate: true },
  );

  return {
    article,
    loading,
    error,
    reload: () => slug.value && load(slug.value),
  };
}
