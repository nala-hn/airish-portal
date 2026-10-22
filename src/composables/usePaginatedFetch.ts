import { ref } from "vue";
import type { PaginationMeta } from "@/types/api";
import { extractErrorMessage } from "@/lib/api-error";

interface PaginatedFetcher<T, P> {
  (params: P & { page: number; limit: number }): Promise<{ items: T[]; pagination?: PaginationMeta }>;
}

export function usePaginatedFetch<T, P extends Record<string, unknown>>(
  fetcher: PaginatedFetcher<T, P>,
  baseParams: () => P,
  limit = 20,
) {
  const items = ref<T[]>([]) as { value: T[] };
  const loading = ref(false);
  const error = ref<string | null>(null);
  const page = ref(1);
  const hasNext = ref(true);

  async function fetchPage(pageNum: number, append: boolean) {
    loading.value = true;
    error.value = null;
    try {
      const result = await fetcher({ ...baseParams(), page: pageNum, limit });
      items.value = append ? [...items.value, ...result.items] : result.items;
      page.value = pageNum;
      hasNext.value = result.pagination?.has_next ?? false;
    } catch (e) {
      error.value = extractErrorMessage(e, "Terjadi kesalahan saat memuat data");
      if (!append) items.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function fetchFirst() {
    await fetchPage(1, false);
  }

  async function fetchNext() {
    if (loading.value || !hasNext.value) return;
    await fetchPage(page.value + 1, true);
  }

  async function reset() {
    page.value = 1;
    hasNext.value = true;
    await fetchFirst();
  }

  return { items, loading, error, page, hasNext, fetchFirst, fetchNext, reset };
}
